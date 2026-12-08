import { useEffect, useState } from "react";
import { ChefHat, ClipboardList, CreditCard, History, ReceiptText, ShoppingBag, Store } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { restaurantName } from "@/lib/brand";
import { formatNumber, type CartLine } from "@/lib/menu";
import type { SubmittedOrder } from "@/lib/order";
import { Price } from "./price";
import { KitchenPass, type KitchenPhase } from "./kitchen-pass";

const orderDate = new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Tehran" });
const pickupTime = new Intl.DateTimeFormat("fa-IR", { timeStyle: "short", timeZone: "Asia/Tehran" });
const clockDigits = new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2, useGrouping: false });
const paymentNotes: Record<string, string> = {
  gateway_unconfigured: "درگاه پرداخت فعلاً فعال نیست. رسید سفارشت ذخیره شد.",
  gateway_error: "ارتباط با درگاه قطع شد. می‌تونی دوباره همین سفارش رو پرداخت کنی.",
  gateway_busy: "در حال گرفتن لینک پرداختیم. تا چند لحظهٔ دیگه دوباره امتحان کن.",
  payment_in_progress: "اول پرداخت سفارش قبلی رو از «سفارش‌های من» ادامه بده.",
  welcome_expired: "کد این سفارش منقضی شده. می‌تونی آیتم‌ها رو دوباره به سبد برگردونی.",
};

