import { useRef, type CSSProperties } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, Store, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import styles from "./pickup-ready-dialog.module.css";

const art = "/images/pickup/";
const ingredients = [
  { src: art + "basil.webp", x: "-2.25rem", y: "-1.9rem", delay: ".28s", turn: "-54deg" },
  { src: "/images/scatter/pizza-1.webp", x: "2.3rem", y: "-1.4rem", delay: ".4s", turn: "72deg" },
  { src: "/images/scatter/pizza-4.webp", x: "-2.65rem", y: "1.1rem", delay: ".51s", turn: "-38deg" },
  { src: art + "basil.webp", x: "1.6rem", y: "1.65rem", delay: ".62s", turn: "35deg" },
  { src: "/images/scatter/pizza-1.webp", x: ".1rem", y: "-.2rem", delay: ".73s", turn: "45deg" },
] as const;

function PlatingAnimation() {
  return (
    <div className={styles.scene} aria-hidden="true">
      <img className={styles.plate} src={art + "plate.webp"} alt="" />
      <div className={styles.pizza}>
        <img className={styles.base} src={art + "pizza-base.webp"} alt="" />
        <img className={styles.finished} src={art + "pizza-finished.webp"} alt="" />
      </div>
      {ingredients.map(({ src, x, y, delay, turn }, index) => (
        <img key={index} className={styles.ingredient} src={src} alt=""
          style={{ "--x": x, "--y": y, "--delay": delay, "--turn": turn } as CSSProperties} />
      ))}
      <span className={styles.check}><Check strokeWidth={2.6} /></span>
    </div>
  );
}

export function PickupReadyDialog({ orderId, onDismiss }: {
  orderId: string | null;
  onDismiss: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  return (
    <Dialog.Root open={orderId !== null} onOpenChange={(open) => { if (!open) onDismiss(); }}>
      {orderId && <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content
          dir="rtl"
          className={styles.content}
          onOpenAutoFocus={(event) => {
            previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            event.preventDefault();
            heading.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const previous = previousFocus.current;
            (previous && previous !== document.body && previous.isConnected ? previous : document.getElementById("menu"))
              ?.focus({ preventScroll: true });
          }}
        >
          <Dialog.Close asChild>
            <Button className={styles.close} variant="ghost" size="icon" aria-label="بستن پیام آماده شدن سفارش">
              <X size={19} aria-hidden="true" />
            </Button>
          </Dialog.Close>
          <Dialog.Title ref={heading} tabIndex={-1} className={styles.title}>سفارش شما آماده شد</Dialog.Title>
          <Dialog.Description className={styles.description}>
            زمان تخمینی آماده‌سازی تموم شد. برای تحویل، شمارهٔ سفارش رو به پیشخوان نشون بده.
          </Dialog.Description>
          <PlatingAnimation key={orderId} />
          <p className={styles.code}>
            <Store size={17} aria-hidden="true" />
            شمارهٔ سفارش
            <bdi dir="ltr">#{orderId.slice(0, 8).toUpperCase()}</bdi>
          </p>
          <Dialog.Close asChild>
            <Button className={styles.confirm} type="button">متوجه شدم</Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>}
    </Dialog.Root>
  );
}
