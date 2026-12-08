import { useCallback, useEffect, useRef, useState } from "react";

import { categories, dishes, type CategoryId } from "./menu";
import type { SubmittedOrder } from "./order";

type PickupNotice = { id: string; scope: string; deadline: number; ready: boolean; categories: CategoryId[] };

export function usePickupReadyPopup(
  scope: string | undefined, lastOrderId: string | null, currentOrder: SubmittedOrder | null,
) {
  const [notices, setNotices] = useState<PickupNotice[]>([]);
  const watched = useRef(new Set<string>());

  const watchOrder = useCallback((order: SubmittedOrder) => {
    const pickup = order.pickup;
    if (!scope || !pickup || pickup.ready_at === null || pickup.ready_at <= pickup.server_time) return;
    const key = scope + "/" + order.order_id;
    if (watched.current.has(key)) return;
    watched.current.add(key);
    const deadline = performance.now() + (pickup.ready_at - pickup.server_time);
    const orderedCategories = new Set<CategoryId>();
    for (const { dishId } of order.items) {
      const dish = dishes.find(({ id }) => id === dishId);
      if (dish) orderedCategories.add(dish.category);
    }
    setNotices((current) => [...current, {
      id: order.order_id, scope, deadline, ready: false,
      categories: categories.filter(({ id }) => orderedCategories.has(id)).map(({ id }) => id),
    }]);
  }, [scope]);

  useEffect(() => {
    if (!scope || !lastOrderId) return;
    if (currentOrder?.order_id === lastOrderId) {
      watchOrder(currentOrder);
      return;
    }

    // Resume the most recent preparation after a reload without opening its receipt.
    const controller = new AbortController();
    void fetch("/api/orders/" + encodeURIComponent(lastOrderId), { signal: controller.signal }).then(async (response) => {
      if (!response.ok) return;
      const order = await response.json() as SubmittedOrder;
      if (!controller.signal.aborted) watchOrder(order);
    }).catch(() => { /* The receipt can still be opened from order tracking. */ });
    return () => controller.abort();
  }, [scope, lastOrderId, currentOrder, watchOrder]);

  const ready = notices.find((notice) => notice.scope === scope && notice.ready);
  const nextDeadline = notices.reduce((next, notice) =>
    notice.scope === scope && !notice.ready ? Math.min(next, notice.deadline) : next, Infinity);

  useEffect(() => {
    if (!Number.isFinite(nextDeadline)) return;
    let timer: number;
    function checkDeadline() {
      window.clearTimeout(timer);
      const now = performance.now();
      if (now < nextDeadline) {
        timer = window.setTimeout(checkDeadline, Math.ceil(nextDeadline - now));
        return;
      }
      setNotices((current) => current.map((notice) =>
        notice.scope === scope && !notice.ready && notice.deadline <= now ? { ...notice, ready: true } : notice));
    }
    checkDeadline();
    document.addEventListener("visibilitychange", checkDeadline);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", checkDeadline);
    };
  }, [nextDeadline, scope]);

  return {
    readyPickup: ready ?? null,
    watchOrder,
    dismissReadyOrder: () => setNotices((current) => current.filter((notice) => notice !== ready)),
  };
}
