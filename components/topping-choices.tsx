import { useId, type Ref } from "react";
import Image from "next/image";
import { Check, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { getToppings, type ToppingId } from "@/lib/menu";
import { Price } from "./price";

export function ToppingChoices({
  dishName,
  toppingIds,
  selectedIds,
  onToggle,
  gridRef,
}: {
  dishName: string;
  toppingIds: readonly ToppingId[];
  selectedIds: readonly ToppingId[];
  onToggle: (id: ToppingId) => void;
  gridRef?: Ref<HTMLDivElement>;
}) {
  const reduce = useReducedMotion();
  const prefix = useId();
  return (
    <div className="toppings-grid" role="group" aria-label={"افزودنی‌های " + dishName} ref={gridRef} data-option-count={toppingIds.length}>
      {getToppings(toppingIds).map((topping) => {
        const selected = selectedIds.includes(topping.id);
        const id = prefix + topping.id;
        return (
          <motion.button
            key={topping.id}
            type="button"
            className="topping-card"
            aria-pressed={selected}
            aria-labelledby={id + "-name " + id + "-price"}
            aria-describedby={id + "-description"}
            whileTap={reduce ? undefined : { scale: .94 }}
            transition={{ type: "spring", stiffness: 460, damping: 25 }}
            onClick={() => onToggle(topping.id)}
          >
            {selected && !reduce && (
              <motion.span
                aria-hidden="true"
                className="topping-selection-pulse"
                initial={{ opacity: .72, scale: .96 }}
                animate={{ opacity: 0, scale: 1.065 }}
                transition={{ duration: .45, ease: "easeOut" }}
              />
            )}
            <strong id={id + "-name"}>{topping.name}</strong>
            <motion.span className="topping-photo"
              animate={selected && !reduce
                ? { y: [0, -9, -3], scale: [1, 1.12, 1.07], rotate: [0, -7, 0] }
                : { y: 0, scale: 1, rotate: 0 }}
              transition={{ duration: reduce ? 0 : .38, times: [0, .52, 1], ease: "easeOut" }}>
              <Image src={topping.image} alt="" fill sizes="(max-width: 600px) 125px, 185px" />
            </motion.span>
            <span className="topping-description" id={id + "-description"}>{topping.description}</span>
            <span className="topping-action" id={id + "-price"}>
              <Price value={topping.price} />
              <span className="topping-toggle" aria-hidden="true">
                <AnimatePresence initial={false}>
                  <motion.span
                    key={selected ? "check" : "plus"}
                    initial={reduce ? false : { opacity: 0, scale: .5, rotate: -36 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: reduce ? 1 : .65 }}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 475, damping: 20 }}
                  >
                    {selected ? <Check size={15} /> : <Plus size={15} />}
                  </motion.span>
                </AnimatePresence>
              </span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
