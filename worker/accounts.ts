import type { D1Database } from "@cloudflare/workers-types";
import { argon2idAsync } from "@noble/hashes/argon2.js";
import { bytesToHex, hexToBytes } from "@noble/hashes/utils.js";
import { passwordMaxLength, passwordMinLength } from "../lib/account";
import {
  accountCookie, digest, prepareAccount, sessionKey, setCookie, type CheckoutIdentity,
} from "./identity";

const usernamePattern = /^[a-z0-9][a-z0-9._-]{2,31}$/;
const sessionSeconds = 7 * 24 * 60 * 60;
const windowMs = 15 * 60 * 1000;
const dummySalt = new Uint8Array(16);
const dummyHash = new Uint8Array(32);

type Credentials = { id: string; username: string; password_hash: string; password_salt: string };

function problem(error: string, status: number, extra?: Record<string, string>) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store", ...extra } });
}

async function parseCredentials(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(2048);
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.length > bytes.length) {
        void reader.cancel().catch(() => undefined);
        return null;
      }
      bytes.set(value, length);
      length += value.length;
    }
    const body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, length)));
    if (typeof body?.username !== "string" || typeof body?.password !== "string") return null;
    const username = body.username.trim().toLowerCase();
    const password = body.password;
    return usernamePattern.test(username) && password.length >= passwordMinLength && password.length <= passwordMaxLength
      ? { username, password } : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

function passwordHash(password: string, salt: Uint8Array) {
  return argon2idAsync(password, salt, { t: 2, m: 19 * 1024, p: 1, dkLen: 32 });
}

function equalHash(left: Uint8Array, right: Uint8Array) {
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left[i] ^ right[i];
  return diff === 0;
}

async function hitLimit(db: D1Database, key: string, limit: number, now: number) {
  const expires = now + windowMs;
  const hit = await db.prepare(
    "INSERT INTO auth_limits (key, attempts, expires_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET " +
    "attempts = CASE WHEN expires_at <= ? THEN 1 ELSE MIN(attempts + 1, ?) END, " +
    "expires_at = CASE WHEN expires_at <= ? THEN excluded.expires_at ELSE expires_at END RETURNING attempts, expires_at",
  ).bind(key, expires, now, limit + 1, now).first<{ attempts: number; expires_at: number }>();
  if (!hit) throw new Error("Could not check account rate limit");
  return hit.attempts > limit ? Math.ceil((hit.expires_at - now) / 1000) : 0;
}

export async function accountAction(
  request: Request, db: D1Database, identity: CheckoutIdentity, action: "login" | "register" | "logout",
) {
  if (action === "logout") {
    const key = await sessionKey(request);
    if (key) await db.prepare("DELETE FROM account_sessions WHERE token_hash = ?").bind(key).run();
    return prepareAccount({ ...identity, member: null, username: null }, setCookie(accountCookie, "", 0));
  }
  if (identity.member) return problem("already_signed_in", 409);
  if (request.headers.get("Content-Type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
    return problem("format", 415);
  }
  const credentials = await parseCredentials(request);
  if (!credentials) return problem("invalid_credentials_format", 400);
  const { username, password } = credentials;
  const now = Date.now();
  const clientIp = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const networkWait = await hitLimit(db, "ip:" + await digest(clientIp), 40, now);
  const retryAfter = networkWait || await hitLimit(db, action + ":" + username, 8, now);
  if (retryAfter) return problem("rate_limited", 429, { "Retry-After": String(retryAfter) });

  // Evict old rate limits and sessions during normal auth traffic. Both use timestamp indexes.
  await db.prepare("DELETE FROM auth_limits WHERE expires_at <= ?").bind(now).run();
  await db.prepare("DELETE FROM account_sessions WHERE expires_at <= ?").bind(now).run();
  let member: string;
  if (action === "register") {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await passwordHash(password, salt);
    member = "account:" + crypto.randomUUID();
    const created = await db.prepare(
      "INSERT INTO local_accounts (id, username, password_hash, password_salt, created_at) " +
      "VALUES (?, ?, ?, ?, ?) ON CONFLICT(username) DO NOTHING RETURNING id",
    ).bind(member, username, bytesToHex(hash), bytesToHex(salt), now).first();
    if (!created) return problem("username_taken", 409);
  } else {
    const account = await db.prepare(
      "SELECT id, username, password_hash, password_salt FROM local_accounts WHERE username = ?",
    ).bind(username).first<Credentials>();
    const hash = await passwordHash(password, account ? hexToBytes(account.password_salt) : dummySalt);
    const valid = equalHash(hash, account ? hexToBytes(account.password_hash) : dummyHash);
    if (!account || !valid) return problem("invalid_login", 401);
    member = account.id;
  }

  const token = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
  await db.prepare("INSERT INTO account_sessions (token_hash, account_id, expires_at) VALUES (?, ?, ?)")
    .bind(await digest(token), member, Date.now() + sessionSeconds * 1000).run();
  return prepareAccount({ ...identity, member, username }, setCookie(accountCookie, token, sessionSeconds),
    action === "register" ? 201 : 200);
}
