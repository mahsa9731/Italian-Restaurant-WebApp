import { useEffect, useRef, useState } from "react";
import { CookingPot, CreditCard, KeyRound, Minus, Plus, ReceiptText, Store } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cartLineKey, cartLinePrice, formatNumber, getDish, getToppings, type CartLine } from "@/lib/menu";
import type { useCheckout } from "@/lib/use-checkout";
import { Price } from "./price";
import { WelcomeCard } from "./account-orders";

export function CartContents({
  items,
  count,
  onQuantityChange,
  checkout,
  onSignIn,
  onOrder,
}: {
  items: readonly CartLine[];
  count: number;
  onQuantityChange: (key: string, delta: number) => void;
  checkout: ReturnType<typeof useCheckout>;
  onSignIn: () => void;
  onOrder: (id: string) => void;
}) {
  const [code, setCode] = useState(checkout.discountCode);
  const [onlinePayment, setOnlinePayment] = useState<boolean | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const total = items.reduce((sum, line) => sum + cartLinePrice(line) * line.quantity, 0);
  const { account, appliedDiscount, notice, busy, quoteBusy } = checkout;
  const isMember = account?.signedIn;
  const lastOrder = checkout.lastOrderId;
  const savedCode = checkout.discountCode;

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/checkout", { signal: controller.signal }).then(async (response) => {
      if (!response.ok) return;
      const { payments_enabled } = await response.json() as { payments_enabled: boolean };
      if (!controller.signal.aborted) setOnlinePayment(payments_enabled);
    }).catch(() => { /* Keep registration available when the status check fails. */ });
    return () => controller.abort();
  }, []);

  return (
    <>
      <DialogTitle ref={title} className="dialog-heading">سبد سفارش</DialogTitle>
      <DialogDescription className="dialog-description">غذاها و نوشیدنی‌هایی که انتخاب کردی.</DialogDescription>
      {items.length === 0 ? (
        <div className="cart-empty">
          <CookingPot size={32} strokeWidth={1.4} aria-hidden="true" />
          <p>سبد سفارش هنوز خالیه.</p>
        </div>
      ) : (
        <>
          <ul role="list" className="cart-lines">
            {items.map((item) => {
              const dish = getDish(item.dishId);
              const toppings = getToppings(item.toppingIds);
              const key = cartLineKey(item);
              const variantLabel = dish.name + (toppings.length
                ? "، با " + toppings.map(({ name }) => name).join("، ") : "، بدون افزودنی");
              const unitPrice = cartLinePrice(item);

              return (
                <li key={key} className="cart-line">
                  <div className="cart-item-info">
                    <strong className="font-bold">{dish.name}</strong>
                    {toppings.length > 0 && (
                      <p className="text-sm text-muted-foreground">{toppings.map(({ name }) => name).join("، ")}</p>
                    )}
                  </div>
                  <div className="cart-item-prices">
                    <span className="cart-line-total"><span>جمع این مورد</span><Price value={unitPrice * item.quantity} /></span>
                    <span className="cart-unit-price"><span>هر عدد</span><Price value={unitPrice} /></span>
                  </div>
                  <div className="cart-quantity" role="group" aria-label={"تعداد " + variantLabel}>
                    <Button
                      className="cart-step"
                      variant="outline"
                      size="icon"
                      type="button"
                      aria-label={"افزایش تعداد " + variantLabel}
                      onClick={() => onQuantityChange(key, 1)}
                    >
                      <Plus size={17} aria-hidden="true" />
                    </Button>
                    <span className="cart-item-count"><bdi>{formatNumber(item.quantity)}</bdi> عدد</span>
                    <Button
                      className="cart-step"
                      variant="outline"
                      size="icon"
                      type="button"
                      aria-label={(item.quantity === 1 ? "حذف " : "کاهش تعداد ") + variantLabel}
                      onClick={() => {
                        if (item.quantity === 1) title.current?.focus();
                        onQuantityChange(key, -1);
                      }}
                    >
                      <Minus size={17} aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="cart-total">
            <div>
              <strong>جمع سبد</strong>
              <span className="cart-summary-count"><bdi>{formatNumber(count)}</bdi> عدد در سبد</span>
            </div>
            <Price value={total} />
          </div>
          {isMember ? (
            <div className="cart-offers">
              <WelcomeCard key={account.scope + "/" + (appliedDiscount?.code ?? "")}
                onUse={savedCode || busy || quoteBusy ? undefined : (offer) => {
                setCode(offer);
                void checkout.applyDiscount(offer);
              }} />
              <form className="cart-discount" onSubmit={(event) => {
                event.preventDefault();
                void checkout.applyDiscount(savedCode || code);
              }}>
                <label htmlFor="cart-discount-code">کد تخفیف</label>
                <div className="cart-discount-actions">
                  <input
                    id="cart-discount-code"
                    aria-describedby={savedCode ? undefined : "cart-discount-hint"}
                    dir="ltr"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={32}
                    value={savedCode || code}
                    onChange={(event) => setCode(event.target.value)}
                    readOnly={Boolean(savedCode)}
                  />
                  {appliedDiscount || checkout.discountCartChanged ? (
                    <Button type="button" variant="outline" disabled={busy || quoteBusy} onClick={() => {
                      setCode("");
                      checkout.clearDiscount();
                    }}>حذف کد</Button>
                  ) : (
                    <Button type="submit" variant="outline" disabled={busy || quoteBusy || !(savedCode || code.trim())}>
                      {quoteBusy ? "در حال بررسی…" : savedCode ? "بررسی دوباره" : "اعمال کد"}
                    </Button>
                  )}
                </div>
                {!savedCode && <p id="cart-discount-hint" className="text-sm">
                  با اعمال کد، تخفیف فقط برای همین ترکیب سبد ثبت می‌شه و کد منقضی می‌شه.
                </p>}
                {checkout.discountCartChanged && <p className="text-sm" role="status">
                  تخفیف برای ترکیب قبلی سبد ثبت شده. سبد رو به حالت قبل برگردون یا کد رو حذف کن.
                </p>}
                {savedCode && !appliedDiscount && !checkout.discountCartChanged && (
                  <Button type="button" variant="ghost" disabled={busy || quoteBusy} onClick={() => {
                    setCode("");
                    checkout.clearDiscount();
                  }}>حذف کد</Button>
                )}
                {appliedDiscount && (
                  <dl className="cart-discount-totals">
                    <div><dt>تخفیف</dt><dd><Price value={appliedDiscount.discount_toman} /></dd></div>
                    <div><dt>مبلغ قابل پرداخت</dt><dd><Price value={appliedDiscount.total_toman} /></dd></div>
                  </dl>
                )}
                {appliedDiscount && <p className="text-sm">کد مصرف شد و تخفیف برای همین سفارش محفوظ است.</p>}
              </form>
            </div>
          ) : (
            <div className="cart-guest-note">
              <p>سفارش مهمان بدون تخفیف ثبت می‌شه. برای استفاده از کد تخفیف وارد شو یا حساب بساز.</p>
              <Button className="cart-guest-account" type="button" variant="outline" onClick={onSignIn} disabled={busy}>
                <KeyRound size={17} aria-hidden="true" /> ورود یا ساخت حساب
              </Button>
            </div>
          )}
          <p className="cart-pickup-note">
            <Store size={17} aria-hidden="true" />
            {onlinePayment === false ? "پرداخت و تحویل سفارش در پیشخوان رستوران انجام می‌شه."
              : "سفارش رو از پیشخوان رستوران تحویل بگیر."}
          </p>
          <Button className="cart-checkout" type="button" disabled={busy || quoteBusy || Boolean(isMember && savedCode && !appliedDiscount)} onClick={checkout.finish}>
            {onlinePayment ? <CreditCard size={19} aria-hidden="true" /> : <ReceiptText size={19} aria-hidden="true" />}
            {busy ? "داریم سفارشت رو ثبت می‌کنیم…" : onlinePayment ? "ثبت سفارش و پرداخت" : "ثبت سفارش حضوری"}
          </Button>
        </>
      )}
      {lastOrder && <Button className="last-order" type="button" variant="outline" onClick={() => onOrder(lastOrder)}>
        <ReceiptText size={17} aria-hidden="true" /> رسید آخرین سفارش
      </Button>}
      <div className="sr-only" role="status" aria-atomic="true">
        {count > 0 ? formatNumber(count) + " آیتم در سبد، جمع " + formatNumber(total) + " تومان" : "سبد سفارش خالیه."}
      </div>
      <div className="sr-only" role="status" aria-atomic="true">
        {appliedDiscount && ("کد تخفیف اعمال شد. مبلغ قابل پرداخت " + formatNumber(appliedDiscount.total_toman) + " تومان")}
      </div>
      <div role="status" aria-atomic="true" className={notice ? "checkout-notice" : "sr-only"}>
        {notice?.text ?? (busy ? "داریم سفارشت رو ثبت می‌کنیم." : quoteBusy ? "در حال بررسی کد تخفیف." : "")}
      </div>
    </>
  );
}
