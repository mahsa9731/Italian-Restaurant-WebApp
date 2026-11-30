"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Check, ChevronDown, Minus, Plus, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatNumber, getToppings, type Dish, type ToppingId } from "@/lib/menu";
import { cn } from "@/lib/utils";
import { Price } from "./price";

type PastaCardProps = {
  dish: Dish;
  basePrice: number;
  featured: boolean;
  selectedIds: ToppingId[];
  onToggle: (id: ToppingId) => void;
  onClear: () => void;
  onAdd: (dishId: Dish["id"], toppings: ToppingId[]) => void;
};

export function PastaCard({ dish, basePrice, featured, selectedIds, onToggle, onClear, onAdd }: PastaCardProps) {
  const [showSummary, setShowSummary] = useState(false);
  const toppingButtons = useRef<HTMLDivElement>(null);
  const availableToppings = getToppings(dish.toppingIds);
  const selected = availableToppings.filter(({ id }) => selectedIds.includes(id));
  const toppingTotal = selected.reduce((sum, topping) => sum + topping.price, 0);
  const hasToppings = selected.length > 0;
  const titleId = dish.id + "-title";
  const toppingsId = dish.id + "-toppings";
  const summaryId = dish.id + "-summary";

  function closeSummary() {
    setShowSummary(false);
    toppingButtons.current?.querySelector("button")?.focus();
  }

  function clearSelection() {
    onClear();
    closeSummary();
  }

  function removeFromSummary(id: ToppingId) {
    onToggle(id);
    if (selected.length === 1) closeSummary();
  }

  return (
    <article className="dish-panel" id={"dish-" + dish.id} aria-labelledby={titleId} tabIndex={-1}>
      <section className="dish-hero" aria-labelledby={titleId}>
        <div className="dish-info">
          <p className="dish-kicker">پاستا</p>
          <h2 id={titleId}>{dish.name}</h2>
          <p className="dish-description">{dish.description}</p>
          <div className="base-price">
            <Price value={basePrice} />
            <span>قیمت پایه</span>
          </div>
        </div>
        <div className={cn("hero-photo", dish.id === "alfredo" && "hero-photo-wide")}>
          <Image
            src={dish.id === "alfredo" ? "/images/alfredo-hero.webp" : dish.image}
            alt={"ظرف " + dish.name}
            fill
            preload={featured}
            sizes="(max-width: 600px) 74vw, (max-width: 1100px) 51vw, 520px"
          />
        </div>
      </section>

      <aside className="dish-rail" aria-label={"مشخصات " + dish.name}>
        <dl>
          <div>
            <dt>زمان آماده‌سازی</dt>
            <dd><bdi>{formatNumber(dish.minutes)}</bdi><span>دقیقه</span></dd>
          </div>
          <div>
            <dt>انرژی</dt>
            <dd><bdi>{formatNumber(dish.calories)}</bdi><span>کیلوکالری</span></dd>
          </div>
          <div>
            <dt>نوع پاستا</dt>
            <dd className="rail-shape">{dish.shape}</dd>
          </div>
        </dl>
        <a className="rail-link" href={"#" + toppingsId}>
          <span>شخصی‌سازی</span> <ChevronDown size={14} aria-hidden="true" />
        </a>
      </aside>

      <section className="toppings-section" aria-labelledby={toppingsId}>
        <div className="toppings-heading">
          <h3 id={toppingsId}>تاپینگ‌های دلخواه</h3>
          <span>اختیاری</span>
        </div>
        <div className="toppings-grid" ref={toppingButtons}>
          {availableToppings.map((topping) => {
            const isSelected = selectedIds.includes(topping.id);
            return (
              <button
                key={topping.id}
                type="button"
                className="topping-card"
                aria-pressed={isSelected}
                onClick={() => onToggle(topping.id)}
              >
                <strong>{topping.name}</strong>
                <span className="topping-photo">
                  <Image src={topping.image} alt="" fill sizes="(max-width: 600px) 125px, 185px" />
                </span>
                <span className="topping-description">{topping.description}</span>
                <span className="topping-action">
                  <Price value={topping.price} />
                  <span className="topping-toggle" aria-hidden="true">
                    {isSelected ? <Check size={15} /> : <Plus size={15} />}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="dish-order">
        <div className="order-details">
          <span className="order-label">جمع این پاستا</span>
          <div className="order-total" aria-live="polite"><Price value={basePrice + toppingTotal} /></div>
        </div>
        <Button type="button" size="lg" className="order-button" onClick={() => onAdd(dish.id, selectedIds)}>
          <ShoppingBag size={17} aria-hidden="true" />
          افزودن به سبد
        </Button>
        {hasToppings && (
          <div className="order-selection">
            <div className="selection-heading">
              <button
                className="summary-toggle"
                type="button"
                aria-expanded={showSummary}
                aria-controls={summaryId}
                onClick={() => setShowSummary((current) => !current)}
              >
                <ChevronDown size={15} aria-hidden="true" />
                {formatNumber(selected.length)} تاپینگ انتخاب شده
              </button>
              <button className="clear-toppings" type="button" onClick={clearSelection}>پاک کردن</button>
            </div>
            <ul className="selection-list" id={summaryId} hidden={!showSummary}>
              {selected.map((topping) => (
                <li key={topping.id}>
                  <span>{topping.name}</span>
                  <Price value={topping.price} />
                  <button type="button" onClick={() => removeFromSummary(topping.id)} aria-label={"حذف " + topping.name}>
                    <Minus size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}
