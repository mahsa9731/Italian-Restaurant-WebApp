import { useRef } from "react";
import { Check, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatNumber, getToppings, type Dish, type ToppingId } from "@/lib/menu";
import { DishPhoto } from "./dish-photo";
import { Price } from "./price";
import { ToppingChoices } from "./topping-choices";

export function DishCustomizer({
  dish,
  basePrice,
  selectedIds,
  onToggle,
  onClear,
  onApply,
}: {
  dish: Dish;
  basePrice: number;
  selectedIds: readonly ToppingId[];
  onToggle: (id: ToppingId) => void;
  onClear: () => void;
  onApply: () => void;
}) {
  const choices = useRef<HTMLDivElement>(null);
  const toppingCost = getToppings(selectedIds).reduce((total, topping) => total + topping.price, 0);

  function clearChoices() {
    onClear();
    choices.current?.querySelector("button")?.focus();
  }

  return (
    <>
      <DialogTitle className="dialog-heading">شخصی‌سازی {dish.name}</DialogTitle>
      <DialogDescription className="dialog-description">افزودنی‌ها رو انتخاب کن. با هر تغییر، جمع سفارش به‌روز می‌شه.</DialogDescription>

      <div className="customize-workspace">
        <figure className="customize-preview">
          <DishPhoto dish={dish} selectedIds={selectedIds} />
          <figcaption className="customize-preview-caption">
            <span><bdi>{formatNumber(selectedIds.length)}</bdi> افزودنی انتخاب شده</span>
            <button className="customize-clear" type="button" disabled={!selectedIds.length} aria-label="پاک کردن همهٔ افزودنی‌ها" onClick={clearChoices}>
              <RotateCcw size={14} aria-hidden="true" />
              پاک کردن
            </button>
          </figcaption>
        </figure>
        <ToppingChoices dishName={dish.name} toppingIds={dish.toppingIds} selectedIds={selectedIds} onToggle={onToggle} gridRef={choices} />
      </div>

      <div className="customize-actions">
        <div className="customize-prices">
          <dl className="customize-breakdown">
            <div>
              <dt>قیمت پایه</dt>
              <dd><Price value={basePrice} /></dd>
            </div>
            <div>
              <dt>افزودنی‌ها</dt>
              <dd><Price value={toppingCost} /></dd>
            </div>
          </dl>
          <div className="order-total customize-total" role="status" aria-atomic="true">
            <span className="order-label">جمع سفارش</span>
            <Price value={basePrice + toppingCost} />
          </div>
        </div>
        <Button type="button" size="lg" className="order-button" onClick={onApply}>
          <Check size={17} aria-hidden="true" />
          اعمال تغییرات
        </Button>
      </div>
    </>
  );
}
