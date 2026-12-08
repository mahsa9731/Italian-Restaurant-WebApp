import { useRef, useState, type CSSProperties } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, Store, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getCategory, type CategoryId } from "@/lib/menu";
import styles from "./pickup-ready-dialog.module.css";

const art = "/images/pickup/";
const pizzaIngredients = [
  { src: art + "basil.webp", x: "-2.25rem", y: "-1.9rem", delay: ".28s", turn: "-54deg" },
  { src: "/images/scatter/pizza-1.webp", x: "2.3rem", y: "-1.4rem", delay: ".4s", turn: "72deg" },
  { src: "/images/scatter/pizza-4.webp", x: "-2.65rem", y: "1.1rem", delay: ".51s", turn: "-38deg" },
  { src: art + "basil.webp", x: "1.6rem", y: "1.65rem", delay: ".62s", turn: "35deg" },
  { src: "/images/scatter/pizza-1.webp", x: ".1rem", y: "-.2rem", delay: ".73s", turn: "45deg" },
] as const;

const servings = {
  pasta: { vessel: "plate", garnish: [art + "basil.webp"], finish: "cheese" },
  risotto: { vessel: "plate", garnish: ["/images/scatter/antipasti-3.webp"], finish: "steam" },
  mains: { vessel: "plate", garnish: ["/images/scatter/drinks-2.webp", "/images/scatter/antipasti-3.webp"], finish: "steam" },
  antipasti: { vessel: "plate", garnish: ["/images/scatter/antipasti-1.webp", art + "basil.webp"], finish: null },
  soups: { vessel: "bowl", garnish: [art + "basil.webp"], finish: "steam" },
  sides: { vessel: "plate", garnish: ["/images/scatter/pizza-1.webp", "/images/scatter/antipasti-2.webp", art + "basil.webp"], finish: null },
  bread: { vessel: "plate", garnish: [], finish: "crumbs" },
  dessert: { vessel: "plate", garnish: ["/images/scatter/dessert-4.webp"], finish: "cocoa" },
  drinks: { vessel: "glass", garnish: ["/images/scatter/drinks-3.webp"], finish: "bubbles" },
} satisfies Record<Exclude<CategoryId, "pizza">, {
  vessel: "plate" | "bowl" | "glass";
  garnish: string[];
  finish: string | null;
}>;

const garnishPositions = pizzaIngredients.slice(0, 3);

function PlatingAnimation({ category }: { category: CategoryId }) {
  const serving = category === "pizza" ? null : servings[category];
  const ingredients = serving ? serving.garnish.map((src, index) => ({ ...garnishPositions[index], src }))
    : pizzaIngredients;
  return (
    <div className={styles.scene} data-scene={category} data-vessel={serving?.vessel ?? "plate"} aria-hidden="true">
      {(!serving || serving.vessel === "plate") && <img className={styles.plate} src={art + "plate.webp"} alt="" />}
      {serving ? <img className={styles.serving} src={art + "scenes/" + category + ".webp"} alt="" /> : <div className={styles.pizza}>
        <img className={styles.base} src={art + "pizza-base.webp"} alt="" />
        <img className={styles.finished} src={art + "pizza-finished.webp"} alt="" />
      </div>}
      {ingredients.map(({ src, x, y, delay, turn }, index) => (
        <img key={index} className={styles.ingredient} src={src} alt=""
          style={{ "--x": x, "--y": y, "--delay": delay, "--turn": turn } as CSSProperties} />
      ))}
      {serving?.finish && <div className={styles.finish} data-finish={serving.finish}>
        <i /><i /><i /><i /><i />
      </div>}
      <span className={styles.check}><Check strokeWidth={2.6} /></span>
    </div>
  );
}

function PickupScenes({ categories }: { categories: readonly CategoryId[] }) {
  const [selected, setSelected] = useState<CategoryId>(categories[0] ?? "pizza");

  return (
    <>
      <PlatingAnimation key={selected} category={selected} />
      {categories.length > 1 && <div className={styles.sceneOptions} role="group" aria-label="انیمیشن دسته‌های سفارش">
        {categories.map((category) => <button
          key={category}
          type="button"
          aria-pressed={selected === category}
          onClick={() => setSelected(category)}
        >{getCategory(category).label}</button>)}
      </div>}
    </>
  );
}

export function PickupReadyDialog({ pickup, onDismiss }: {
  pickup: { id: string; categories: readonly CategoryId[] } | null;
  onDismiss: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  return (
    <Dialog.Root open={pickup !== null} onOpenChange={(open) => { if (!open) onDismiss(); }}>
      {pickup && <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content
          dir="rtl"
          className={styles.content}
          data-many-scenes={pickup.categories.length > 4 || undefined}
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
          <PickupScenes key={pickup.id} categories={pickup.categories} />
          <p className={styles.code}>
            <Store size={17} aria-hidden="true" />
            شمارهٔ سفارش
            <bdi dir="ltr">#{pickup.id.slice(0, 8).toUpperCase()}</bdi>
          </p>
          <Dialog.Close asChild>
            <Button className={styles.confirm} type="button">متوجه شدم</Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>}
    </Dialog.Root>
  );
}
