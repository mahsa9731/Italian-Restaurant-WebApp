import { CakeSlice, ChefHat, Compass, CookingPot, CupSoda, Leaf, Pizza, Salad, Sandwich, Soup, Wheat } from "lucide-react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";

import { categories, type CategoryId } from "@/lib/menu";

const categoryIcons = {
  pasta: CookingPot, pizza: Pizza, antipasti: Salad, risotto: Wheat,
  mains: ChefHat, soups: Soup, sides: Leaf, bread: Sandwich, dessert: CakeSlice, drinks: CupSoda,
};

export function ItalyExplorer({
  activeCategory,
  onSelect,
}: {
  activeCategory: CategoryId;
  onSelect: (category: CategoryId) => void;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <section id="italy" className="italy-explorer" aria-labelledby="italy-title" tabIndex={-1}>
      <h2 id="italy-title"><Compass size={23} aria-hidden="true" /> ایتالیا رو بگرد</h2>
      <nav className="italy-categories" aria-label="دسته‌های غذای ایتالیایی">
        <LayoutGroup id="menu-categories">
        {categories.map(({ id, label }) => {
          const Icon = categoryIcons[id];
          return (
            <button
              key={id}
              id={"category-" + id}
              type="button"
              className="italy-category"
              aria-pressed={id === activeCategory}
              aria-controls="menu-results"
              onClick={() => onSelect(id)}
            >
              {id === activeCategory && (
                <motion.span className="italy-category-active" aria-hidden="true"
                  layoutId={reduceMotion ? undefined : "selection"}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              )}
              <span className="italy-category-label"><Icon size={18} aria-hidden="true" />{label}</span>
            </button>
          );
        })}
        </LayoutGroup>
      </nav>
    </section>
  );
}
