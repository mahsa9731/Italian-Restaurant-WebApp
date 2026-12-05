import type { D1Database } from "@cloudflare/workers-types";
import { digest } from "./identity";
import { paidCount, welcomeOffer } from "./order-receipts";

type Application = {
  code: string;
  cart_hash: string | null;
  subtotal_toman: number;
  discount_toman: number;
  welcome_slot: number | null;
};

const welcomeCode = /^MIZ-[0-9A-F]{12}$/;

export function findApplication(db: D1Database, owner: string, requestId: string) {
  return db.prepare("SELECT code, cart_hash, subtotal_toman, discount_toman, welcome_slot FROM discount_applications " +
    "WHERE owner_id = ? AND request_id = ?").bind(owner, requestId).first<Application>();
}

export async function codeWasUsed(db: D1Database, code: string) {
  return Boolean(await db.prepare("SELECT 1 FROM discount_applications WHERE code = ?").bind(code).first());
}

export function discountQuote(application: Application) {
  return {
    code: application.code,
    subtotal_toman: application.subtotal_toman,
    discount_toman: application.discount_toman,
    total_toman: application.subtotal_toman - application.discount_toman,
  };
}

export async function applyCode(
  db: D1Database, member: string, requestId: string, code: string, serialized: string, subtotal: number,
) {
  const hash = await digest(serialized);
  const existing = await findApplication(db, member, requestId);
  if (existing) {
    return existing.code === code && existing.cart_hash === hash
      ? { quote: discountQuote(existing) } : { error: "discount_cart_changed", status: 409 };
  }

  const isWelcome = welcomeCode.test(code);
  const offer = isWelcome ? await welcomeOffer(db, member) : null;
  if (isWelcome && offer?.code !== code) {
    return await codeWasUsed(db, code) ? { error: "discount_used", status: 409 } : { error: "discount_invalid", status: 422 };
  }
  const campaign = isWelcome ? null : await db.prepare(
    "SELECT percent FROM discount_codes WHERE code = ? AND enabled = 1",
  ).bind(code).first<{ percent: number }>();
  const percent = offer?.percent ?? campaign?.percent;
  if (!percent || !Number.isInteger(percent) || percent < 1 || percent > 99) {
    return await codeWasUsed(db, code) ? { error: "discount_used", status: 409 } : { error: "discount_invalid", status: 422 };
  }

  // This single write rechecks eligibility and claims the code across all accounts.
  const eligibility = offer
    ? paidCount + " + 1 = ?"
    : "EXISTS (SELECT 1 FROM discount_codes WHERE code = ? AND enabled = 1 AND percent = ?)";
  const application = await db.prepare(
    "INSERT INTO discount_applications (code, owner_id, request_id, cart_hash, subtotal_toman, discount_toman, welcome_slot, created_at) " +
    "SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE " + eligibility +
    " AND NOT EXISTS (SELECT 1 FROM orders WHERE owner_id = ? AND request_id = ?) " +
    "ON CONFLICT DO NOTHING RETURNING code, cart_hash, subtotal_toman, discount_toman, welcome_slot",
  ).bind(code, member, requestId, hash, subtotal, Math.floor(subtotal * percent / 100), offer?.purchase ?? null, Date.now(),
    ...(offer ? [member, offer.purchase] : [code, percent]), member, requestId).first<Application>();
  if (application) return { quote: discountQuote(application) };

  // A retry can reach a different worker after its original application committed.
  const replay = await findApplication(db, member, requestId);
  if (replay?.code === code && replay.cart_hash === hash) return { quote: discountQuote(replay) };
  if (await codeWasUsed(db, code)) return { error: "discount_used", status: 409 };
  return { error: "discount_invalid", status: 422 };
}
