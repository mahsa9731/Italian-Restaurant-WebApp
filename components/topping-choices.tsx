import type { Ref } from "react";
import Image from "next/image";
import { Check, Plus } from "lucide-react";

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
  return (
    <div className="toppings-grid" ref={gridRef}>
      {getToppings(toppingIds).map((topping) => {
        const selected = selectedIds.includes(topping.id);
        return (
          <button
            key={topping.id}
            type="button"
            className="topping-card"
            aria-pressed={selected}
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
                {selected ? <Check className="topping-check" size={15} /> : <Plus size={15} />}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
