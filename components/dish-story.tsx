import { BookOpen, ExternalLink, Leaf } from "lucide-react";

import type { Dish } from "@/lib/menu";

export function DishStory({ dish }: { dish: Dish }) {
  return (
    <div className="dish-story">
      <section>
        <h3><Leaf size={14} aria-hidden="true" /> مناسب چه سلیقه‌ای؟</h3>
        <p>{dish.suitable}</p>
      </section>
      <section>
        <h3><BookOpen size={14} aria-hidden="true" /> داستان کوتاه</h3>
        <p>
          {dish.history}{" "}
          <a className="story-source" href={dish.historySource} target="_blank" rel="noreferrer" aria-label={"منبع داستان " + dish.name + "، در زبانهٔ جدید"}>
            <ExternalLink size={12} aria-hidden="true" /> منبع
          </a>
        </p>
      </section>
    </div>
  );
}
