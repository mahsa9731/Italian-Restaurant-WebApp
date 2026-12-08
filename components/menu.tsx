"use client";

import { useEffect, useRef, useState } from "react";
import { DirectionProvider } from "@radix-ui/react-direction";
import { MapPin } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

import { AccountDialog } from "@/components/account-dialog";
import { CartContents } from "@/components/cart-contents";
import { CategoryBackdrop } from "@/components/category-backdrop";
import { MenuControls } from "@/components/menu-controls";
import { DishCustomizer } from "@/components/dish-customizer";
import { DishPhoto } from "@/components/dish-photo";
import { OrderDialog } from "@/components/order-dialog";
import { OrderTracking } from "@/components/order-tracking";
import { PickupReadyDialog } from "@/components/pickup-ready-dialog";
import { MenuSearch } from "@/components/menu-search";
import { MenuHeader, MenuShortcuts } from "@/components/menu-navigation";
import { DishCard } from "@/components/dish-card";
import { ItalyExplorer } from "@/components/italy-explorer";
import { StoryDialog } from "@/components/story-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  cartLineKey, categories, dishes, dishPreferences, formatNumber, getCategory, getDish, restaurantId, restaurantMenu, toppings,
  type CartLine, type CategoryId, type Dish, type DishPreference, type MenuSort, type ToppingId,
} from "@/lib/menu";
import { brandLogo, restaurantName } from "@/lib/brand";
import { editCart, useCart } from "@/lib/cart-storage";
import { useCheckout } from "@/lib/use-checkout";
import { usePickupReadyPopup } from "@/lib/use-pickup-ready-popup";

type MenuDialog =
  | { kind: "cart" | "tracking" | "search" }
  | { kind: "account"; fromCart?: boolean }
  | { kind: "order"; id: string; from: "cart" | "account" | "tracking"; fresh?: boolean }
  | { kind: "customize"; dishId: Dish["id"]; selectedIds: ToppingId[] }
  | { kind: "story"; dishId: Dish["id"] };

type MenuFeedback =
  | { kind: "added"; dishId: Dish["id"]; lineKey: string }
  | { kind: "saved"; dishId: Dish["id"] };

const storyLabels = {
  pasta: "داستان پاستا",
  pizza: "داستان پیتزا",
  antipasti: "داستان پیش‌غذا",
  risotto: "داستان ریزوتو",
  mains: "داستان غذای اصلی",
  soups: "داستان سوپ",
  sides: "داستان سالاد و کنارغذا",
  bread: "داستان نان ایتالیایی",
  dessert: "داستان دسر",
  drinks: "داستان نوشیدنی",
} satisfies Record<CategoryId, string>;

