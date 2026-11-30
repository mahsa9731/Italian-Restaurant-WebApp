"use client";

import { useEffect, useRef, useState } from "react";
import { DirectionProvider } from "@radix-ui/react-direction";
import { CookingPot, MapPin, Minus, Plus, ShoppingBag, Utensils } from "lucide-react";

import { CategoryBackdrop } from "@/components/category-backdrop";
import { MenuControls } from "@/components/menu-controls";
import { DishPhoto } from "@/components/dish-photo";
import { MenuSearch } from "@/components/menu-search";
import { DishNavigation, MenuHeader, MenuShortcuts } from "@/components/menu-navigation";
import { DishCard } from "@/components/dish-card";
import { DishStory } from "@/components/dish-story";
import { ItalyExplorer } from "@/components/italy-explorer";
import { Price } from "@/components/price";
import { ToppingChoices } from "@/components/topping-choices";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  cartLineKey, cartLinePrice, categories, dishes, dishPreferences, formatNumber, getCategory, getDish, getToppings, restaurants, restoreCart, toppings,
  type CartLine, type CategoryId, type Dish, type DishPreference, type MenuSort, type ToppingId,
} from "@/lib/menu";

const STORAGE_KEY = "miz-italiai-cart-v1";
type RestaurantId = (typeof restaurants)[number]["id"];
type MenuDialog =
  | { kind: "cart" | "restaurants" | "search" }
  | { kind: "customize"; dishId: Dish["id"]; selectedIds: ToppingId[] }
  | { kind: "story"; dishId: Dish["id"] };

