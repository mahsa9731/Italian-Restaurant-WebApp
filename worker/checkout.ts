import type { D1Database } from "@cloudflare/workers-types";
import { cartLineKey, cartLinePrice, restoreCart, type CartLine } from "../lib/menu";
import { accountAction } from "./accounts";
import { checkoutIdentity, prepareAccount, uuid, type CheckoutIdentity } from "./identity";

export type CheckoutEnv = { DB: D1Database; ZARINPAL_MERCHANT_ID?: string };

type Order = {
  id: string;
  lines_json: string;
  total_toman: number;
  discount_code: string | null;
  discount_toman: number;
  status: "pending" | "requesting" | "awaiting_payment" | "paid";
  authority: string | null;
};

const discountPattern = /^[A-Z0-9][A-Z0-9-]{2,31}$/;
const authorityPattern = /^[a-zA-Z0-9]{36}$/;
const headers = { "Cache-Control": "no-store" };

function json(data: object, status = 200) {
  return Response.json(data, { headers, status });
}

function normalizeLines(value: unknown): CartLine[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 100) return null;
  const lines = restoreCart(JSON.stringify(value));
  if (lines.length !== value.length || lines.reduce((sum, line) => sum + line.quantity, 0) > 100) return null;
  const byKey = new Map(lines.map((line) => [cartLineKey(line), line]));
  for (const line of value) {
    if (!Array.isArray(line?.toppingIds) || !line.toppingIds.every((id: unknown) => typeof id === "string")) return null;
    const sorted = lines.find((item) =>
      item.restaurantId === line.restaurantId && item.dishId === line.dishId &&
      item.toppingIds.length === line.toppingIds.length && item.toppingIds.every((id) => line.toppingIds.includes(id))
    );
    if (!sorted || !byKey.delete(cartLineKey(sorted)) || sorted.quantity !== line.quantity) return null;
  }
  return lines.sort((a, b) => cartLineKey(a).localeCompare(cartLineKey(b)));
}

async function priceCart(db: D1Database, lines: CartLine[], code: string | null) {
  const subtotal = lines.reduce((sum, line) => sum + cartLinePrice(line) * line.quantity, 0);
  let discount = 0;
  if (code) {
    const offer = await db.prepare("SELECT percent FROM discount_codes WHERE code = ? AND enabled = 1")
      .bind(code).first<{ percent: number }>();
    if (!offer || !Number.isInteger(offer.percent) || offer.percent < 1 || offer.percent > 99) return null;
    discount = Math.floor(subtotal * offer.percent / 100);
  }
  return { code, subtotal_toman: subtotal, discount_toman: discount, total_toman: subtotal - discount };
}

async function gateway(
  env: CheckoutEnv, action: "request" | "verify", order: Order, fields: Record<string, string>,
) {
  const response = await fetch("https://payment.zarinpal.com/pg/v4/payment/" + action + ".json", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ merchant_id: env.ZARINPAL_MERCHANT_ID, amount: order.total_toman * 10, ...fields }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error("Payment gateway request failed");
  const result = await response.json() as { data?: { code?: number; authority?: string; ref_id?: number | string } };
  return result?.data;
}

function orderResponse(order: Order, issue?: string) {
  return json({
    order_id: order.id,
    status: order.status,
    total_toman: order.total_toman,
    discount_toman: order.discount_toman,
    checkout_url: order.status === "awaiting_payment" && order.authority
      ? "https://www.zarinpal.com/pg/StartPay/" + order.authority : null,
    ...(order.status === "paid" ? { purchased: JSON.parse(order.lines_json) } : {}),
    issue,
  });
}

