import { useState } from "react";
import { CookingPot, CreditCard, KeyRound, Minus, Plus, ReceiptText } from "lucide-react";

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
  const total = items.reduce((sum, line) => sum + cartLinePrice(line) * line.quantity, 0);
  const { account, appliedDiscount, notice, busy, quoteBusy } = checkout;
  const isMember = account?.signedIn;
  const lastOrder = checkout.lastOrderId;
  const savedCode = checkout.discountCode;

  return (
    <>
      <DialogTitle data-cart-title tabIndex={-1} className="dialog-heading">سبد سفارش</DialogTitle>
      <DialogDescription className="dialog-description">غذاها و نوشیدنی‌هایی که انتخاب کردی.</DialogDescription>
      {items.length === 0 ? (
        <div className="cart-empty">
          <CookingPot size={32} strokeWidth={1.4} aria-hidden="true" />
          <p>سبد سفارش هنوز خالیه.</p>
        </div>
      ) : (
        <>
          <ul className="cart-lines">
            {items.map((item) => {
              const dish = getDish(item.dishId);
              const toppings = getToppings(item.toppingIds);
              const key = cartLineKey(item);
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
                  <div className="cart-quantity" role="group" aria-label={"تعداد " + dish.name}>
                    <Button
                      className="cart-step"
                      variant="outline"
                      size="icon"
                      type="button"
                      aria-label={"افزایش تعداد " + dish.name}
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
                      aria-label={item.quantity === 1 ? "حذف " + dish.name : "کاهش تعداد " + dish.name}
                      onClick={() => onQuantityChange(key, -1)}
                    >
                      <Minus size={17} aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="cart-total" aria-live="polite" aria-atomic="true">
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
                {!savedCode && <p className="text-sm">با اعمال کد، تخفیف فقط برای همین ترکیب سبد ثبت می‌شه و کد منقضی می‌شه.</p>}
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
                  <dl className="cart-discount-totals" aria-live="polite">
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
          <Button className="cart-checkout" type="button" disabled={busy || quoteBusy || Boolean(isMember && savedCode && !appliedDiscount)} onClick={checkout.finish}>
            <CreditCard size={19} aria-hidden="true" />
            {busy ? "داریم سفارشت رو ثبت می‌کنیم…" : isMember ? "نهایی کردن و پرداخت" : "ثبت و پرداخت سفارش مهمان"}
          </Button>
        </>
      )}
      {lastOrder && <Button className="last-order" type="button" variant="outline" onClick={() => onOrder(lastOrder)}>
        <ReceiptText size={17} aria-hidden="true" /> رسید آخرین سفارش
      </Button>}
      <div role="status" className={notice ? "checkout-notice" : "sr-only"}>{notice?.text}</div>
    </>
  );
}
