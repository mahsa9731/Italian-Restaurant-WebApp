"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { removeSubmittedItems } from "./cart-storage";
import { cartLineKey, restoreCart, type CartLine } from "./menu";
import type { SubmittedOrder } from "./order";

type Attempt = { signature: string; requestId: string; orderId?: string; scope?: string; cleared?: boolean };
type Notice = { text: string };
export type OrderAccount = { signedIn: boolean; scope: string; username: string | null };
export type AccountAction = { kind: "login" | "register"; username: string; password: string } | { kind: "logout" };
export type DiscountQuote = { code: string; subtotal_toman: number; discount_toman: number; total_toman: number };
type DiscountAttempt = { code: string; cart: string; scope: string; requestId: string; quote?: DiscountQuote };

const key = "miz-italiai-checkout-v1";
let attempts: Attempt[] = [];
const discountKey = "miz-italiai-discount-v1:";
const unsavedDiscounts = new Map<string, DiscountAttempt | null>();

function readDiscount(scope: string): DiscountAttempt | null {
  if (unsavedDiscounts.has(scope)) return unsavedDiscounts.get(scope) ?? null;
  try {
    const raw = localStorage.getItem(discountKey + scope);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Partial<DiscountAttempt> | null;
    return saved?.scope === scope && typeof saved.cart === "string" && typeof saved.code === "string" &&
      typeof saved.requestId === "string" ? saved as DiscountAttempt : null;
  } catch {
    return null;
  }
}

function saveDiscount(scope: string, value: DiscountAttempt | null) {
  try {
    if (value) localStorage.setItem(discountKey + scope, JSON.stringify(value));
    else localStorage.removeItem(discountKey + scope);
    unsavedDiscounts.delete(scope);
  } catch {
    // Storage can be readable even when its quota blocks a write.
    unsavedDiscounts.set(scope, value);
  }
}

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

async function loadAccount() {
  const response = await fetch("/api/account", { method: "POST" });
  if (!response.ok) throw new Error("Could not prepare checkout");
  return await response.json() as OrderAccount;
}

function prepareAccount() {
  return withAccount(loadAccount);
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
  if (error === "discount_used") return "این کد قبلاً اعمال شده و منقضی شده.";
  if (error === "discount_apply_required") return "اول کد تخفیف رو در همین سبد اعمال کن.";
  if (error === "discount_cart_changed") return "این تخفیف برای ترکیب قبلی سبد ثبت شده. سبد رو به حالت قبلی برگردون یا بدون این تخفیف ادامه بده.";
  if (error === "discount_changed") return "مبلغ سبد تغییر کرده. می‌تونی بدون این تخفیف ادامه بدی.";
  if (error === "guest_session_required") return "برای ثبت سفارش مهمان، اجازهٔ ذخیرهٔ کوکی رو در مرورگرت فعال کن.";
  if (error === "order_session_required") return "وضعیت سفارش رو با همون حساب یا مرورگری که سفارش دادی بررسی کن.";
  if (response.status === 400 || response.status === 413) {
    return "سبد رو بررسی کن. حداکثر ۱۰۰ آیتم می‌تونی در یک سفارش ثبت کنی.";
  }
  return "ارتباط با بخش سفارش برقرار نشد. دوباره تلاش کن.";
}

async function acceptRegistration(order: SubmittedOrder, scope: string) {
  const submitted = restoreCart(JSON.stringify(order.items));
  if (!submitted.length) return;
  await withAttempts(async (current) => {
    const attempt = current.find((entry) => entry.orderId === order.order_id && entry.scope === scope);
    if (!attempt || attempt.cleared) return;
    await removeSubmittedItems(order.order_id, submitted);
    if (readDiscount(scope)?.requestId === attempt.requestId) saveDiscount(scope, null);
    // Keep the latest submitted order per shopper for the cart's receipt shortcut.
    writeAttempts(current.map((entry) => entry === attempt ? { ...entry, signature: "", cleared: true } : entry));
  });
}

