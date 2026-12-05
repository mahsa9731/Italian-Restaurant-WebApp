"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { removePaidItems } from "./cart-storage";
import { cartLineKey, restoreCart, type CartLine } from "./menu";

type Attempt = { signature: string; requestId: string; orderId?: string; scope?: string };
type Order = { order_id: string; status: string; checkout_url: string | null; purchased?: CartLine[]; issue?: string };
type Notice = { text: string; orderId?: string };
export type OrderAccount = { signedIn: boolean; scope: string; username: string | null };
export type AccountAction = { kind: "login" | "register"; username: string; password: string } | { kind: "logout" };
export type DiscountQuote = { code: string; subtotal_toman: number; discount_toman: number; total_toman: number };
type AppliedDiscount = { quote: DiscountQuote; cart: string; scope: string };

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

async function withAccount<T>(request: () => Promise<T>): Promise<T> {
  return navigator.locks ? navigator.locks.request("miz-italiai-order-account", request) : request();
}

function prepareAccount() {
  return withAccount(async () => {
    const response = await fetch("/api/account", { method: "POST" });
    if (!response.ok) throw new Error("Could not prepare checkout");
    return await response.json() as OrderAccount;
  });
}

const accountErrors: Record<string, string> = {
  already_signed_in: "در یکی از تب‌ها وارد شدی. وضعیت حساب رو دوباره بررسی کن.",
  invalid_credentials_format: "قالب نام کاربری و طول گذرواژه رو بررسی کن.",
  invalid_login: "نام کاربری یا گذرواژه درست نیست.",
  username_taken: "این نام کاربری گرفته شده. یه نام دیگه انتخاب کن.",
  rate_limited: "تعداد تلاش‌ها زیاد شده. چند دقیقه دیگه دوباره امتحان کن.",
};

async function failed(response: Response) {
  const { error } = await response.json().catch(() => ({})) as { error?: string };
  if (error === "discount_sign_in") return "برای استفاده از کد تخفیف، وارد حسابت شو.";
  if (error === "discount_invalid") return "این کد تخفیف معتبر یا فعال نیست.";
  if (error === "discount_changed") return "مبلغ سفارش تغییر کرده. کد تخفیف رو دوباره اعمال کن.";
  if (error === "guest_session_required") return "برای ثبت سفارش مهمان، اجازهٔ ذخیرهٔ کوکی رو در مرورگرت فعال کن.";
  if (error === "order_session_required") return "وضعیت سفارش رو با همون حساب یا مرورگری که سفارش دادی بررسی کن.";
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
  const [account, setAccount] = useState<OrderAccount | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [returnFromPayment, setReturnFromPayment] = useState(false);
  const [busy, setBusy] = useState(false);
  const [quoteBusy, setQuoteBusy] = useState(false);
  const [discount, setDiscount] = useState<AppliedDiscount | null>(null);
  const submitting = useRef(false);
  const sortedItems = useMemo(() => [...items].sort((a, b) => cartLineKey(a).localeCompare(cartLineKey(b))), [items]);
  const cartSignature = JSON.stringify(sortedItems);
  const appliedDiscount = discount?.cart === cartSignature && discount.scope === account?.scope
    ? discount.quote : null;

  useEffect(() => {
    let active = true;
    void prepareAccount().then((current) => { if (active) setAccount(current); }).catch(() => {
      // The order button can retry if the first request failed.
    });
    return () => { active = false; };
  }, []);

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
          const text = await failed(response);
          if (active) setNotice({ text, orderId: orderId! });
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

  function changeAccount(action: AccountAction) {
    return withAccount(async () => {
      const response = await fetch("/api/account/" + action.kind, {
        method: "POST",
        ...(action.kind === "logout" ? {} : {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: action.username, password: action.password }),
        }),
      });
      if (!response.ok) {
        const { error } = await response.json().catch(() => ({})) as { error?: string };
        if (error === "already_signed_in") {
          const state = await fetch("/api/account", { method: "POST" });
          if (state.ok) setAccount(await state.json() as OrderAccount);
        }
        throw new Error(accountErrors[error ?? ""] ?? "ارتباط با بخش حساب برقرار نشد. دوباره تلاش کن.");
      }
      const next = await response.json() as OrderAccount;
      setAccount(next);
      setDiscount(null);
      setNotice(null);
      return next;
    });
  }

  async function applyDiscount(code: string) {
    if (!items.length || busy || quoteBusy || !code.trim()) return;
    setQuoteBusy(true);
    setNotice(null);
    setDiscount(null);
    try {
      const current = await prepareAccount();
      setAccount(current);
      if (!current.signedIn) {
        setNotice({ text: "برای استفاده از کد تخفیف، وارد حسابت شو." });
        return;
      }
      const response = await fetch("/api/discounts/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: sortedItems, discount_code: code }),
      });
      if (!response.ok) {
        setNotice({ text: await failed(response) });
        return;
      }
      const quote = await response.json() as DiscountQuote;
      setDiscount({ quote, cart: cartSignature, scope: current.scope });
    } catch {
      setNotice({ text: "بررسی کد تخفیف به مشکل خورد. دوباره تلاش کن." });
    } finally {
      setQuoteBusy(false);
    }
  }

  async function finish() {
    if (!items.length || submitting.current || quoteBusy) return;
    submitting.current = true;
    setBusy(true);
    setNotice(null);
    try {
      const current = await prepareAccount();
      setAccount(current);
      const { scope: accountScope, signedIn } = current;
      if (discount && (!appliedDiscount || current.scope !== discount.scope)) {
        if (!signedIn) {
          setDiscount(null);
          setNotice({ text: "برای استفاده از تخفیف وارد حساب شو. می‌تونی بدون تخفیف هم به‌عنوان مهمان ادامه بدی." });
        } else {
          setNotice({ text: "کد تخفیف رو برای این سبد دوباره اعمال یا از سبد حذف کن." });
        }
        return;
      }
      const signature = appliedDiscount
        ? JSON.stringify([sortedItems, appliedDiscount.code, appliedDiscount.total_toman]) : cartSignature;
      const attempt = await withAttempts((current) => {
        const existing = current.find((entry) => entry.signature === signature && entry.scope === accountScope)
          ?? (signedIn ? current.find((entry) => entry.signature === signature && !entry.scope) : undefined);
        if (existing?.scope) return existing;
        if (existing) {
          const claimed = { ...existing, scope: accountScope };
          writeAttempts(current.map((entry) => entry === existing ? claimed : entry));
          return claimed;
        }
        const next = { signature, requestId: crypto.randomUUID(), scope: accountScope };
        writeAttempts([...current, next]);
        return next;
      });
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request_id: attempt.requestId,
          items: sortedItems,
          ...(appliedDiscount ? {
            discount_code: appliedDiscount.code, expected_total_toman: appliedDiscount.total_toman,
          } : {}),
        }),
      });
      if (!response.ok) {
        if (appliedDiscount && (response.status === 403 || response.status === 409 || response.status === 422)) {
          setDiscount(null);
        }
        setNotice({ text: await failed(response) });
        return;
      }
      const order = await response.json() as Order;
      await withAttempts((current) => {
        writeAttempts(current.map((entry) => entry.requestId === attempt.requestId
          ? { ...entry, orderId: order.order_id, scope: accountScope } : entry));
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

  return {
    account, changeAccount, notice, busy, returnFromPayment, finish,
    appliedDiscount, discountCode: discount?.quote.code ?? "", quoteBusy, applyDiscount,
    clearDiscount: () => { setDiscount(null); setNotice(null); },
  };
}
