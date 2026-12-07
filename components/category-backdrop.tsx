import type { CSSProperties } from "react";

import type { getCategory } from "@/lib/menu";

const themes = {
  pasta: { seed: 283, scatter: "pasta" },
  pizza: { seed: 421, scatter: "pizza" },
  antipasti: { seed: 653, scatter: "antipasti" },
  risotto: { seed: 401, scatter: "pasta" },
  mains: { seed: 131, scatter: "pizza" },
  soups: { seed: 499, scatter: "antipasti" },
  sides: { seed: 691, scatter: "antipasti" },
  bread: { seed: 773, scatter: "antipasti" },
  dessert: { seed: 853, scatter: "dessert" },
  drinks: { seed: 967, scatter: "drinks" },
};

function scatterIngredients(seed: number) {
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  const pieces: { side: "start" | "end"; x: number; y: number; size: number; turn: number; opacity: number; asset: number }[] = [];
  for (const side of ["start", "end"] as const) {
    for (let index = 0; index < 13; index++) {
      const x = .02 + random() * 1.03;
      const y = 3 + random() * 94;
      if (pieces.some((piece) => piece.side === side && Math.abs(piece.x - x) < .28 && Math.abs(piece.y - y) < 5)) continue;
      pieces.push({
        side, x, y,
        size: 1.25 + random() * 2.5,
        turn: Math.round(-150 + random() * 300),
        opacity: .42 + random() * .41,
        asset: Math.floor(random() * 4) + 1,
      });
    }
  }
  return pieces;
}

export function CategoryBackdrop({ category }: { category: ReturnType<typeof getCategory> }) {
  const { seed, scatter } = themes[category.id];
  const pieces = scatterIngredients(seed);
  return (
    <div
      className="category-backdrop"
      aria-hidden="true"
      style={{ "--city-image": 'url("' + category.cityImage + '")' } as CSSProperties}
    >
      <div className="ingredient-scatter">
        {pieces.map((piece, index) => (
          <span
            key={index}
            className="scattered-piece"
            style={{
              insetInlineStart: piece.side === "start" ? 'calc(var(--edge-gutter) * ' + piece.x + ')' : undefined,
              insetInlineEnd: piece.side === "end" ? 'calc(var(--edge-gutter) * ' + piece.x + ')' : undefined,
              top: piece.y + "%",
              width: piece.size + "rem",
              rotate: piece.turn + "deg",
              opacity: piece.opacity,
              backgroundImage: 'url("/images/scatter/' + scatter + '-' + piece.asset + '.webp")',
            }}
          />
        ))}
      </div>
    </div>
  );
}
