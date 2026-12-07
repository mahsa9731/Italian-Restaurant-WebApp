import type { CartLine } from "./menu";

export const welcomeLimit = 3;
export const welcomePercent = 10;

export type PaymentMethod = "online" | "at_pickup";

export type WelcomeOffer = {
  code: string;
  purchase: number;
  remaining: number;
  percent: number;
};

export type ReceiptLine = {
  dish: string;
  restaurant: string;
  toppings: string[];
  quantity: number;
  unitToman: number | null;
};

export type OrderReceipt = {
  order_id: string;
  status: "pending" | "requesting" | "awaiting_payment" | "paid";
  total_toman: number;
  discount_toman: number;
  discount_code: string | null;
  created_at: number;
  paid_at: number | null;
  payment_reference: string | null;
  payment_method: PaymentMethod;
  pickup: { minutes: number; ready_at: number | null; server_time: number } | null;
  lines: ReceiptLine[];
  checkout_url: string | null;
  issue?: string;
};

export type SubmittedOrder = OrderReceipt & { items: CartLine[] };