async function createOrder(
  env: CheckoutEnv, url: URL, owner: string, requestId: string,
  lines: CartLine[], code: string | null, expectedTotal: unknown,
) {
  const serialized = JSON.stringify(lines);
  const now = Date.now();
  const findOrder = () => env.DB.prepare("SELECT * FROM orders WHERE owner_id = ? AND request_id = ?")
    .bind(owner, requestId).first<Order>();
  let order = await findOrder();
  if (!order) {
    const price = await priceCart(env.DB, lines, code);
    if (!price) return json({ error: "discount_invalid" }, 422);
    if (code && expectedTotal !== price.total_toman) return json({ error: "discount_changed" }, 409);
    await env.DB.prepare(
      "INSERT INTO orders (id, owner_id, request_id, lines_json, total_toman, discount_code, discount_toman, status, created_at, updated_at) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?) ON CONFLICT(owner_id, request_id) DO NOTHING",
    ).bind(crypto.randomUUID(), owner, requestId, serialized, price.total_toman, code, price.discount_toman, now, now).run();
    order = await findOrder();
  }
  if (!order) throw new Error("Order unavailable after insert");
  if (order.lines_json !== serialized || order.discount_code !== code) return json({ error: "cart_changed" }, 409);
  if (code && expectedTotal !== order.total_toman) return json({ error: "discount_changed" }, 409);
  if (order.status === "paid" || order.status === "awaiting_payment") return orderResponse(order);
  if (!env.ZARINPAL_MERCHANT_ID) return orderResponse(order, "gateway_unconfigured");

  // A single request owns the gateway call. An interrupted request can be retried.
  const claim = await env.DB.prepare(
    "UPDATE orders SET status = 'requesting', updated_at = ? WHERE id = ? " +
    "AND (status = 'pending' OR (status = 'requesting' AND updated_at < ?)) RETURNING id",
  ).bind(now, order.id, now - 30_000).first();
  if (!claim) {
    const current = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(order.id).first<Order>();
    return orderResponse(current ?? order, "gateway_busy");
  }

  try {
    const callback = new URL("/api/payment/return", url);
    callback.searchParams.set("order", order.id);
    const result = await gateway(env, "request", order, {
      callback_url: callback.href,
      description: "میز ایتالیایی · سفارش " + order.id,
      currency: "IRR",
    });
    if (result?.code !== 100 || !result.authority || !authorityPattern.test(result.authority)) {
      throw new Error("Payment gateway did not issue an authority");
    }
    const current = await env.DB.prepare(
      "UPDATE orders SET status = 'awaiting_payment', authority = ?, updated_at = ? " +
      "WHERE id = ? AND status = 'requesting' AND updated_at = ? RETURNING *",
    ).bind(result.authority, Date.now(), order.id, now).first<Order>();
    return current ? orderResponse(current) : orderResponse(order, "gateway_busy");
  } catch {
    await env.DB.prepare(
      "UPDATE orders SET status = 'pending', updated_at = ? WHERE id = ? AND status = 'requesting' AND updated_at = ?",
    ).bind(Date.now(), order.id, now).run();
    return orderResponse({ ...order, status: "pending" }, "gateway_error");
  }
}

async function submitCart(
  request: Request, env: CheckoutEnv, url: URL, identity: CheckoutIdentity,
) {
  const quote = url.pathname === "/api/discounts/quote";
  if (quote && !identity.member) return json({ error: "discount_sign_in" }, 403);
  if (!request.headers.get("Content-Type")?.startsWith("application/json")) return json({ error: "format" }, 415);
  const raw = await request.text();
  if (raw.length > 32_000) return json({ error: "cart" }, 413);
  let body: { request_id?: unknown; items?: unknown; discount_code?: unknown; expected_total_toman?: unknown } | null;
  try { body = JSON.parse(raw); } catch { return json({ error: "cart" }, 400); }
  const lines = normalizeLines(body?.items);
  if (!lines) return json({ error: "cart" }, 400);

  const codeValue = body?.discount_code;
  const code = typeof codeValue === "string" ? codeValue.trim().toUpperCase() : null;
  if ((quote || codeValue !== undefined) && (!code || !discountPattern.test(code))) {
    return json({ error: "discount_invalid" }, 422);
  }
  if (code && !identity.member) return json({ error: "discount_sign_in" }, 403);
  if (quote) {
    const price = await priceCart(env.DB, lines, code);
    return price ? json(price) : json({ error: "discount_invalid" }, 422);
  }

  const owner = identity.member ?? identity.guest;
  if (!owner) return json({ error: "guest_session_required" }, 401);
  const requestId = body?.request_id;
  if (typeof requestId !== "string" || !uuid.test(requestId)) return json({ error: "cart" }, 400);
  return createOrder(env, url, owner, requestId, lines, code, body?.expected_total_toman);
}