export function Menu() {
  const [categoryId, setCategoryId] = useState<CategoryId>("pasta");
  const [selectedPreferences, setSelectedPreferences] = useState<DishPreference[]>([]);
  const [sort, setSort] = useState<MenuSort>("menu");
  const [selections, setSelections] = useState<Record<string, ToppingId[]>>({});
  const cart = useCart();
  const checkout = useCheckout(cart);
  const pickupPopup = usePickupReadyPopup(checkout.account?.scope, checkout.lastOrderId, checkout.currentOrder);
  const [feedback, setFeedback] = useState<MenuFeedback | null>(null);
  const [dialog, setDialog] = useState<MenuDialog | null>(null);
  const [previewDishId, setPreviewDishId] = useState<Dish["id"] | null>(null);
  const previewTimer = useRef<number | undefined>(undefined);
  const dialogOpener = useRef<HTMLElement | null>(null);
  const dialogContent = useRef<HTMLDivElement>(null);
  const searchTarget = useRef<Dish["id"] | null>(null);
  const pendingAnchor = useRef<string | null>(null);
  const scrollArea = useRef<HTMLDivElement>(null);
  const categoryDirection = useRef(1);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ container: scrollArea });
  const scrollProgress = useSpring(scrollYProgress, { stiffness: 230, damping: 35 });

  const category = getCategory(categoryId);
  const categoryMenu = restaurantMenu.filter(({ dishId }) => getDish(dishId).category === categoryId);
  const activeMenu = categoryMenu.filter(({ dishId }) =>
    selectedPreferences.every((preference) => getDish(dishId).preferences.some((tag) => tag === preference))
  );
  const availablePreferences = dishPreferences
    .filter(({ id }) => categoryMenu.some(({ dishId }) => getDish(dishId).preferences.some((tag) => tag === id)))
    .map((option) => ({
      ...option,
      count: activeMenu.filter(({ dishId }) => getDish(dishId).preferences.some((tag) => tag === option.id)).length,
    }));
  if (sort === "price-up") activeMenu.sort((a, b) => a.price - b.price);
  if (sort === "price-down") activeMenu.sort((a, b) => b.price - a.price);
  if (sort === "quick") activeMenu.sort((a, b) => getDish(a.dishId).minutes - getDish(b.dishId).minutes);
  const dishIds = activeMenu.map(({ dishId }) => dishId);
  const canCustomize = dishIds.some((id) => getDish(id).toppingIds.length > 0);
  const dialogKind = dialog?.kind;
  const dialogResource = dialog?.kind === "order" ? dialog.id
    : dialog?.kind === "customize" || dialog?.kind === "story" ? dialog.dishId : null;
  const storyDish = dialog?.kind === "story" ? getDish(dialog.dishId) : null;
  const orderDialog = dialog?.kind === "order" ? dialog : null;
  const orderBack = orderDialog?.from === "cart" && checkout.account?.signedIn ? "account" : orderDialog?.from;
  const customization = dialog?.kind === "customize" ? dialog : null;
  const customizedDish = customization ? getDish(customization.dishId) : null;
  const customizedBasePrice = customization
    ? restaurantMenu.find(({ dishId }) => dishId === customization.dishId)?.price ?? 0
    : 0;
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);
  const addedQuantity = feedback?.kind === "added"
    ? cart.find((line) => cartLineKey(line) === feedback.lineKey)?.quantity ?? 0
    : 0;
  const feedbackText = feedback?.kind === "saved"
    ? "افزودنی‌های " + getDish(feedback.dishId).name + " ذخیره شد"
    : feedback?.kind === "added" && addedQuantity > 0
      ? getDish(feedback.dishId).name + " به سبد اضافه شد · " + formatNumber(addedQuantity) + " عدد از این سفارش"
      : "";

  useEffect(() => {
    if (checkout.openedOrder) setDialog({ kind: "order", id: checkout.openedOrder, from: "cart", fresh: true });
  }, [checkout.openedOrder]);

  useEffect(() => {
    if (!dialogKind) return;
    const frame = window.requestAnimationFrame(() => {
      const content = dialogContent.current;
      if (!content) return;
      content.scrollTop = 0;
      const target = content.querySelector<HTMLElement>("[data-dialog-initial-focus]")
        ?? content.querySelector<HTMLElement>("[data-dialog-title]");
      target?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [dialogKind, dialogResource]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 2800);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => () => window.clearTimeout(previewTimer.current), []);

  useEffect(() => {
    function updateFromHash() {
      const anchor = window.location.hash.slice(1);
      pendingAnchor.current = null;
      const linkedCategory = categories.find(({ id }) => anchor === "category-" + id);
      if (linkedCategory) {
        setCategoryId(linkedCategory.id);
        setSelectedPreferences([]);
        return;
      }
      const linkedDish = dishes.find(({ id }) => anchor === "dish-" + id);
      if (linkedDish) {
        if (!document.getElementById(anchor)) pendingAnchor.current = anchor;
        setCategoryId(linkedDish.category);
        setSelectedPreferences((current) =>
          current.filter((preference) => linkedDish.preferences.some((tag) => tag === preference))
        );
      } else if (!anchor) {
        setCategoryId("pasta");
        setSelectedPreferences([]);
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
      target.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
      pendingAnchor.current = null;
    }
  }, [categoryId, selectedPreferences, reduceMotion]);

  function selectCategory(id: CategoryId) {
    if (id === categoryId) return;
    categoryDirection.current = categories.findIndex((category) => category.id === id) >
      categories.findIndex((category) => category.id === categoryId) ? -1 : 1;
    window.clearTimeout(previewTimer.current);
    setPreviewDishId(null);
    setCategoryId(id);
    setSelectedPreferences([]);
    window.history.pushState(window.history.state, "", "#category-" + id);
  }

  function restoreOrderItems(items: CartLine[]) {
    void editCart((current) => {
      const byKey = new Map(current.map((line) => [cartLineKey(line), line]));
      for (const item of items) {
        const currentItem: CartLine = { ...item, restaurantId };
        const key = cartLineKey(currentItem);
        byKey.set(key, { ...currentItem, quantity: (byKey.get(key)?.quantity ?? 0) + item.quantity });
      }
      return [...byKey.values()];
    });
    setDialog({ kind: "cart" });
  }

  function returnToCart() {
    setDialog((current) => current?.kind === "account" && current.fromCart ? { kind: "cart" } : current);
  }

  function openDialog(opener: HTMLElement, nextDialog: MenuDialog) {
    dialogOpener.current = opener;
    window.clearTimeout(previewTimer.current);
    setPreviewDishId(null);
    if (nextDialog.kind === "cart") setFeedback(null);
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
    setSelectedPreferences([]);
    setDialog(null);
  }

  function openCustomizer(opener: HTMLElement, dishId: Dish["id"]) {
    openDialog(opener, {
      kind: "customize",
      dishId,
      selectedIds: selections[dishId] ?? [],
    });
  }

  function visibleDish(ids: readonly Dish["id"][]) {
    const viewport = scrollArea.current?.getBoundingClientRect();
    const viewportGuide = viewport ? viewport.top + viewport.height * .4 : window.innerHeight * .4;
    let closest = ids[0];
    let distance = Infinity;
    for (const dishId of ids) {
      const rect = document.getElementById("dish-" + dishId)?.getBoundingClientRect();
      if (!rect) continue;
      const gap = Math.max(rect.top - viewportGuide, viewportGuide - rect.bottom, 0);
      if (gap < distance) {
        closest = dishId;
        distance = gap;
      }
    }
    return closest;
  }

  function saveCustomization() {
    if (!customization) return;
    const key = customization.dishId;
    setSelections((current) => ({ ...current, [key]: customization.selectedIds }));
    setFeedback({ kind: "saved", dishId: customization.dishId });
    setDialog(null);
  }

  function toggleTopping(key: string, id: ToppingId) {
    setSelections((current) => {
      const selected = current[key] ?? [];
      const updated = selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id];
      return { ...current, [key]: updated };
    });
  }

  async function addToCart(dishId: Dish["id"], selectedIds: ToppingId[]) {
    const toppingIds = toppings.filter(({ id }) => selectedIds.includes(id)).map(({ id }) => id);
    const line: Omit<CartLine, "quantity"> = { restaurantId, dishId, toppingIds };
    const key = cartLineKey(line);
    await editCart((current) => {
      if (!current.some((item) => cartLineKey(item) === key)) {
        return [...current, { ...line, quantity: 1 }];
      }
      return current.map((item) => cartLineKey(item) === key ? { ...item, quantity: item.quantity + 1 } : item);
    });
    setFeedback({ kind: "added", dishId, lineKey: key });
  }

  function updateQuantity(key: string, delta: number) {
    void editCart((current) => current.flatMap((item) => {
      if (cartLineKey(item) !== key) return [item];
      const quantity = item.quantity + delta;
      return quantity > 0 ? [{ ...item, quantity }] : [];
    }));
  }

  return (
    <DirectionProvider dir="rtl">
      <Dialog open={dialog !== null} onOpenChange={(open) => { if (!open) setDialog(null); }}>
        <nav className="skip-links" aria-label="پرش به بخش‌های صفحه">
          <a href="#menu">رفتن به منو</a>
          <a href="#menu-shortcuts">رفتن به میان‌برهای منو و سبد</a>
        </nav>
        <div className="menu-layout menu-theme" data-category={categoryId}>
          <MenuHeader
            username={checkout.account?.username ?? null}
            onSearch={(opener) => openDialog(opener, { kind: "search" })}
            onAccount={(opener) => openDialog(opener, { kind: "account" })}
          />

          <div ref={scrollArea} className="menu-scroll">
            <motion.div className="menu-scroll-progress" aria-hidden="true"
              style={{ scaleX: reduceMotion ? scrollYProgress : scrollProgress }} />
            <CategoryBackdrop key={category.id} category={category} />
            <main id="menu" className="frame main" aria-labelledby="menu-title" tabIndex={-1}>
              <div className="menu-heading">
                <span className="category-city"><MapPin size={16} aria-hidden="true" /> {category.city}، ایتالیا</span>
                <h1 id="menu-title">{category.title} {restaurantName}</h1>
              </div>
              <ItalyExplorer activeCategory={categoryId} onSelect={selectCategory} />
              <MenuControls
                preferences={availablePreferences}
                selectedPreferences={selectedPreferences}
                sort={sort}
                count={activeMenu.length}
                totalCount={categoryMenu.length}
                categoryLabel={category.label}
                countLabel={categoryId === "drinks" ? "نوشیدنی" : categoryId === "pizza" ? "پیتزا"
                  : categoryId === "bread" ? "نان" : "غذا"}
                onTogglePreference={(value) => setSelectedPreferences((current) => current.includes(value)
                  ? current.filter((id) => id !== value) : [...current, value])}
                onShowAll={() => setSelectedPreferences([])}
                onSort={setSort}
                onReset={() => { setSelectedPreferences([]); setSort("menu"); }}
              />
              <motion.div
                key={categoryId}
                id="menu-results"
                className="menu-cards"
                initial={reduceMotion ? false : { x: categoryDirection.current * 16 }}
                animate={{ x: 0 }}
                transition={{ type: "spring", stiffness: 235, damping: 28 }}
              >
                {activeMenu.map(({ dishId, price }, index) => {
                  const key = dishId;
                  return (
                    <motion.div
                      key={key}
                      initial={reduceMotion ? false : { opacity: .8, y: 32, scale: .98, rotate: index % 2 ? 1.1 : -1.1 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                      viewport={{ root: scrollArea, once: true, amount: .07 }}
                      transition={{
                        type: "spring", stiffness: 205, damping: 18,
                        opacity: { duration: .24, ease: "easeOut" },
                      }}
                    >
                      <DishCard
                        dish={getDish(dishId)}
                        basePrice={price}
                        featured={index === 0}
                        selectedIds={selections[key] ?? []}
                        scrollArea={scrollArea}
                        onToggle={(id) => toggleTopping(key, id)}
                        onClear={() => setSelections((current) => ({ ...current, [key]: [] }))}
                        onCustomize={(opener) => openCustomizer(opener, dishId)}
                        onStory={(opener) => openDialog(opener, { kind: "story", dishId })}
                        onPreview={() => showInlinePreview(dishId)}
                        onAdd={addToCart}
                      />
                    </motion.div>
                  );
                })}
              </motion.div>
            </main>

            <footer className="site-footer frame">
              <img src={brandLogo.src} width={brandLogo.width} height={brandLogo.height} alt="" loading="lazy" />
              <span>{restaurantName}</span>
              <span className="footer-note">منوی نمونه</span>
            </footer>
          </div>

          <MenuShortcuts
            cartCount={cartCount}
            onTracking={(opener) => openDialog(opener, { kind: "tracking" })}
            onCart={(opener) => openDialog(opener, { kind: "cart" })}
            canCustomize={canCustomize}
            storyLabel={storyLabels[categoryId]}
            onStory={(opener) => {
              const dishId = visibleDish(dishIds);
              if (dishId) openDialog(opener, { kind: "story", dishId });
            }}
            onCustomize={(opener) => {
              const dishId = visibleDish(dishIds.filter((id) => getDish(id).toppingIds.length > 0));
              if (dishId) openCustomizer(opener, dishId);
            }}
          />
        </div>

        {previewDishId && (
          <div className="inline-plate-preview menu-theme" data-category={getDish(previewDishId).category} key={previewDishId}>
            <DishPhoto
              dish={getDish(previewDishId)}
              selectedIds={selections[previewDishId] ?? []}
              decorative
            />
          </div>
        )}

        <div role="status" aria-atomic="true" className="sr-only">{!dialog && feedbackText}</div>
        {feedbackText && <div className="cart-feedback" aria-hidden="true">{feedbackText}</div>}

        <DialogContent
          ref={dialogContent}
          onOpenAutoFocus={(event) => event.preventDefault()}
          className={customization ? "menu-dialog menu-theme customize-dialog"
            : storyDish ? "menu-dialog menu-theme story-dialog"
            : dialog?.kind === "order" ? "menu-dialog menu-theme order-dialog" : "menu-dialog menu-theme"}
          data-category={customizedDish?.category ?? storyDish?.category ?? categoryId}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (searchTarget.current) {
              const hash = "dish-" + searchTarget.current;
              searchTarget.current = null;
              window.history.pushState(window.history.state, "", "#" + hash);
              const card = document.getElementById(hash);
              (card ?? document.getElementById("menu"))?.focus({ preventScroll: true });
              card?.scrollIntoView({ block: "start", behavior: "instant" });
            } else {
              const opener = dialogOpener.current;
              (opener?.isConnected && opener.getClientRects().length ? opener : document.getElementById("menu"))
                ?.focus({ preventScroll: true });
            }
            dialogOpener.current = null;
          }}
        >
          {dialog?.kind === "search" && <MenuSearch menu={restaurantMenu} onSelect={selectSearchResult} />}

          {dialog?.kind === "account" && (
            <AccountDialog
              account={checkout.account}
              onAction={checkout.changeAccount}
              onBack={dialog.fromCart ? returnToCart : undefined}
              onSignedIn={dialog.fromCart ? returnToCart : undefined}
              onOrder={(id) => setDialog({ kind: "order", id, from: "account" })}
            />
          )}

          {dialog?.kind === "tracking" && <OrderTracking
            signedIn={Boolean(checkout.account?.signedIn)}
            lastOrderId={checkout.lastOrderId}
            onOrder={(id) => setDialog({ kind: "order", id, from: "tracking" })}
          />}

          {orderDialog && orderBack && <OrderDialog key={orderDialog.id} id={orderDialog.id}
            initial={orderDialog.fresh && checkout.currentOrder?.order_id === orderDialog.id ? checkout.currentOrder : null}
            backTo={orderBack}
            onBack={() => setDialog({ kind: orderBack })}
            onRestore={restoreOrderItems}
            onWatch={pickupPopup.watchOrder}
          />}

          {storyDish && <StoryDialog key={storyDish.id} dish={storyDish} />}

          {customization && customizedDish && (
            <DishCustomizer
              dish={customizedDish}
              basePrice={customizedBasePrice}
              selectedIds={customization.selectedIds}
              onToggle={(id) => setDialog((current) => {
                if (current?.kind !== "customize") return current;
                const selectedIds = current.selectedIds.includes(id)
                  ? current.selectedIds.filter((item) => item !== id)
                  : [...current.selectedIds, id];
                return { ...current, selectedIds };
              })}
              onClear={() => setDialog((current) =>
                current?.kind === "customize" ? { ...current, selectedIds: [] } : current
              )}
              onApply={saveCustomization}
            />
          )}

          {dialog?.kind === "cart" && (
            <CartContents
              items={cart}
              count={cartCount}
              onQuantityChange={updateQuantity}
              checkout={checkout}
              onSignIn={() => setDialog({ kind: "account", fromCart: true })}
              onOrder={(id) => setDialog({ kind: "order", id, from: "cart" })}
            />
          )}
        </DialogContent>
      </Dialog>
      <PickupReadyDialog pickup={pickupPopup.readyPickup} onDismiss={pickupPopup.dismissReadyOrder} />
    </DirectionProvider>
  );
}
