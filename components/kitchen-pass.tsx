import { ChefHat, Flame, ReceiptText, Snowflake, Store } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { restaurantName } from "@/lib/brand";
import { dishes, formatNumber } from "@/lib/menu";
import type { SubmittedOrder } from "@/lib/order";

export type KitchenPhase = "payment" | "preparing" | "pickup" | "receipt";

const ticketText: Record<KitchenPhase, string> = {
  payment: "در انتظار پرداخت",
  preparing: "در حال آماده‌سازی",
  pickup: "تحویل از پیشخوان",
  receipt: "پرداخت تأیید شد",
};

export function KitchenPass({ order, phase }: { order: SubmittedOrder; phase: KitchenPhase }) {
  const reduced = useReducedMotion();
  const dish = dishes.find(({ id }) => id === order.items[0]?.dishId);
  const items = order.lines.reduce((sum, line) => sum + line.quantity, 0);
  const cold = dish?.category === "dessert" || dish?.preferences.some((tag) => tag === "cold");
  const active = phase === "preparing";
  const ready = phase === "pickup";
  const SceneIcon = ready ? Store : active ? (cold ? Snowflake : Flame) : ChefHat;
  return (
    <div className="kitchen-pass" data-phase={phase} data-scene={cold ? "cold" : "warm"}>
      <div className="kitchen-counter" aria-hidden="true">
        <span className="kitchen-grid" />
        <div className="kitchen-hatch">
          <div className="kitchen-halo" />
          {dish && <motion.img
            className="kitchen-dish"
            src={dish.image}
            alt=""
            initial={reduced ? false : { opacity: 0, scale: .8, y: 25 }}
            animate={{ opacity: 1, scale: !reduced && ready ? 1.08 : 1, y: !reduced && ready ? 8 : 0 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 180, damping: 22 }}
          />}
          <div className="kitchen-steam"><span /><span /><span /></div>
          <div className="kitchen-flame"><SceneIcon size={18} /></div>
        </div>
      </div>
      <motion.div
        className="kitchen-ticket"
        initial={reduced ? false : { opacity: 0, y: -36, rotate: -6 }}
        animate={{ opacity: 1, y: 0, rotate: reduced ? 0 : -2 }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 200, damping: 23, delay: .12 }}
      >
        <div className="kitchen-ticket-pin" aria-hidden="true" />
        <span className="kitchen-ticket-brand"><ReceiptText size={16} aria-hidden="true" /> فیش آشپزخانه</span>
        <small className="kitchen-ticket-restaurant">{restaurantName}</small>
        <strong>{ticketText[phase]}</strong>
        <span>{formatNumber(items)} آیتم در سفارش</span>
        <bdi dir="ltr">#{order.order_id.slice(0, 8).toUpperCase()}</bdi>
      </motion.div>
    </div>
  );
}