async function paymentReturn(url: URL, env: CheckoutEnv) {
  const id = url.searchParams.get("order") ?? "";
  const authority = url.searchParams.get("Authority");
  const home = new URL("/", url);
  function redirect(result: "paid" | "cancelled" | "pending") {
    if (uuid.test(id)) home.searchParams.set("order", id);
    home.searchParams.set("checkout", result);
    return new Response(null, { status: 303, headers: { ...headers, Location: home.href } });
  }
  if (!uuid.test(id) || !authority || !authorityPattern.test(authority)) return redirect("pending");

  // The gateway authority identifies the transaction even if the browser session expired.
  // The return URL carries no order details. Reading them still requires the order's owner.
  const order = await env.DB.prepare("SELECT * FROM orders WHERE id = ? AND authority = ?")
    .bind(id, authority).first<Order>();
  if (!order) return redirect("pending");
  if (order.status === "paid") return redirect("paid");
  if (url.searchParams.get("Status") === "NOK") return redirect("cancelled");
  if (url.searchParams.get("Status") !== "OK" || !env.ZARINPAL_MERCHANT_ID) return redirect("pending");

  try {
    const result = await gateway(env, "verify", order, { authority });
    if (result?.code !== 100 && result?.code !== 101) return redirect("pending");
    await env.DB.prepare(
      "UPDATE orders SET status = 'paid', payment_reference = ?, updated_at = ? " +
      "WHERE id = ? AND authority = ? AND status = 'awaiting_payment'",
    ).bind(result.ref_id == null ? null : String(result.ref_id), Date.now(), id, authority).run();
    return redirect("paid");
  } catch {
    return redirect("pending");
  }
}

export async function checkout(request: Request, env: CheckoutEnv, url: URL) {
  try {
    if (url.pathname === "/api/payment/return" && request.method === "GET") return await paymentReturn(url, env);
    if (url.pathname === "/api/checkout" && request.method === "GET") {
      await env.DB.prepare("SELECT id, discount_toman FROM orders LIMIT 0").all();
      return json({ ready: true, payments_enabled: Boolean(env.ZARINPAL_MERCHANT_ID) });
    }

    if (request.method === "POST") {
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return json({ error: "origin" }, 403);
      const identity = await checkoutIdentity(request, env.DB);
      if (url.pathname === "/api/account") return await prepareAccount(identity);
      const action = url.pathname.slice("/api/account/".length);
      if (url.pathname.startsWith("/api/account/") && (action === "login" || action === "register" || action === "logout")) {
        if (origin !== url.origin) return json({ error: "origin" }, 403);
        return await accountAction(request, env.DB, identity, action);
      }
      if (url.pathname === "/api/orders" || url.pathname === "/api/discounts/quote") {
        return await submitCart(request, env, url, identity);
      }
    }
    const id = url.pathname.slice("/api/orders/".length);
    if (url.pathname.startsWith("/api/orders/") && uuid.test(id) && request.method === "GET") {
      const identity = await checkoutIdentity(request, env.DB);
      if (!identity.member && !identity.guest) return json({ error: "order_session_required" }, 401);
      const order = await env.DB.prepare("SELECT * FROM orders WHERE id = ? AND owner_id IN (?, ?)")
        .bind(id, identity.member, identity.guest).first<Order>();
      return order ? orderResponse(order) : json({ error: "order" }, 404);
    }
    return json({ error: "route" }, 404);
  } catch (error) {
    console.error("Checkout database or runtime failure", error instanceof Error ? error.message : "unknown");
    return json({ error: "unavailable" }, 503);
  }
}
