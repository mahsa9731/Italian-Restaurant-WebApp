import { useState } from "react";
import { Search } from "lucide-react";

import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatNumber, getCategory, getDish, type Dish } from "@/lib/menu";
import { Price } from "./price";

function searchKey(value: string) {
  return value.toLowerCase().normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\s\u200c\u200d]+/g, " ")
    .trim();
}

export function MenuSearch({
  menu,
  onSelect,
}: {
  menu: readonly { dishId: Dish["id"]; price: number }[];
  onSelect: (dishId: Dish["id"]) => void;
}) {
  const [query, setQuery] = useState("");
  const tokens = searchKey(query).split(" ").filter(Boolean);
  const results = menu.filter(({ dishId }) => {
    const dish = getDish(dishId);
    const text = searchKey(dish.name + " " + dish.description);
    return tokens.every((token) => text.includes(token));
  });

  return (
    <>
      <DialogTitle className="dialog-heading">جست‌وجوی منو</DialogTitle>
      <DialogDescription className="dialog-description">نام غذا، نوشیدنی یا مواد اصلی رو جست‌وجو کن.</DialogDescription>
      <label className="menu-search-field">
        <Search size={19} aria-hidden="true" />
        <input
          type="search"
          data-dialog-initial-focus
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="مثلاً مارگاریتا، اسپرسو یا کاکائو"
          aria-label="عبارت جست‌وجو"
        />
      </label>
      <p className={results.length ? "sr-only" : "menu-search-empty"} role="status" aria-atomic="true">
        {results.length ? formatNumber(results.length) + " نتیجه در منو" : "موردی با این عبارت پیدا نشد."}
      </p>
      {results.length > 0 && (
        <ul role="list" className="menu-search-results" aria-label="نتیجه‌های جست‌وجو">
          {results.map(({ dishId, price }) => (
            <li key={dishId}>
              <button type="button" onClick={() => onSelect(dishId)}>
                <span className="search-result-name">
                  <strong>{getDish(dishId).name}</strong>
                  <small>{getCategory(getDish(dishId).category).label}</small>
                </span>
                <Price value={price} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