function usePickupCountdown(pickup: SubmittedOrder["pickup"]) {
  const [sample, setSample] = useState<{ pickup: NonNullable<SubmittedOrder["pickup"]>; now: number } | null>(null);
  useEffect(() => {
    if (!pickup || pickup.ready_at === null || pickup.ready_at <= pickup.server_time) return;
    const readyAt = pickup.ready_at;
    const start = performance.now();
    const tick = () => {
      const now = pickup.server_time + performance.now() - start;
      setSample({ pickup, now });
      if (now >= readyAt) window.clearInterval(timer);
    };
    const timer = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [pickup]);

  if (!pickup || pickup.ready_at === null) return null;
  const now = sample?.pickup === pickup ? sample.now : pickup.server_time;
  return Math.max(0, Math.ceil((pickup.ready_at - now) / 1000));
}

const receiptBack = {
  account: { icon: History, label: "سفارش‌های من" },
  cart: { icon: ShoppingBag, label: "برگشت به سبد" },
  tracking: { icon: ReceiptText, label: "پیگیری سفارش" },
};

export function OrderDialog({ id, initial, backTo, onBack, onRestore, onWatch }: {
  id: string;
  initial: SubmittedOrder | null;
  backTo: keyof typeof receiptBack;
  onBack: () => void;
  onRestore: (items: CartLine[]) => void;
  onWatch: (order: SubmittedOrder) => void;
}) {
  const [order, setOrder] = useState(initial);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [version, setVersion] = useState(0);
  const remaining = usePickupCountdown(order?.pickup ?? null);
  const { icon: BackIcon, label: backLabel } = receiptBack[backTo];
  const backButton = <Button type="button" variant="outline" onClick={onBack}>
    <BackIcon size={17} aria-hidden="true" /> {backLabel}
  </Button>;

  useEffect(() => {
    if (order) onWatch(order);
  }, [order, onWatch]);

  useEffect(() => {
    if (initial && !version) return;
    const controller = new AbortController();
    fetch("/api/orders/" + encodeURIComponent(id), { signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error(response.status === 401 || response.status === 404
        ? "برای دیدن این رسید، از همان حساب یا مرورگری که سفارش دادی استفاده کن."
        : "ارتباط با بخش سفارش برقرار نشد.");
      const next = await response.json() as SubmittedOrder;
      if (!controller.signal.aborted) setOrder(next);
    }).catch((issue) => {
      if (!controller.signal.aborted) setError(issue instanceof TypeError ? "ارتباط با بخش سفارش برقرار نشد." : issue.message);
    });
    return () => controller.abort();
  }, [id, initial, version]);

  async function retryPayment() {
    setRetrying(true);
    setError("");
    try {
      const response = await fetch("/api/orders/" + encodeURIComponent(id) + "/retry", { method: "POST" });
      if (!response.ok) throw new Error();
      const next = await response.json() as SubmittedOrder;
      setOrder(next);
      if (next.checkout_url) window.location.assign(next.checkout_url);
    } catch {
      setError("ارتباط با بخش پرداخت برقرار نشد. دوباره تلاش کن.");
    } finally {
      setRetrying(false);
    }
  }

  const paid = order?.status === "paid";
  const payAtPickup = order?.payment_method === "at_pickup";
  const phase: KitchenPhase = remaining === 0 ? "pickup"
    : remaining !== null ? "preparing" : paid ? "receipt" : "payment";
  const paymentUrl = phase === "payment" ? order?.checkout_url : null;
  const canRetryPayment = order && phase === "payment" && !payAtPickup && !paymentUrl &&
    order.issue !== "gateway_unconfigured" && order.issue !== "welcome_expired";
  const canRestoreItems = order?.issue === "welcome_expired" && order.items.length > 0;
  const minutesLeft = remaining === null ? 0 : Math.floor(remaining / 60);
  const secondsLeft = remaining === null ? 0 : remaining % 60;
  const description = !order ? "وضعیت و جزئیات سفارش"
    : phase === "pickup" ? "زمان تقریبی آماده‌سازی تموم شد. برای تحویل، شمارهٔ سفارش رو به پیشخوان نشون بده."
    : phase === "preparing" ? "سفارشت در حال آماده‌سازیه. وقتی تایمر تموم شد، به پیشخوان سر بزن."
    : paid ? "پرداخت این سفارش تأیید شده و جزئیات رسید در دسترسه."
    : "سفارشت ثبت شد. بعد از تأیید پرداخت، آماده‌سازی شروع می‌شه.";
  return (
    <>
      <DialogTitle className="dialog-heading">
        {phase === "pickup" ? "وقت تحویل سفارشته" : phase === "preparing" ? "سفارشت در حال آماده‌سازیه"
          : paid ? "رسید سفارش پرداخت‌شده" : "رسید سفارش"}
      </DialogTitle>
      <DialogDescription className="dialog-description">
        {description}
      </DialogDescription>
      <p className={!order && !error ? "order-loading" : "sr-only"} role="status" aria-atomic="true">
        {error ? "" : order ? description : "داریم وضعیت سفارشت رو می‌گیریم…"}
      </p>
      {error && <p className="checkout-notice" role="alert">{error}</p>}
      {!order && error && <div className="order-actions">
        <Button type="button" variant="outline" onClick={() => {
          setError("");
          setVersion((value) => value + 1);
        }}>بررسی دوباره</Button>
        {backButton}
      </div>}
      {order && (
        <>
          <KitchenPass order={order} phase={phase} />
          {order.pickup && order.pickup.ready_at !== null && <section className="pickup-panel" data-phase={phase} aria-labelledby="pickup-title">
            {phase === "preparing" ? <>
              <div>
                <h3 id="pickup-title">آماده‌سازی حدود {formatNumber(order.pickup.minutes)} دقیقه</h3>
                <p>زمان تقریبی تحویل <time dateTime={new Date(order.pickup.ready_at).toISOString()}>
                  {pickupTime.format(order.pickup.ready_at)}
                </time></p>
              </div>
              <div className="pickup-timer" role="timer" aria-label="زمان باقی‌مانده">
                <bdi dir="ltr" aria-hidden="true">{clockDigits.format(minutesLeft)}:{clockDigits.format(secondsLeft)}</bdi>
                <span className="sr-only">{formatNumber(minutesLeft)} دقیقه و {formatNumber(secondsLeft)} ثانیه</span>
              </div>
              <progress max={order.pickup.minutes * 60} value={Math.max(0, order.pickup.minutes * 60 - (remaining ?? 0))}
                aria-label="پیشرفت زمان تقریبی آماده‌سازی" />
            </> : <h3 id="pickup-title"><Store size={20} aria-hidden="true" /> تحویل حضوری از پیشخوان</h3>}
            {payAtPickup && !paid && <p className="pickup-payment">پرداخت هنگام تحویل · <Price value={order.total_toman} /></p>}
          </section>}
          {phase !== "receipt" && <ol role="list" className="order-stages" aria-label="مراحل سفارش">
            <li data-done="true"><ClipboardList size={17} aria-hidden="true" /> ثبت سفارش</li>
            <li data-done={phase === "pickup"} aria-current={phase === "pickup" ? undefined : "step"}>
              {phase === "payment" ? <CreditCard size={17} aria-hidden="true" /> : <ChefHat size={17} aria-hidden="true" />}
              {phase === "payment" ? "در انتظار پرداخت" : "آماده‌سازی"}
            </li>
            <li aria-current={phase === "pickup" ? "step" : undefined}>
              <Store size={17} aria-hidden="true" /> تحویل حضوری
            </li>
          </ol>}
          {order.issue && <p className="checkout-notice" role="status">{paymentNotes[order.issue]}</p>}
          <details className="receipt-details">
            <summary><ReceiptText size={18} aria-hidden="true" /> جزئیات رسید <Price value={order.total_toman} /></summary>
            <ul role="list">{order.lines.map((line, index) => <li key={index}>
              <div>
                <strong>{line.dish} · {formatNumber(line.quantity)} عدد</strong>
                {line.restaurant !== restaurantName && <span>رستوران {line.restaurant}</span>}
                {line.toppings.length > 0 && <span>{line.toppings.join("، ")}</span>}
              </div>
              {line.unitToman !== null && <Price value={line.unitToman * line.quantity} />}
            </li>)}</ul>
            <dl>
              {order.discount_toman > 0 && <div><dt>تخفیف {order.discount_code && <bdi dir="ltr">{order.discount_code}</bdi>}</dt>
                <dd><Price value={order.discount_toman} /></dd></div>}
              <div><dt>جمع سفارش</dt><dd><Price value={order.total_toman} /></dd></div>
              <div><dt>زمان ثبت</dt><dd>{orderDate.format(order.created_at)}</dd></div>
              {order.paid_at && <div><dt>زمان پرداخت</dt><dd>{orderDate.format(order.paid_at)}</dd></div>}
              {order.payment_reference && <div><dt>شمارهٔ پیگیری پرداخت</dt><dd><bdi dir="ltr">{order.payment_reference}</bdi></dd></div>}
              <div><dt>شناسهٔ سفارش</dt><dd><bdi dir="ltr">{order.order_id}</bdi></dd></div>
            </dl>
          </details>
          {(paymentUrl || canRetryPayment || canRestoreItems) && <div className="order-actions">
            {paymentUrl && <Button asChild>
              <a href={paymentUrl}><CreditCard size={18} aria-hidden="true" /> ادامهٔ پرداخت</a>
            </Button>}
            {canRetryPayment &&
              <Button type="button" disabled={retrying} onClick={() => void retryPayment()}>
                <CreditCard size={18} aria-hidden="true" /> {retrying ? "ارتباط با درگاه…" : "پرداخت سفارش"}
              </Button>}
            {canRestoreItems && <Button type="button"
              onClick={() => onRestore(order.items)}><ShoppingBag size={18} aria-hidden="true" /> بازگرداندن آیتم‌ها به سبد</Button>}
          </div>}
        </>
      )}
    </>
  );
}
