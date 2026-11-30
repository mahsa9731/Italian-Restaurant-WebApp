import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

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
  mint: [62, 26, 37, 13],
  lemon: [39, 32, 36, -16],
  "dark-chocolate": [55, 42, 39, -13],
  pistachio: [41, 53, 37, 12],
  cream: [50, 34, 42, 4],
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
  const reduce = useReducedMotion();
  return (
    <div
      className={cn("dish-photo", wide && "dish-photo-wide", className)}
      data-dish={dish.id}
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
          <AnimatePresence>
          {dish.toppingIds.filter((id) => selectedIds.includes(id)).map((id) => {
            const [x, y, size, rotation] = toppingPositions[id];
            const drift = (x - 50) * .75;
            return (
              <motion.span
                key={id}
                className="topping-layer"
                data-topping={id}
                data-active="true"
                style={{ left: x + "%", top: y + "%", width: size + "%" }}
                initial={reduce ? false : { opacity: 0, x: drift, y: -47, scale: .42, rotate: rotation - 36 }}
                animate={reduce
                  ? { opacity: 1, x: 0, y: 0, scale: 1, rotate: rotation }
                  : { opacity: [0, 1, 1, 1], x: [drift, 0, 0, 0], y: [-47, 4, -5, 0],
                    scale: [.42, 1.12, .98, 1], rotate: [rotation - 36, rotation + 8, rotation - 2, rotation] }}
                transition={reduce ? { duration: 0 } : { duration: .56, times: [0, .57, .79, 1], ease: "easeOut" }}
                exit={reduce ? { opacity: 0, transition: { duration: 0 } }
                  : { opacity: 0, y: -12, scale: .76, transition: { duration: .18 } }}
              >
                <Image src={"/images/toppings/" + id + ".webp"} fill alt="" sizes="90px" loading={featured ? "eager" : "lazy"} />
                {!reduce && (
                  <motion.span className="topping-landing" initial={{ opacity: 0, scale: .6 }}
                    animate={{ opacity: [0, .75, 0], scale: [.6, 1, 1.6] }}
                    transition={{ duration: .42, delay: .28, ease: "easeOut" }} />
                )}
              </motion.span>
            );
          })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
