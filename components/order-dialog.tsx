import { useEffect, useState } from "react";
import { Check, ChefHat, ClipboardList, CreditCard, Flame, History, ReceiptText, ShoppingBag } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { restaurantName } from "@/lib/brand";
import { dishes, formatNumber, type CartLine } from "@/lib/menu";
import type { SubmittedOrder } from "@/lib/order";
import { Price } from "./price";

const orderDate = new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Tehran" });
const paymentNotes: Record<string, string> = {
  gateway_unconfigured: "درگاه پرداخت فعلاً فعال نیست. رسید سفارشت ذخیره شد.",
  gateway_error: "ارتباط با درگاه قطع شد. می‌تونی دوباره همین سفارش رو پرداخت کنی.",
  gateway_busy: "در حال گرفتن لینک پرداختیم. تا چند لحظهٔ دیگه دوباره امتحان کن.",
  payment_in_progress: "اول پرداخت سفارش قبلی رو از «سفارش‌های من» ادامه بده.",
  welcome_expired: "کد این سفارش منقضی شده. می‌تونی آیتم‌ها رو دوباره به سبد برگردونی.",
};

function KitchenPass({ order, preparing }: { order: SubmittedOrder; preparing: boolean }) {
  const reduced = useReducedMotion();
  const paid = order.status === "paid";
  const dish = dishes.find(({ id }) => id === order.items[0]?.dishId);
  const items = order.lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <div className="kitchen-pass" data-paid={paid} data-preparing={preparing}>
      <div className="kitchen-counter" aria-hidden="true">
        <span className="kitchen-grid" />
        <div className="kitchen-hatch">
          <div className="kitchen-halo" />
          {dish && <motion.img className="kitchen-dish" src={dish.image} alt=""
            initial={reduced ? false : { opacity: 0, scale: .8, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 22 }} />}
          <div className="kitchen-steam"><span /><span /><span /></div>
          <div className="kitchen-flame">{preparing ? <Flame size={18} /> : <ChefHat size={18} />}</div>
        </div>
      </div>
      <motion.div className="kitchen-ticket" initial={reduced ? false : { opacity: 0, y: -36, rotate: -6 }}
        animate={{ opacity: 1, y: 0, rotate: -2 }} transition={{ type: "spring", stiffness: 200, damping: 23, delay: .12 }}>
        <div className="kitchen-ticket-pin" aria-hidden="true" />
        <span className="kitchen-ticket-brand"><ReceiptText size={16} aria-hidden="true" /> فیش آشپزخانه</span>
        <small className="kitchen-ticket-restaurant">{restaurantName}</small>
        <strong>{preparing ? "در صف آماده‌سازی" : paid ? "پرداخت تأیید شد" : "در انتظار پرداخت"}</strong>
        <span>{formatNumber(items)} آیتم در سفارش</span>
        <bdi dir="ltr">#{order.order_id.slice(0, 8).toUpperCase()}</bdi>
      </motion.div>
    </div>
  );
}

const receiptBack = {
  account: { icon: History, label: "سفارش‌های من" },
  cart: { icon: ShoppingBag, label: "برگشت به سبد" },
  tracking: { icon: ReceiptText, label: "پیگیری سفارش" },
};

export function OrderDialog({ id, initial, fresh, backTo, onBack, onRestore }: {
  id: string;
  initial: SubmittedOrder | null;
  fresh: boolean;
  backTo: keyof typeof receiptBack;
  onBack: () => void;
  onRestore: (items: CartLine[]) => void;
}) {
  const [order, setOrder] = useState(initial);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [version, setVersion] = useState(0);
  const [paidOnRetry, setPaidOnRetry] = useState(false);
  const { icon: BackIcon, label: backLabel } = receiptBack[backTo];
  const backButton = <Button type="button" variant="outline" onClick={onBack}>
    <BackIcon size={17} aria-hidden="true" /> {backLabel}
  </Button>;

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
      if (next.status === "paid") setPaidOnRetry(true);
      if (next.checkout_url) window.location.assign(next.checkout_url);
    } catch {
      setError("ارتباط با بخش پرداخت برقرار نشد. دوباره تلاش کن.");
    } finally {
      setRetrying(false);
    }
  }

  const paid = order?.status === "paid";
  const preparing = paid && (fresh || paidOnRetry);
  return (
    <>
      <DialogTitle className="dialog-heading">
        {preparing ? "سفارشت به آشپزخانه رسید" : paid ? "رسید سفارش پرداخت‌شده" : "رسید سفارش"}
      </DialogTitle>
      <DialogDescription className="dialog-description">
        {preparing ? "پرداختت تأیید شد و سفارشت در صف آماده‌سازیه."
          : paid ? "پرداخت این سفارش تأیید شده و جزئیات رسید در دسترسه."
          : order ? "سفارشت ثبت شد. بعد از تأیید پرداخت وارد صف آماده‌سازی می‌شه." : "وضعیت و جزئیات سفارش"}
      </DialogDescription>
      <p className={!order && !error ? "order-loading" : "sr-only"} role="status" aria-atomic="true">
        {error ? "" : preparing ? "پرداخت تأیید شد و سفارش در صف آماده‌سازیه."
          : paid ? "پرداخت این سفارش تأیید شده."
          : order ? "سفارش ثبت شده و در انتظار پرداخته." : "داریم وضعیت سفارشت رو می‌گیریم…"}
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
          <KitchenPass order={order} preparing={preparing} />
          <ol role="list" className="order-stages" aria-label="مراحل سفارش">
            <li data-done="true"><ClipboardList size={17} aria-hidden="true" /> ثبت سفارش</li>
            <li data-done={paid} aria-current={paid ? undefined : "step"}>
              {paid ? <Check size={17} aria-hidden="true" /> : <CreditCard size={17} aria-hidden="true" />}
              {paid ? "پرداخت شد" : "در انتظار پرداخت"}
            </li>
            <li data-done={paid} aria-current={paid ? "step" : undefined}>
              {paid && !preparing ? <ReceiptText size={17} aria-hidden="true" /> : <ChefHat size={17} aria-hidden="true" />}
              {paid && !preparing ? "رسید ذخیره شد" : "صف آشپزخانه"}
            </li>
          </ol>
          {order.issue && <p className="checkout-notice" role="status">{paymentNotes[order.issue]}</p>}
          <div className="order-actions">
            {!paid && order.checkout_url && <Button asChild>
              <a href={order.checkout_url}><CreditCard size={18} aria-hidden="true" /> ادامهٔ پرداخت</a>
            </Button>}
            {!paid && !order.checkout_url && order.issue !== "gateway_unconfigured" && order.issue !== "welcome_expired" &&
              <Button type="button" disabled={retrying} onClick={() => void retryPayment()}>
                <CreditCard size={18} aria-hidden="true" /> {retrying ? "ارتباط با درگاه…" : "پرداخت سفارش"}
              </Button>}
            {!!order.items.length && order.issue === "welcome_expired" && <Button type="button"
              onClick={() => onRestore(order.items)}><ShoppingBag size={18} aria-hidden="true" /> بازگرداندن آیتم‌ها به سبد</Button>}
            {backButton}
          </div>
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
        </>
      )}
    </>
  );
}
