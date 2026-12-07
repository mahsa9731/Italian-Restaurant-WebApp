import { useRef, useState } from "react";
import { ClipboardCheck, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AccountOrders } from "./account-orders";

const orderIdPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function OrderTracking({ signedIn, lastOrderId, onOrder }: {
  signedIn: boolean;
  lastOrderId: string | null;
  onOrder: (id: string) => void;
}) {
  const [id, setId] = useState("");
  const [error, setError] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  return (
    <>
      <DialogTitle className="dialog-heading">پیگیری سفارش</DialogTitle>
      <DialogDescription className="dialog-description">
        وضعیت پرداخت و جزئیات رسید سفارشت رو اینجا ببین.
      </DialogDescription>
      {lastOrderId && (
        <Button className="last-order" type="button" onClick={() => onOrder(lastOrderId)}>
          <ClipboardCheck size={18} aria-hidden="true" /> باز کردن آخرین سفارش
        </Button>
      )}
      <form className="order-tracking-form" onSubmit={(event) => {
        event.preventDefault();
        const value = id.trim().toLowerCase();
        if (orderIdPattern.test(value)) onOrder(value);
        else {
          setError(true);
          field.current?.focus();
        }
      }}>
        <label htmlFor="tracking-id">شناسهٔ سفارش</label>
        <div className="cart-discount-actions">
          <input id="tracking-id" ref={field} dir="ltr" autoComplete="off" autoCapitalize="none" spellCheck={false}
            aria-invalid={error} aria-describedby={error ? "tracking-error" : undefined}
            maxLength={54} value={id} onChange={(event) => { setId(event.target.value); setError(false); }} />
          <Button type="submit" variant={lastOrderId ? "outline" : "default"} disabled={!id.trim()}>
            <Search size={17} aria-hidden="true" /> پیدا کردن
          </Button>
        </div>
        {error && <p className="account-error" id="tracking-error" role="alert">شناسهٔ کامل رو از روی رسید کپی کن.</p>}
        {!signedIn && <p className="tracking-hint">
          سفارش مهمان از همون مرورگری باز می‌شه که باهاش سفارش دادی.
        </p>}
      </form>
      {signedIn && <AccountOrders onOrder={onOrder} />}
    </>
  );
}
