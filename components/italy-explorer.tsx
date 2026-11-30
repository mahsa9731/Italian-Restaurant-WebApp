import { CakeSlice, Compass, CookingPot, CupSoda, Pizza, Salad } from "lucide-react";

import { categories, type CategoryId } from "@/lib/menu";

const categoryIcons = { pasta: CookingPot, pizza: Pizza, antipasti: Salad, dessert: CakeSlice, drinks: CupSoda };

export function ItalyExplorer({
  activeCategory,
  onSelect,
}: {
  activeCategory: CategoryId;
  onSelect: (category: CategoryId) => void;
}) {
  return (
    <section id="italy" className="italy-explorer" aria-labelledby="italy-title" tabIndex={-1}>
      <h2 id="italy-title"><Compass size={23} aria-hidden="true" /> ایتالیا رو بگرد</h2>
      <nav className="italy-categories" aria-label="دسته‌های غذای ایتالیایی">
        {categories.map(({ id, label }) => {
          const Icon = categoryIcons[id];
          return (
            <button
              key={id}
              id={"category-" + id}
              type="button"
              className="italy-category"
              aria-pressed={id === activeCategory}
              onClick={() => onSelect(id)}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </section>
  );
}