export function Menu() {
  const [restaurantId, setRestaurantId] = useState<RestaurantId>("roma");
  const [categoryId, setCategoryId] = useState<CategoryId>("pasta");
  const [preference, setPreference] = useState<DishPreference | "all">("all");
  const [sort, setSort] = useState<MenuSort>("menu");
  const [selections, setSelections] = useState<Record<string, ToppingId[]>>({});
  const [cart, setCart] = useState<CartLine[]>([]);
  const [restored, setRestored] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [dialog, setDialog] = useState<MenuDialog | null>(null);
  const [previewDishId, setPreviewDishId] = useState<Dish["id"] | null>(null);
  const previewTimer = useRef<number | undefined>(undefined);
  const dialogOpener = useRef<HTMLElement | null>(null);
  const searchTarget = useRef<Dish["id"] | null>(null);
  const pendingAnchor = useRef<string | null>(null);

  const restaurant = restaurants.find(({ id }) => id === restaurantId)!;
  const category = getCategory(categoryId);
  const categoryMenu = restaurant.menu.filter(({ dishId }) => getDish(dishId).category === categoryId);
  const availablePreferences = dishPreferences.filter(({ id }) =>
    categoryMenu.some(({ dishId }) => getDish(dishId).preferences.some((tag) => tag === id))
  );
  const activeMenu = categoryMenu.filter(({ dishId }) =>
    preference === "all" || getDish(dishId).preferences.some((tag) => tag === preference)
  );
  if (sort === "price-up") activeMenu.sort((a, b) => a.price - b.price);
  if (sort === "price-down") activeMenu.sort((a, b) => b.price - a.price);
  if (sort === "quick") activeMenu.sort((a, b) => getDish(a.dishId).minutes - getDish(b.dishId).minutes);
  const dishIds = activeMenu.map(({ dishId }) => dishId);
  const canCustomize = dishIds.some((id) => getDish(id).toppingIds.length > 0);
  const storyDish = dialog?.kind === "story" ? getDish(dialog.dishId) : null;
  const customization = dialog?.kind === "customize" ? dialog : null;
  const customizedDish = customization ? getDish(customization.dishId) : null;
  const customizedTotal = customization
    ? (restaurant.menu.find(({ dishId }) => dishId === customization.dishId)?.price ?? 0)
      + getToppings(customization.selectedIds).reduce((total, topping) => total + topping.price, 0)
    : 0;
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);
  const grandTotal = cart.reduce((sum, item) => sum + cartLinePrice(item) * item.quantity, 0);

  useEffect(() => {
    try {
      setCart(restoreCart(window.localStorage.getItem(STORAGE_KEY)));
    } catch {
      // The current session remains usable when browser storage is disabled.
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // The current session remains usable when browser storage is disabled.
    }
  }, [cart, restored]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(""), 2800);
    return () => window.clearTimeout(timer);
  }, [feedback, cartCount]);

  useEffect(() => () => window.clearTimeout(previewTimer.current), []);

  useEffect(() => {
    function updateFromHash() {
      const anchor = window.location.hash.slice(1);
      pendingAnchor.current = null;
      const linkedCategory = categories.find(({ id }) => anchor === "category-" + id);
      if (linkedCategory) {
        setCategoryId(linkedCategory.id);
        setPreference("all");
        return;
      }
      const linkedDish = dishes.find(({ id }) => anchor === "dish-" + id);
      if (linkedDish) {
        if (!document.getElementById(anchor)) pendingAnchor.current = anchor;
        setCategoryId(linkedDish.category);
        setPreference((current) =>
          linkedDish.preferences.some((tag) => tag === current) ? current : "all"
        );
      } else if (!anchor) {
        setCategoryId("pasta");
        setPreference("all");
      }
    }

    updateFromHash();
    window.addEventListener("hashchange", updateFromHash);
    window.addEventListener("popstate", updateFromHash);
    return () => {
      window.removeEventListener("hashchange", updateFromHash);
      window.removeEventListener("popstate", updateFromHash);
    };
  }, []);

  useEffect(() => {
    if (!pendingAnchor.current) return;
    const target = document.getElementById(pendingAnchor.current);
    if (target) {
      target.scrollIntoView({ block: "start" });
      pendingAnchor.current = null;
    }
  }, [categoryId, preference]);

  function selectCategory(id: CategoryId) {
    if (id === categoryId) return;
    window.clearTimeout(previewTimer.current);
    setPreviewDishId(null);
    setCategoryId(id);
    setPreference("all");
    window.history.pushState(window.history.state, "", "#category-" + id);
  }

  function openDialog(opener: HTMLElement, nextDialog: MenuDialog) {
    dialogOpener.current = opener;
    window.clearTimeout(previewTimer.current);
    setPreviewDishId(null);
    setDialog(nextDialog);
  }

  function showInlinePreview(dishId: Dish["id"]) {
    window.clearTimeout(previewTimer.current);
    setPreviewDishId(dishId);
    previewTimer.current = window.setTimeout(() => setPreviewDishId(null), 2000);
  }

  function selectSearchResult(dishId: Dish["id"]) {
    searchTarget.current = dishId;
    setCategoryId(getDish(dishId).category);
    setPreference("all");
    setDialog(null);
  }

  function selectRestaurant(id: RestaurantId) {
    setDialog(null);
    if (id === restaurantId) return;
    setRestaurantId(id);
    window.history.replaceState(window.history.state, "", "#menu");
    document.getElementById("menu")?.scrollIntoView({ block: "start" });
  }

  function openCustomizer(opener: HTMLElement, dishId: Dish["id"]) {
    openDialog(opener, {
      kind: "customize",
      dishId,
      selectedIds: selections[restaurantId + "/" + dishId] ?? [],
    });
  }

  function openVisibleDish(opener: HTMLElement) {
    const viewportGuide = window.innerHeight * 0.4;
    let closest = dishIds[0];
    let distance = Infinity;
    for (const dishId of dishIds) {
      const rect = document.getElementById("dish-" + dishId)?.getBoundingClientRect();
      if (!rect) continue;
      const gap = Math.max(rect.top - viewportGuide, viewportGuide - rect.bottom, 0);
      if (gap < distance) {
        closest = dishId;
        distance = gap;
      }
    }
    if (!closest) return;
    if (getDish(closest).toppingIds.length > 0) {
      openCustomizer(opener, closest);
    } else {
      openDialog(opener, { kind: "story", dishId: closest });
    }
  }

  function saveCustomization() {
    if (!customization) return;
    const key = restaurantId + "/" + customization.dishId;
    setSelections((current) => ({ ...current, [key]: customization.selectedIds }));
    setFeedback("تاپینگ‌های " + getDish(customization.dishId).name + " ذخیره شد");
    setDialog(null);
  }

  function toggleTopping(key: string, id: ToppingId) {
    setSelections((current) => {
      const selected = current[key] ?? [];
      const updated = selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id];
      return { ...current, [key]: updated };
    });
  }

  function addToCart(dishId: Dish["id"], selectedIds: ToppingId[]) {
    const toppingIds = toppings.filter(({ id }) => selectedIds.includes(id)).map(({ id }) => id);
    const line = { restaurantId, dishId, toppingIds };
    const key = cartLineKey(line);
    setCart((current) => {
      if (!current.some((item) => cartLineKey(item) === key)) {
        return [...current, { ...line, quantity: 1 }];
      }
      return current.map((item) => cartLineKey(item) === key ? { ...item, quantity: item.quantity + 1 } : item);
    });
    setFeedback(getDish(dishId).name + " به سبد اضافه شد");
  }

  function updateQuantity(key: string, delta: number) {
    setCart((current) => current.flatMap((item) => {
      if (cartLineKey(item) !== key) return [item];
      const quantity = item.quantity + delta;
      return quantity > 0 ? [{ ...item, quantity }] : [];
    }));
  }

  return (
    <DirectionProvider dir="rtl">
      <Dialog open={dialog !== null} onOpenChange={(open) => { if (!open) setDialog(null); }}>
        <div className="menu-layout" data-category={categoryId}>
          <MenuHeader
            dishes={dishIds}
            cartCount={cartCount}
            onSearch={(opener) => openDialog(opener, { kind: "search" })}
            onCart={(opener) => openDialog(opener, { kind: "cart" })}
          />

          <div className="menu-scroll" role="region" aria-label="محتوای منو" tabIndex={0}>
            <CategoryBackdrop key={category.id} category={category} />
            <main id="menu" className="frame main" tabIndex={-1}>
              <div className="menu-heading">
                <div className="category-heading-copy">
                  <span className="category-city"><MapPin size={16} aria-hidden="true" /> {category.city}، ایتالیا</span>
                  <h1>{category.title} {restaurant.name}</h1>
                </div>
                <DishNavigation dishes={dishIds} className="dish-switcher menu-dishes" />
              </div>
              <ItalyExplorer activeCategory={categoryId} onSelect={selectCategory} />
              <MenuControls
                preferences={availablePreferences}
                preference={preference}
                sort={sort}
                count={activeMenu.length}
                onPreference={setPreference}
                onSort={setSort}
                onReset={() => { setPreference("all"); setSort("menu"); }}
              />
              <div className="menu-cards">
                {activeMenu.map(({ dishId, price }, index) => {
                  const key = restaurantId + "/" + dishId;
                  return (
                    <DishCard
                      key={key}
                      dish={getDish(dishId)}
                      basePrice={price}
                      featured={index === 0}
                      selectedIds={selections[key] ?? []}
                      onToggle={(id) => toggleTopping(key, id)}
                      onClear={() => setSelections((current) => ({ ...current, [key]: [] }))}
                      onCustomize={(opener) => openCustomizer(opener, dishId)}
                      onStory={(opener) => openDialog(opener, { kind: "story", dishId })}
                      onPreview={() => showInlinePreview(dishId)}
                      onAdd={addToCart}
                    />
                  );
                })}
              </div>
            </main>

            <footer className="site-footer frame">
              <Utensils size={15} aria-hidden="true" />
              <span>میز ایتالیایی</span>
              <span className="footer-note">منوی نمونه</span>
            </footer>
          </div>

          <MenuShortcuts
            cartCount={cartCount}
            onRestaurants={(opener) => openDialog(opener, { kind: "restaurants" })}
            onCart={(opener) => openDialog(opener, { kind: "cart" })}
            canCustomize={canCustomize}
            onDishAction={openVisibleDish}
          />
        </div>

        {previewDishId && (
          <div className="inline-plate-preview" key={previewDishId}>
            <DishPhoto
              dish={getDish(previewDishId)}
              selectedIds={selections[restaurantId + "/" + previewDishId] ?? []}
              decorative
            />
          </div>
        )}

        <div role="status" className={feedback ? "cart-feedback" : "sr-only"}>{feedback}</div>

        <DialogContent
          className={customization ? "menu-dialog customize-dialog" : "menu-dialog"}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (searchTarget.current) {
              const hash = "dish-" + searchTarget.current;
              searchTarget.current = null;
              window.history.pushState(window.history.state, "", "#" + hash);
              const card = document.getElementById(hash);
              card?.focus({ preventScroll: true });
              card?.scrollIntoView({ block: "start" });
            } else {
              dialogOpener.current?.focus({ preventScroll: true });
            }
          }}
        >
          {dialog?.kind === "search" && <MenuSearch menu={restaurant.menu} onSelect={selectSearchResult} />}

          {storyDish && (
            <>
              <DialogTitle className="dialog-heading">{storyDish.name}</DialogTitle>
              <DialogDescription className="dialog-description">{storyDish.taste}</DialogDescription>
              <div className="story-dialog-content"><DishStory dish={storyDish} /></div>
            </>
          )}

          {dialog?.kind === "restaurants" && (
            <>
              <DialogTitle className="dialog-heading">انتخاب رستوران</DialogTitle>
              <DialogDescription className="dialog-description">منوی کدوم رستوران رو می‌خوای ببینی؟</DialogDescription>
              <div className="restaurant-options">
                {restaurants.map((item) => (
                  <Button
                    key={item.id}
                    type="button"
                    variant="outline"
                    className="restaurant-option"
                    aria-pressed={restaurantId === item.id}
                    onClick={() => selectRestaurant(item.id)}
                  >
                    {item.name}
                  </Button>
                ))}
              </div>
            </>
          )}

          {customization && customizedDish && (
            <>
              <DialogTitle className="dialog-heading">شخصی‌سازی {customizedDish.name}</DialogTitle>
              <DialogDescription className="dialog-description">تاپینگ‌های دلخواهت رو انتخاب کن.</DialogDescription>
              <div className="customize-workspace">
                <div className="customize-preview">
                  <DishPhoto dish={customizedDish} selectedIds={customization.selectedIds} />
                </div>
                <ToppingChoices
                  toppingIds={customizedDish.toppingIds}
                  selectedIds={customization.selectedIds}
                  onToggle={(id) => setDialog((current) => {
                    if (current?.kind !== "customize") return current;
                    const selectedIds = current.selectedIds.includes(id)
                      ? current.selectedIds.filter((item) => item !== id)
                      : [...current.selectedIds, id];
                    return { ...current, selectedIds };
                  })}
                />
              </div>
              <div className="customize-actions">
                <div className="order-details" aria-live="polite">
                  <span className="order-label">جمع با تاپینگ</span>
                  <div className="order-total"><Price value={customizedTotal} /></div>
                </div>
                <Button type="button" size="lg" className="order-button" onClick={saveCustomization}>اعمال تغییرات</Button>
              </div>
            </>
          )}

          {dialog?.kind === "cart" && (
            <>
              <DialogTitle className="dialog-heading">سبد سفارش</DialogTitle>
              <DialogDescription className="dialog-description">
                غذاها و تاپینگ‌هایی که انتخاب کردی.
              </DialogDescription>
              {cart.length === 0 ? (
                <div className="cart-empty">
                  <CookingPot size={32} strokeWidth={1.4} aria-hidden="true" />
                  <p>سبد سفارش هنوز خالیه.</p>
                </div>
              ) : (
                <>
                  <ul className="cart-lines">
                    {cart.map((item) => {
                      const itemDish = getDish(item.dishId);
                      const itemRestaurant = restaurants.find(({ id }) => id === item.restaurantId)!;
                      const itemToppings = getToppings(item.toppingIds);
                      const key = cartLineKey(item);
                      return (
                        <li key={key} className="cart-line">
                          <div>
                            <p className="text-sm text-muted-foreground">رستوران {itemRestaurant.name}</p>
                            <strong className="font-bold">{itemDish.name}</strong>
                            {itemToppings.length > 0 && (
                              <p className="text-sm text-muted-foreground">{itemToppings.map(({ name }) => name).join("، ")}</p>
                            )}
                          </div>
                          <Price value={cartLinePrice(item) * item.quantity} />
                          <div className="cart-quantity" aria-label={"تعداد " + itemDish.name}>
                            <Button variant="outline" size="icon" type="button" aria-label={"افزایش تعداد " + itemDish.name}
                              onClick={() => updateQuantity(key, 1)}><Plus size={15} /></Button>
                            <bdi>{formatNumber(item.quantity)}</bdi>
                            <Button variant="outline" size="icon" type="button" aria-label={item.quantity === 1 ? "حذف " + itemDish.name : "کاهش تعداد " + itemDish.name}
                              onClick={() => updateQuantity(key, -1)}><Minus size={15} /></Button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="cart-total" aria-live="polite">
                    <strong>جمع سبد</strong>
                    <Price value={grandTotal} />
                  </div>
                </>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </DirectionProvider>
  );
}
