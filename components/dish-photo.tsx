import type { CSSProperties } from "react";
import Image from "next/image";

import type { Dish, ToppingId } from "@/lib/menu";
import { cn } from "@/lib/utils";

const toppingPositions = {
  parmesan: [46, 32, 29, -14],
  mushroom: [67, 43, 31, 9],
  "basil-tomato": [34, 65, 30, -12],
  olives: [29, 45, 28, 14],
  mozzarella: [57, 63, 31, -12],
  zucchini: [60, 23, 26, 15],
  "sun-dried-tomato": [49, 78, 25, -10],
  "pine-nuts": [47, 50, 24, 10],
} satisfies Record<ToppingId, [number, number, number, number]>;

export function DishPhoto({
  dish,
  selectedIds,
  className,
  featured = false,
  decorative = false,
}: {
  dish: Dish;
  selectedIds: readonly ToppingId[];
  className?: string;
  featured?: boolean;
  decorative?: boolean;
}) {
  const wide = dish.id === "alfredo";
  return (
    <div
      className={cn("dish-photo", wide && "dish-photo-wide", className)}
      aria-hidden={decorative || undefined}
    >
      <div className="plate-stage">
        <Image
          className="plate-base"
          src={wide ? "/images/alfredo-hero.webp" : dish.image}
          alt={decorative ? "" : "تصویر " + dish.name}
          fill
          preload={featured}
          sizes="(max-width: 560px) 74vw, (max-width: 1100px) 50vw, 520px"
        />
        <div className="plate-surface" aria-hidden="true">
          {dish.toppingIds.map((id) => {
            const [x, y, size, rotation] = toppingPositions[id];
            return (
              <span
                key={id}
                className="topping-layer"
                data-topping={id}
                data-active={selectedIds.includes(id)}
                style={{
                  left: x + "%",
                  top: y + "%",
                  width: size + "%",
                  "--garnish-angle": rotation + "deg",
                  "--garnish-drift": ((x - 50) / 8).toFixed(2) + "rem",
                  "--garnish-height": (2.45 + (100 - y) / 82).toFixed(2) + "rem",
                } as CSSProperties}
              >
                <Image src={"/images/toppings/" + id + ".webp"} fill alt="" sizes="90px" loading={featured ? "eager" : "lazy"} />
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
