import { useEffect, useState } from "react";
import { History, ReceiptText, TicketPercent } from "lucide-react";

import { Button } from "@/components/ui/button";
import { restaurantName } from "@/lib/brand";
import { formatNumber } from "@/lib/menu";
import type { OrderReceipt, WelcomeOffer } from "@/lib/order";
import { Price } from "./price";

const orderDate = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeZone: "Asia/Tehran" });
type OrderPage = { orders: OrderReceipt[]; next: string | null };

export function AccountOrders({ onOrder }: { onOrder: (id: string) => void }) {
  const [page, setPage] = useState<OrderPage | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/account/orders", { signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error();
      const next = await response.json() as OrderPage;
      if (!controller.signal.aborted) setPage(next);
    }).catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [version]);

  async function loadMore() {
    if (!page?.next || busy) return;
    setBusy(true);
    setError(false);
    try {
      const response = await fetch("/api/account/orders?before=" + encodeURIComponent(page.next));
      if (!response.ok) throw new Error();
      const next = await response.json() as OrderPage;
      setPage({ orders: [...page.orders, ...next.orders], next: next.next });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-orders" aria-labelledby="account-orders-title">
      <h3 id="account-orders-title"><History size={19} aria-hidden="true" /> سفارش‌های من</h3>
      {busy && !page && <p role="status">داریم سفارش‌هات رو می‌گیریم…</p>}
      {page?.orders.length === 0 && <p>هنوز سفارشی با این حساب ثبت نکردی.</p>}
      {!!page?.orders.length && <ul role="list">
        {page.orders.map((order) => {
          const paid = order.status === "paid";
          return <li key={order.order_id}>
            <button type="button" className="account-order" onClick={() => onOrder(order.order_id)}>
              <ReceiptText size={18} aria-hidden="true" />
              <span>
                <strong>{order.lines[0]?.dish ?? "سفارش " + restaurantName}{order.lines.length > 1
                  ? " و " + formatNumber(order.lines.length - 1) + " مورد دیگر" : ""}</strong>
                <span>{orderDate.format(order.created_at)} · {paid ? "پرداخت‌شده"
                  : order.payment_method === "at_pickup" ? "پرداخت هنگام تحویل" : "در انتظار پرداخت"}</span>
              </span>
              <Price value={order.total_toman} />
            </button>
          </li>;
        })}
      </ul>}
      {error && <p role="alert">دریافت سفارش‌ها به مشکل خورد.</p>}
      {page?.next && <Button type="button" variant="outline" disabled={busy} onClick={() => void loadMore()}>
        {busy ? "در حال دریافت…" : "سفارش‌های بیشتر"}
      </Button>}
      {!page && error && <Button type="button" variant="outline" onClick={() => {
        setError(false);
        setBusy(true);
        setVersion((value) => value + 1);
      }}>تلاش دوباره</Button>}
    </section>
  );
}

export function WelcomeCard({ onUse }: { onUse?: (code: string) => void }) {
  const [offer, setOffer] = useState<WelcomeOffer | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/account/welcome", { signal: controller.signal }).then(async (response) => {
      if (response.ok && !controller.signal.aborted) {
        const { offer } = await response.json() as { offer: WelcomeOffer | null };
        if (!controller.signal.aborted) setOffer(offer);
      }
    }).catch(() => undefined);
    return () => controller.abort();
  }, []);
  if (!offer) return null;
  return (
    <section className="welcome-ticket" aria-label="تخفیف سه خرید اول">
      <TicketPercent size={22} aria-hidden="true" />
      <div>
        <strong>{formatNumber(offer.percent)}٪ تخفیف خرید {formatNumber(offer.purchase)} از ۳</strong>
        <p>کد مخصوص حساب شما <bdi dir="ltr">{offer.code}</bdi></p>
      </div>
      {onUse && <Button type="button" variant="outline" onClick={() => onUse(offer.code)}>استفاده از کد حساب</Button>}
    </section>
  );
}
