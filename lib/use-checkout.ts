"use client";

import { useEffect, useRef, useState } from "react";
import { removePaidItems } from "./cart-storage";
import { cartLineKey, restoreCart, type CartLine } from "./menu";

type Attempt = { signature: string; requestId: string; orderId?: string };
type Order = { order_id: string; status: string; checkout_url: string | null; purchased?: CartLine[]; issue?: string };
type Notice = { text: string; orderId?: string };

const key = "miz-italiai-checkout-v1";
let attempts: Attempt[] = [];

function readAttempts() {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return attempts;
    const saved: unknown = JSON.parse(raw);
    return Array.isArray(saved) ? saved.filter((item) =>
      typeof item?.signature === "string" && typeof item?.requestId === "string"
    ) as Attempt[] : attempts;
  } catch {
    return attempts;
  }
}

function writeAttempts(next: Attempt[]) {
  attempts = next;
  try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Keep this tab usable. */ }
}

function withAttempts<T>(change: (current: Attempt[]) => T): Promise<T> {
  const update = () => change(readAttempts());
  return navigator.locks ? navigator.locks.request(key, update) : Promise.resolve(update());
}

function failed(response: Response) {
  if (response.status === 401) return "برای ثبت سفارش وارد حساب کاربری‌ات شو.";
  if (response.status === 400 || response.status === 413) {
    return "سبد رو بررسی کن. حداکثر ۱۰۰ آیتم می‌تونی در یک سفارش ثبت کنی.";
  }
  return "ارتباط با بخش سفارش برقرار نشد. دوباره تلاش کن.";
}

async function acceptPayment(order: Order) {
  const purchased = restoreCart(JSON.stringify(order.purchased));
  if (!purchased.length) return;
  await withAttempts(async (current) => {
    const attempt = current.find(({ orderId }) => orderId === order.order_id);
    if (!attempt) return;
    await removePaidItems(order.order_id, purchased);
    writeAttempts(current.filter(({ requestId }) => requestId !== attempt.requestId));
  });
}

export function useCheckout(items: readonly CartLine[]) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const [returnFromPayment, setReturnFromPayment] = useState(false);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    const orderId = url.searchParams.get("order");
    const checkout = url.searchParams.get("checkout");
    if (!orderId || !checkout) return;
    let active = true;
    setReturnFromPayment(true);
    setNotice({ text: "داریم وضعیت پرداخت رو بررسی می‌کنیم…", orderId });

    async function check() {
      try {
        const response = await fetch("/api/orders/" + encodeURIComponent(orderId!), { cache: "no-store" });
        if (!active) return;
        if (!response.ok) {
          setNotice({ text: failed(response), orderId: orderId! });
          return;
        }
        const order = await response.json() as Order;
        if (order.status === "paid") {
          await acceptPayment(order);
          if (active) setNotice({ text: "پرداخت تأیید شد. سفارشت ثبت شد.", orderId: order.order_id });
        } else {
          setNotice({
            text: checkout === "cancelled" ? "پرداخت نیمه‌کاره موند. می‌تونی دوباره امتحان کنی."
              : "پرداخت هنوز تأیید نشده. سبدت سر جاشه و می‌تونی دوباره تلاش کنی.",
            orderId: order.order_id,
          });
        }
        if (!active) return;
        url.searchParams.delete("order");
        url.searchParams.delete("checkout");
        window.history.replaceState(window.history.state, "", url);
      } catch {
        if (active) setNotice({ text: "بررسی پرداخت به مشکل خورد. برای بررسی دوباره صفحه رو تازه کن.", orderId: orderId! });
      }
    }

    void check();
    return () => { active = false; };
  }, []);

  async function finish() {
    if (!items.length || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setNotice(null);
    try {
      const sorted = [...items].sort((a, b) => cartLineKey(a).localeCompare(cartLineKey(b)));
      const signature = JSON.stringify(sorted);
      const attempt = await withAttempts((current) => {
        const existing = current.find((entry) => entry.signature === signature);
        if (existing) return existing;
        const next = { signature, requestId: crypto.randomUUID() };
        writeAttempts([...current, next]);
        return next;
      });
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request_id: attempt.requestId, items: sorted }),
      });
      if (!response.ok) {
        setNotice({ text: failed(response) });
        return;
      }
      const order = await response.json() as Order;
      await withAttempts((current) => {
        writeAttempts(current.map((entry) => entry.requestId === attempt.requestId
          ? { ...entry, orderId: order.order_id } : entry));
      });
      if (order.status === "paid") {
        await acceptPayment(order);
        setNotice({ text: "پرداخت تأیید شد. سفارشت ثبت شد.", orderId: order.order_id });
      } else if (order.checkout_url) {
        window.location.assign(order.checkout_url);
      } else {
        setNotice({
          text: order.issue === "gateway_unconfigured" ? "سفارشت ثبت شد. درگاه پرداخت هنوز فعّال نیست."
            : "سفارشت ثبت شد. درگاه در دسترس نبود، دوباره تلاش کن.",
          orderId: order.order_id,
        });
      }
    } catch {
      setNotice({ text: "ارتباط با بخش سفارش برقرار نشد. دوباره تلاش کن." });
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return { notice, busy, returnFromPayment, finish };
}
