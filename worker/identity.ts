import type { D1Database } from "@cloudflare/workers-types";

import { bytesToHex } from "@noble/hashes/utils.js";

export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const accountCookie = "__Host-miz_account";
const guestCookie = "__Host-miz_guest";
const cookieAttributes = "; Path=/; Secure; HttpOnly; SameSite=Lax";

export function setCookie(name: string, value: string, maxAge: number) {
  return `${name}=${value}; Max-Age=${maxAge}${cookieAttributes}`;
}

function cookie(request: Request, name: string) {
  return request.headers.get("Cookie")?.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"))?.[1];
}

export async function digest(value: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return bytesToHex(new Uint8Array(hash));
}

export async function sessionKey(request: Request) {
  const token = cookie(request, accountCookie);
  return token && /^[0-9a-f]{64}$/.test(token) ? digest(token) : null;
}

type Member = { id: string; username: string };

export async function checkoutIdentity(request: Request, db: D1Database) {
  const key = await sessionKey(request);
  const account = key ? await db.prepare(
    "SELECT local_accounts.id, username FROM account_sessions JOIN local_accounts ON local_accounts.id = account_id " +
    "WHERE token_hash = ? AND expires_at > ?",
  ).bind(key, Date.now()).first<Member>() : null;
  const token = cookie(request, guestCookie);
  return {
    member: account?.id ?? null,
    username: account?.username ?? null,
    guest: token && uuid.test(token) ? "guest:" + token : null,
  };
}

export type CheckoutIdentity = Awaited<ReturnType<typeof checkoutIdentity>>;

export async function prepareAccount(
  { member, username, guest }: CheckoutIdentity, sessionCookie?: string, status = 200,
) {
  const nextGuest = member || guest ? null : crypto.randomUUID();
  const owner = member ?? guest ?? "guest:" + nextGuest;
  // Namespace browser checkout attempts without exposing the guest cookie.
  const scope = await digest(owner);
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (nextGuest) headers.append("Set-Cookie", setCookie(guestCookie, nextGuest, 30 * 24 * 60 * 60));
  if (sessionCookie) headers.append("Set-Cookie", sessionCookie);
  return Response.json({ signedIn: Boolean(member), scope, username }, { headers, status });
}
