import { useRef } from "react";
import { ArrowDownWideNarrow, FilterX } from "lucide-react";

import { formatNumber, menuSorts, type DishPreference, type MenuSort } from "@/lib/menu";

type PreferenceOption = { id: DishPreference; label: string };

export function MenuControls({
  preferences,
  preference,
  sort,
  count,
  countLabel,
  categoryTitle,
  onPreference,
  onSort,
  onReset,
}: {
  preferences: readonly PreferenceOption[];
  preference: DishPreference | "all";
  sort: MenuSort;
  count: number;
  categoryTitle: string;
  countLabel: "غذا" | "نوشیدنی" | "پیتزا" | "نان";
  onPreference: (value: DishPreference | "all") => void;
  onSort: (value: MenuSort) => void;
  onReset: () => void;
}) {
  const showAll = useRef<HTMLButtonElement>(null);
  return (
    <div className="menu-controls">
      <div className="preference-filters" role="group" aria-label="فیلتر سلیقه">
        <button ref={showAll} type="button" aria-pressed={preference === "all"} onClick={() => onPreference("all")}>همه</button>
        {preferences.map(({ id, label }) => (
          <button
            type="button"
            key={id}
            aria-pressed={preference === id}
            onClick={() => onPreference(preference === id ? "all" : id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="menu-control-actions">
        <label className="menu-sort">
          <ArrowDownWideNarrow size={17} aria-hidden="true" />
          <select
            aria-label="مرتب‌سازی غذاها"
            value={sort}
            onChange={(event) => onSort(event.target.value as MenuSort)}
          >
            {menuSorts.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
          </select>
        </label>
        <span className="menu-result-count" role="status" aria-atomic="true">
          <span className="sr-only">{categoryTitle}، </span>{formatNumber(count)} {countLabel}
        </span>
        {(preference !== "all" || sort !== "menu") &&
          <button
            className="menu-reset"
            type="button"
            onClick={() => { onReset(); showAll.current?.focus({ preventScroll: true }); }}
          >
            <FilterX size={15} aria-hidden="true" /> بازنشانی
          </button>}
      </div>
    </div>
  );
}
