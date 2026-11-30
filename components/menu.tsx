"use client";

import { useEffect, useState } from "react";
import { DirectionProvider } from "@radix-ui/react-direction";
import { CookingPot, Minus, Plus, ShoppingBag, Utensils } from "lucide-react";

import { PastaCard } from "@/components/pasta-card";
import { Price } from "@/components/price";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  cartLineKey, cartLinePrice, formatNumber, getDish, getToppings, restaurants, restoreCart, toppings,
  type CartLine, type Dish, type ToppingId,
} from "@/lib/menu";

const STORAGE_KEY = "miz-italiai-cart-v1";
type RestaurantId = (typeof restaurants)[number]["id"];

export function Menu() {
  const [restaurantId, setRestaurantId] = useState<RestaurantId>("roma");
  const [selections, setSelections] = useState<Record<string, ToppingId[]>>({});
  const [cart, setCart] = useState<CartLine[]>([]);
  const [restored, setRestored] = useState(false);
  const [feedback, setFeedback] = useState("");

  const restaurant = restaurants.find(({ id }) => id === restaurantId)!;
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
      <Dialog>
        <header className="site-header">
          <div className="frame header-content">
            <a className="brand" href="#" aria-label="میز ایتالیایی، بالای صفحه">
              <Utensils size={19} strokeWidth={1.7} aria-hidden="true" />
              <span>میز ایتالیایی</span>
            </a>
            <nav className="restaurant-options" aria-label="انتخاب رستوران">
              {restaurants.map((item) => (
                <Button key={item.id} type="button" variant="ghost" className="restaurant-option"
                  aria-pressed={restaurantId === item.id} onClick={() => setRestaurantId(item.id)}>
                  {item.name}
                </Button>
              ))}
            </nav>
            <DialogTrigger asChild>
              <Button type="button" variant="outline" className="cart-trigger" aria-label={"سبد سفارش، " + formatNumber(cartCount) + " آیتم"}>
                <ShoppingBag size={17} aria-hidden="true" />
                <span className="cart-trigger-label">سبد سفارش</span>
                <span className="cart-count" aria-hidden="true">{formatNumber(cartCount)}</span>
              </Button>
            </DialogTrigger>
          </div>
        </header>

        <main className="frame main">
          <div className="menu-heading">
            <h1>منوی پاستای {restaurant.name}</h1>
            <nav className="dish-switcher" aria-label="انواع پاستا">
              {restaurant.menu.map(({ dishId }) => (
                <a key={dishId} href={"#dish-" + dishId}>{getDish(dishId).shape}</a>
              ))}
            </nav>
          </div>
          <div className="menu-cards">
            <div className="menu-garnish" aria-hidden="true">
              <span className="garnish-farfalle" />
              <span className="garnish-orange" />
              <span className="garnish-pepper" />
              <span className="garnish-basil" />
            </div>
            {restaurant.menu.map(({ dishId, price }, index) => {
              const key = restaurantId + "/" + dishId;
              return (
                <PastaCard
                  key={key}
                  dish={getDish(dishId)}
                  basePrice={price}
                  featured={index === 0}
                  selectedIds={selections[key] ?? []}
                  onToggle={(id) => toggleTopping(key, id)}
                  onClear={() => setSelections((current) => ({ ...current, [key]: [] }))}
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

        <div role="status" className={feedback ? "cart-feedback" : "sr-only"}>{feedback}</div>

        <DialogContent>
          <DialogTitle className="pe-10 text-xl font-bold">سبد سفارش</DialogTitle>
          <DialogDescription className="mt-2 pe-10 text-sm text-muted-foreground">
            پاستاها و تاپینگ‌هایی که انتخاب کردی.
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
        </DialogContent>
      </Dialog>
    </DirectionProvider>
  );
}
