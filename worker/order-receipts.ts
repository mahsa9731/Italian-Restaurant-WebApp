import type { D1Database } from "@cloudflare/workers-types";
import { restaurantName } from "../lib/brand";
import { archivedRestaurantNames, cartLinePrice, dishes, toppings, type CartLine } from "../lib/menu";
import { welcomeLimit, welcomePercent, type OrderReceipt, type ReceiptLine, type WelcomeOffer } from "../lib/order";
import { digest, uuid } from "./identity";

export type Order = {
  id: string;
  lines_json: string;
  receipt_json: string | null;
  total_toman: number;
  discount_code: string | null;
  discount_toman: number;
  status: OrderReceipt["status"];
  authority: string | null;
  payment_reference: string | null;
  welcome_slot: number | null;
  created_at: number;
  updated_at: number;
};

export function describeLines(items: CartLine[], canPrice: boolean): ReceiptLine[] {
  return items.map((item) => ({
    dish: dishes.find(({ id }) => id === item.dishId)?.name ?? item.dishId,
    restaurant: canPrice ? restaurantName : archivedRestaurantNames[item.restaurantId] ?? restaurantName,
    toppings: item.toppingIds.map((id) => toppings.find((topping) => topping.id === id)?.name ?? id),
    quantity: item.quantity,
    unitToman: canPrice ? cartLinePrice(item) : null,
  }));
}

export function receipt(order: Order, issue?: string): OrderReceipt {
  return {
    order_id: order.id,
    status: order.status,
    total_toman: order.total_toman,
    discount_toman: order.discount_toman,
    discount_code: order.discount_code,
    created_at: order.created_at,
    paid_at: order.status === "paid" ? order.updated_at : null,
    payment_reference: order.payment_reference,
    lines: order.receipt_json ? JSON.parse(order.receipt_json) : describeLines(JSON.parse(order.lines_json), false),
    checkout_url: order.status === "awaiting_payment" && order.authority
      ? "https://www.zarinpal.com/pg/StartPay/" + order.authority : null,
    issue,
  };
}

export const paidCount = "(SELECT COUNT(*) FROM (SELECT 1 FROM orders WHERE owner_id = ? AND status = 'paid' LIMIT " +
  welcomeLimit + "))";

export async function welcomeOffer(db: D1Database, member: string): Promise<WelcomeOffer | null> {
  const count = await db.prepare("SELECT " + paidCount + " AS count").bind(member).first<{ count: number }>();
  const purchase = (count?.count ?? 0) + 1;
  if (purchase > welcomeLimit) return null;
  const code = "MIZ-" + (await digest("welcome:" + member + ":" + purchase)).slice(0, 12).toUpperCase();
  return { code, purchase, remaining: welcomeLimit - purchase + 1, percent: welcomePercent };
}

export async function orderHistory(db: D1Database, member: string, cursor: string | null) {
  const [time, id] = cursor?.split(".") ?? [];
  if (cursor && (!/^\d{1,15}$/.test(time) || !id || !uuid.test(id) || cursor !== time + "." + id)) return null;
  const query = db.prepare(
    "SELECT * FROM orders WHERE owner_id = ? " + (cursor ? "AND (created_at, id) < (?, ?) " : "") +
    "ORDER BY created_at DESC, id DESC LIMIT 11",
  );
  const { results } = await (cursor ? query.bind(member, Number(time), id) : query.bind(member)).all<Order>();
  const last = results[9];
  return { orders: results.slice(0, 10).map((order) => receipt(order)), next: results.length === 11
    ? last.created_at + "." + last.id : null };
}
