import { useId, useRef } from "react";
import {
  Apple, ArrowDownWideNarrow, Carrot, Check, ChevronDown, Coffee, CupSoda, Feather, FilterX, Flame,
  GlassWater, LayoutGrid, Leaf, MilkOff, Snowflake, Thermometer,
} from "lucide-react";

import { formatNumber, menuSorts, type DishPreference, type MenuSort } from "@/lib/menu";

type PreferenceOption = { id: DishPreference; label: string; count: number };

const preferenceIcons = {
  spicy: Flame,
  herbal: Leaf,
  "grilled-vegetables": Carrot,
  "lower-energy": Feather,
  "no-cheese": MilkOff,
  coffee: Coffee,
  fruit: Apple,
  hot: Thermometer,
  cold: Snowflake,
  sparkling: GlassWater,
  "caffeine-free": CupSoda,
} satisfies Record<DishPreference, typeof Check>;

export function MenuControls({
  preferences,
  selectedPreferences,
  sort,
  count,
  totalCount,
  countLabel,
  categoryLabel,
  onTogglePreference,
  onShowAll,
  onSort,
  onReset,
}: {
  preferences: readonly PreferenceOption[];
  selectedPreferences: readonly DishPreference[];
  sort: MenuSort;
  count: number;
  totalCount: number;
  categoryLabel: string;
  countLabel: "غذا" | "نوشیدنی" | "پیتزا" | "نان";
  onTogglePreference: (value: DishPreference) => void;
  onShowAll: () => void;
  onSort: (value: MenuSort) => void;
  onReset: () => void;
}) {
  const countId = useId();
  const showAll = useRef<HTMLButtonElement>(null);
  const sortControl = useRef<HTMLSelectElement>(null);
  const hasSelection = selectedPreferences.length > 0;
  return (
    <div className="menu-controls">
      {preferences.length > 0 && <div className="preference-filters" role="group" aria-label="فیلتر سلیقه">
        <button ref={showAll} type="button" aria-pressed={!hasSelection} aria-controls="menu-results" onClick={onShowAll}>
          <LayoutGrid size={15} aria-hidden="true" />
          همه
        </button>
        {preferences.map(({ id, label, count: optionCount }) => {
          const selected = selectedPreferences.includes(id);
          const Icon = selected ? Check : preferenceIcons[id];
          return (
            <button type="button" key={id} aria-label={label} aria-pressed={selected} aria-controls="menu-results"
              aria-describedby={countId + "-" + id} disabled={!selected && optionCount === 0}
              onClick={() => onTogglePreference(id)}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
              <span className="filter-count" aria-hidden="true">{formatNumber(optionCount)}</span>
              <span className="sr-only" id={countId + "-" + id}>{formatNumber(optionCount)} نتیجه</span>
            </button>
          );
        })}
      </div>}
      <div className="menu-control-actions">
        <span className="menu-result-count" role="status" aria-atomic="true">
          <span className="sr-only">{categoryLabel}، </span>
          <strong>{formatNumber(count)} {countLabel}</strong>
          {hasSelection && <span> از {formatNumber(totalCount)}</span>}
        </span>
        <label className="menu-sort">
          <ArrowDownWideNarrow className="menu-sort-icon" size={16} aria-hidden="true" />
          <select ref={sortControl} aria-label="مرتب‌سازی غذاها" aria-controls="menu-results" value={sort}
            onChange={(event) => onSort(event.target.value as MenuSort)}
          >
            {menuSorts.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
          </select>
          <ChevronDown className="menu-sort-chevron" size={14} aria-hidden="true" />
        </label>
        {(hasSelection || sort !== "menu") && <button className="menu-reset" type="button"
          onClick={() => {
            (showAll.current ?? sortControl.current)?.focus({ preventScroll: true });
            onReset();
          }}
        >
          <FilterX size={15} aria-hidden="true" /> بازنشانی
        </button>}
      </div>
    </div>
  );
}