export function useCheckout(items: readonly CartLine[]) {
  const [account, setAccount] = useState<OrderAccount | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [currentOrder, setCurrentOrder] = useState<SubmittedOrder | null>(null);
  const [openedOrder, setOpenedOrder] = useState<string | null>(null);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [quoteBusy, setQuoteBusy] = useState(false);
  const [discount, setDiscount] = useState<DiscountAttempt | null>(null);
  const submitting = useRef(false);
  const applying = useRef(false);
  const sortedItems = useMemo(() => [...items].sort((a, b) => cartLineKey(a).localeCompare(cartLineKey(b))), [items]);
  const cartSignature = JSON.stringify(sortedItems);
  const accountScope = account?.signedIn ? account.scope : null;
  const currentDiscount = discount?.scope === accountScope ? discount : null;
  const appliedDiscount = currentDiscount?.cart === cartSignature ? currentDiscount.quote ?? null : null;

  useEffect(() => {
    if (!accountScope) return;
    const sync = () => setDiscount(readDiscount(accountScope));
    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === discountKey + accountScope || event.key === null) sync();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [accountScope]);

  useEffect(() => {
    let active = true;
    const returnedId = new URL(window.location.href).searchParams.get("order");
    void prepareAccount().then(async (current) => {
      if (!active) return;
      setAccount(current);
      const last = readAttempts().findLast((entry) => entry.scope === current.scope && entry.orderId);
      setLastOrderId(last?.orderId ?? null);
      const recovery = readAttempts().find((entry) => entry.scope === current.scope && entry.orderId === returnedId) ?? last;
      if (!recovery?.orderId || recovery.cleared) return;
      // A reload between saving the receipt ID and cleaning the cart can safely finish the cleanup.
      const saved = await fetch("/api/orders/" + encodeURIComponent(recovery.orderId));
      if (saved.ok && active) {
        await acceptRegistration(await saved.json() as SubmittedOrder, current.scope);
        if (active && current.signedIn) setDiscount(readDiscount(current.scope));
      }
    }).catch(() => {
      // The order button can retry if the first request failed.
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    const orderId = url.searchParams.get("order");
    const checkout = url.searchParams.get("checkout");
    if (!orderId || !checkout) return;
    setOpenedOrder(orderId);
    url.searchParams.delete("order");
    url.searchParams.delete("checkout");
    window.history.replaceState(window.history.state, "", url);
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
      setCurrentOrder(null);
      setLastOrderId(readAttempts().findLast((entry) => entry.scope === next.scope && entry.orderId)?.orderId ?? null);
      setDiscount(next.signedIn ? readDiscount(next.scope) : null);
      setNotice(null);
      return next;
    });
  }

  async function applyDiscount(input: string) {
    const code = input.trim().toUpperCase();
    if (!items.length || submitting.current || applying.current || !code) return;
    applying.current = true;
    setQuoteBusy(true);
    setNotice(null);
    try {
      await withAccount(async () => {
        const current = await loadAccount();
        setAccount(current);
        if (!current.signedIn) {
          setNotice({ text: "برای استفاده از کد تخفیف، وارد حسابت شو." });
          return;
        }
        const previous = readDiscount(current.scope);
        if (previous && (previous.code !== code || previous.cart !== cartSignature)) {
          setDiscount(previous);
          setNotice({ text: "اول تخفیف قبلی رو از سبد حذف کن." });
          return;
        }
        if (previous?.quote) {
          setDiscount(previous);
          return;
        }
        const pending = previous ?? { code, requestId: crypto.randomUUID(), cart: cartSignature, scope: current.scope };
        saveDiscount(current.scope, pending);
        setDiscount(pending);
        const response = await fetch("/api/discounts/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ request_id: pending.requestId, items: sortedItems, discount_code: code }),
        });
        if (!response.ok) {
          if (response.status < 500) {
            saveDiscount(current.scope, null);
            setDiscount(null);
          }
          setNotice({ text: await failed(response) });
          return;
        }
        const quote = await response.json() as DiscountQuote;
        const applied = { ...pending, quote };
        saveDiscount(current.scope, applied);
        setDiscount(applied);
      });
    } catch {
      setNotice({ text: "پاسخ اعمال تخفیف دریافت نشد. دوباره همون کد رو بررسی کن." });
    } finally {
      applying.current = false;
      setQuoteBusy(false);
    }
  }

  async function finish() {
    if (!items.length || submitting.current || applying.current) return;
    submitting.current = true;
    setBusy(true);
    setNotice(null);
    try {
      const current = await prepareAccount();
      setAccount(current);
      const { scope: ownerScope, signedIn } = current;
      if (currentDiscount && (!signedIn || currentDiscount.scope !== ownerScope)) {
        setNotice({ text: "حساب کاربری تغییر کرده. سبد رو دوباره بررسی کن." });
        return;
      }
      const saved = signedIn ? readDiscount(ownerScope) : null;
      const selection = saved?.cart === cartSignature ? saved.quote : undefined;
      if (saved && !selection) {
        setNotice({ text: saved.cart === cartSignature ? "نتیجهٔ اعمال کد رو دوباره بررسی کن یا کد رو از سبد حذف کن."
          : "این تخفیف برای ترکیب قبلی سبد ثبت شده. سبد رو به حالت قبلی برگردون یا کد رو حذف کن." });
        return;
      }
      if (selection?.code !== appliedDiscount?.code || selection?.total_toman !== appliedDiscount?.total_toman) {
        setDiscount(saved);
        setNotice({ text: "تخفیف سبد تغییر کرده. مبلغ قابل پرداخت رو دوباره بررسی کن." });
        return;
      }
      const signature = selection ? JSON.stringify([sortedItems, selection.code, selection.total_toman]) : cartSignature;
      const attempt = await withAttempts((current) => {
        const existing = current.find((entry) => entry.scope === ownerScope && !entry.cleared &&
          (saved ? entry.requestId === saved.requestId : entry.signature === signature))
          ?? (signedIn && !saved ? current.find((entry) => entry.signature === signature && !entry.scope && !entry.cleared) : undefined);
        if (existing?.scope) return existing;
        if (existing) {
          const claimed = { ...existing, scope: ownerScope };
          writeAttempts(current.map((entry) => entry === existing ? claimed : entry));
          return claimed;
        }
        const next = { signature, requestId: saved?.requestId ?? crypto.randomUUID(), scope: ownerScope };
        const latest = current.findLast((entry) => entry.scope === ownerScope && entry.orderId);
        writeAttempts([...current.filter((entry) => entry === latest || entry.scope !== ownerScope || !entry.cleared), next]);
        return next;
      });
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request_id: attempt.requestId,
          items: sortedItems,
          ...(selection ? {
            discount_code: selection.code, expected_total_toman: selection.total_toman,
          } : {}),
        }),
      });
      if (!response.ok) {
        setNotice({ text: await failed(response) });
        return;
      }
      const order = await response.json() as SubmittedOrder;
      await withAttempts((current) => {
        writeAttempts(current.map((entry) => entry.requestId === attempt.requestId
          ? { ...entry, orderId: order.order_id, scope: ownerScope } : entry));
      });
      await acceptRegistration(order, ownerScope);
      setLastOrderId(order.order_id);
      setDiscount(readDiscount(ownerScope));
      setCurrentOrder(order);
      setOpenedOrder(order.order_id);
      if (order.checkout_url) window.location.assign(order.checkout_url);
    } catch {
      setNotice({ text: "ارتباط با بخش سفارش برقرار نشد. دوباره تلاش کن." });
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return {
    account, changeAccount, notice, busy, openedOrder, currentOrder, lastOrderId, finish,
    appliedDiscount, discountCode: currentDiscount?.code ?? "", quoteBusy, applyDiscount,
    discountCartChanged: Boolean(currentDiscount && currentDiscount.cart !== cartSignature),
    clearDiscount: () => {
      if (accountScope) saveDiscount(accountScope, null);
      setDiscount(null);
      setNotice(null);
    },
  };
}
