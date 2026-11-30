import type { Ref } from "react";
import Image from "next/image";
import { Check, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { getToppings, type ToppingId } from "@/lib/menu";
import { Price } from "./price";

export function ToppingChoices({
  toppingIds,
  selectedIds,
  onToggle,
  gridRef,
}: {
  toppingIds: readonly ToppingId[];
  selectedIds: readonly ToppingId[];
  onToggle: (id: ToppingId) => void;
  gridRef?: Ref<HTMLDivElement>;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="toppings-grid" ref={gridRef} data-option-count={toppingIds.length}>
      {getToppings(toppingIds).map((topping) => {
        const selected = selectedIds.includes(topping.id);
        return (
          <motion.button
            key={topping.id}
            type="button"
            className="topping-card"
            aria-pressed={selected}
            whileTap={reduce ? undefined : { scale: .96 }}
            transition={{ type: "spring", stiffness: 410, damping: 29 }}
            onClick={() => onToggle(topping.id)}
          >
            <strong>{topping.name}</strong>
            <motion.span className="topping-photo"
              animate={selected && !reduce ? { y: [0, -5, 0], scale: [1, 1.06, 1] } : { y: 0, scale: 1 }}
              transition={{ duration: reduce ? 0 : .35, ease: "easeOut" }}>
              <Image src={topping.image} alt="" fill sizes="(max-width: 600px) 125px, 185px" />
            </motion.span>
            <span className="topping-description">{topping.description}</span>
            <span className="topping-action">
              <Price value={topping.price} />
              <span className="topping-toggle" aria-hidden="true">
                <AnimatePresence initial={false}>
                  <motion.span
                    key={selected ? "check" : "plus"}
                    initial={reduce ? false : { opacity: 0, scale: .65, rotate: -25 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: reduce ? 1 : .65 }}
                    transition={{ duration: reduce ? 0 : .16 }}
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
