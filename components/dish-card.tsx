"use client";

import { useRef, useState } from "react";
import { DishPhoto } from "@/components/dish-photo";
import { BookOpen, ChevronDown, Clock3, Minus, ShoppingBag, SlidersHorizontal, Trash2 } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import type { RefObject } from "react";

import { Button } from "@/components/ui/button";
import { formatNumber, getCategory, getToppings, type Dish, type ToppingId } from "@/lib/menu";
import { DishStory } from "./dish-story";
import { Price } from "./price";
import { ToppingChoices } from "./topping-choices";

type DishCardProps = {
  dish: Dish;
  basePrice: number;
  featured: boolean;
  selectedIds: ToppingId[];
  scrollArea: RefObject<HTMLDivElement | null>;
  onToggle: (id: ToppingId) => void;
  onClear: () => void;
  onCustomize: (opener: HTMLElement) => void;
  onStory: (opener: HTMLElement) => void;
  onPreview: () => void;
  onAdd: (dishId: Dish["id"], toppings: ToppingId[]) => void;
};

export function DishCard({ dish, basePrice, featured, selectedIds, scrollArea, onToggle, onClear, onCustomize, onStory, onPreview, onAdd }: DishCardProps) {
  const [showSummary, setShowSummary] = useState(false);
  const customizable = dish.toppingIds.length > 0;
  const toppingButtons = useRef<HTMLDivElement>(null);
  const summaryToggle = useRef<HTMLButtonElement>(null);
  const heroPhoto = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ container: scrollArea, target: hero, offset: ["start end", "end start"] });
  const photoOffset = useSpring(useTransform(scrollYProgress, [0, .5, 1], [13, 0, -13]),
    { stiffness: 145, damping: 25 });
  const selected = getToppings(selectedIds);
  const toppingTotal = selected.reduce((sum, topping) => sum + topping.price, 0);
  const hasToppings = selected.length > 0;
  const titleId = dish.id + "-title";
  const summaryId = dish.id + "-summary";
  const timeNoteId = dish.id + "-time-note";

  function toggleFromCard(id: ToppingId) {
    onToggle(id);
    const image = heroPhoto.current?.getBoundingClientRect();
    const menu = heroPhoto.current?.closest(".menu-scroll")?.getBoundingClientRect();
    if (!image || !menu) return;
    const imageCenter = (image.top + image.bottom) / 2;
    if (imageCenter >= menu.top + 24 && imageCenter <= menu.bottom - 24) return;
    onPreview();
  }

  function closeSummary() {
    setShowSummary(false);
    toppingButtons.current?.querySelector("button")?.focus();
  }

  function clearSelection() {
    onClear();
    closeSummary();
  }

  function removeFromSummary(id: ToppingId) {
    toggleFromCard(id);
    if (selected.length === 1) closeSummary();
    else summaryToggle.current?.focus({ preventScroll: true });
  }

  return (
    <article className="dish-panel" data-customizable={customizable} id={"dish-" + dish.id} aria-labelledby={titleId} tabIndex={-1}>
      <div className="dish-hero" ref={hero}>
        <div className="dish-info">
          <p className="dish-kicker">{getCategory(dish.category).label}</p>
          <h2 id={titleId}>{dish.name}</h2>
          <p className="dish-description">{dish.description}</p>
          <div className="base-price">
            <Price value={basePrice} />
            <span>{customizable ? "قیمت پایه" : "قیمت"}</span>
          </div>
        </div>
        <div className="hero-photo" ref={heroPhoto}>
          <motion.div style={{ y: reduce ? 0 : photoOffset }}>
            <DishPhoto dish={dish} selectedIds={selectedIds} featured={featured} />
          </motion.div>
        </div>
      </div>

      <div className="dish-rail" role="group" aria-label={"مشخصات " + dish.name}>
        <dl>
          <div>
            <dt>زمان آماده‌سازی</dt>
            <dd aria-describedby={timeNoteId}><bdi>{formatNumber(dish.minutes)}</bdi><span>دقیقه</span></dd>
          </div>
          <div>
            <dt>انرژی تقریبی</dt>
            <dd><bdi>{formatNumber(dish.calories)}</bdi><span>کیلوکالری</span></dd>
          </div>
          {dish.category === "pasta" && (
            <div>
              <dt>نوع پاستا</dt>
              <dd className="rail-shape">{dish.shape}</dd>
            </div>
          )}
        </dl>
        <p id={timeNoteId} className="rail-time-note">
          <Clock3 size={14} aria-hidden="true" />
          <span>زمان تقریبیه و با شلوغی رستوران و تعداد سفارش‌ها تغییر می‌کنه.</span>
        </p>
        <span className="rail-taste">{dish.taste}</span>
        <div className="rail-profile"><DishStory dish={dish} /></div>
        <div className="rail-actions">
          <Button
            type="button"
            variant="outline"
            className="rail-story-trigger"
            aria-haspopup="dialog"
            aria-label={"داستان با جولیا، " + dish.name}
            onClick={(event) => onStory(event.currentTarget)}
          >
            <BookOpen size={14} aria-hidden="true" />
            داستان با جولیا
          </Button>
          {customizable && (
            <Button
              type="button"
              variant="outline"
              className="rail-customize"
              aria-haspopup="dialog"
              aria-label={"شخصی‌سازی " + dish.name}
              onClick={(event) => onCustomize(event.currentTarget)}
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              شخصی‌سازی
            </Button>
          )}
        </div>
      </div>

      {customizable && (
        <div className="toppings-section">
          <div className="toppings-heading">
            <h3>افزودنی‌های دلخواه <span className="sr-only">برای {dish.name}</span></h3>
            <span>اختیاری</span>
          </div>
          <ToppingChoices
            dishName={dish.name}
            toppingIds={dish.toppingIds}
            selectedIds={selectedIds}
            onToggle={toggleFromCard}
            gridRef={toppingButtons}
          />
        </div>
      )}

      <div className="dish-order">
        <div className="order-details">
          <span className="order-label">{customizable ? "جمع با افزودنی‌ها" : "قیمت"}</span>
          <div className="order-total" role="status" aria-atomic="true">
            <span className="sr-only">جمع {dish.name}، </span><Price value={basePrice + toppingTotal} />
          </div>
        </div>
        <Button type="button" size="lg" className="order-button" aria-label={"افزودن به سبد، " + dish.name} onClick={() => onAdd(dish.id, selectedIds)}>
          <ShoppingBag size={17} aria-hidden="true" />
          افزودن به سبد
        </Button>
        {hasToppings && (
          <div className="order-selection">
            <div className="selection-heading">
              <button
                className="summary-toggle"
                ref={summaryToggle}
                type="button"
                aria-expanded={showSummary}
                aria-controls={summaryId}
                onClick={() => setShowSummary((current) => !current)}
              >
                <ChevronDown size={15} aria-hidden="true" />
                {formatNumber(selected.length)} افزودنی انتخاب شده
              </button>
              <button className="clear-toppings" type="button" aria-label={"پاک کردن افزودنی‌های " + dish.name} onClick={clearSelection}>
                <Trash2 size={14} aria-hidden="true" /> پاک کردن
              </button>
            </div>
            <ul role="list" className="selection-list" id={summaryId} hidden={!showSummary}>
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
