"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { DirectionProvider } from "@radix-ui/react-direction";
import {
  ChefHat, Check, Clock3, CookingPot, Flame, Leaf, Minus, Plus, ShoppingBag, Utensils, Wheat,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  cartLineKey, cartLinePrice, formatNumber, getDish, getToppings, restaurants, restoreCart, toppings,
  type CartLine, type Dish, type ToppingId,
} from "@/lib/menu";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "miz-italiai-cart-v1";
type RestaurantId = (typeof restaurants)[number]["id"];

function Price({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("price", className)}>
      <bdi>{formatNumber(value)}</bdi>
      <span>تومان</span>
    </span>
  );
}

export function Menu() {
  const [restaurantId, setRestaurantId] = useState<RestaurantId>("roma");
  const [dishId, setDishId] = useState<Dish["id"]>("alfredo");
  const [selections, setSelections] = useState<Record<string, ToppingId[]>>({});
  const [cart, setCart] = useState<CartLine[]>([]);
  const [restored, setRestored] = useState(false);
  const [feedback, setFeedback] = useState("");

  const restaurant = restaurants.find(({ id }) => id === restaurantId)!;
  const menuEntry = restaurant.menu.find((item) => item.dishId === dishId) ?? restaurant.menu[0];
  const dish = getDish(menuEntry.dishId);
  const selectionKey = restaurantId + "/" + dish.id;
  const selectedToppings = selections[selectionKey] ?? [];
  const availableToppings = getToppings(dish.toppingIds);
  const toppingTotal = getToppings(selectedToppings).reduce((sum, topping) => sum + topping.price, 0);
  const total = menuEntry.price + toppingTotal;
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

  function selectRestaurant(id: RestaurantId) {
    if (restaurantId === id) return;
    const nextRestaurant = restaurants.find((entry) => entry.id === id)!;
    setRestaurantId(id);
    setDishId(nextRestaurant.menu[0].dishId);
    setFeedback("");
  }

  function selectDish(id: Dish["id"], scrollToDish = false) {
    setDishId(id);
    setFeedback("");
    if (scrollToDish) {
      const panel = document.getElementById("dish");
      panel?.focus({ preventScroll: true });
      panel?.scrollIntoView({ block: "start" });
    }
  }

  function toggleTopping(id: ToppingId) {
    setSelections((current) => {
      const selected = current[selectionKey] ?? [];
      const updated = selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id];
      return { ...current, [selectionKey]: updated };
    });
    setFeedback("");
  }

  function addToCart() {
    const toppingIds = toppings.filter(({ id }) => selectedToppings.includes(id)).map(({ id }) => id);
    const line = { restaurantId, dishId: dish.id, toppingIds };
    const key = cartLineKey(line);
    setCart((current) => {
      if (!current.some((item) => cartLineKey(item) === key)) {
        return [...current, { ...line, quantity: 1 }];
      }
      return current.map((item) => cartLineKey(item) === key ? { ...item, quantity: item.quantity + 1 } : item);
    });
    setFeedback(dish.name + " به سبد اضافه شد");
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
              <span className="brand-mark"><Utensils size={20} strokeWidth={1.65} aria-hidden="true" /></span>
              <span>میز ایتالیایی</span>
            </a>
            <nav className="restaurants" aria-label="انتخاب رستوران">
              <span className="restaurant-label">رستوران</span>
              <div className="restaurant-options">
                {restaurants.map((item) => (
                  <Button key={item.id} type="button" variant="ghost" className="restaurant-option"
                    aria-pressed={restaurantId === item.id} onClick={() => selectRestaurant(item.id)}>
                    {item.name}
                  </Button>
                ))}
              </div>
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
            <div>
              <div className="menu-kicker"><span /> رستوران {restaurant.name}</div>
              <h1>منوی ایتالیایی</h1>
              <p>پاستای دلخواهت رو انتخاب کن و تاپینگ‌هاش رو خودت بچین.</p>
            </div>
            <nav className="dish-switcher" aria-label="انواع پاستا">
              {restaurant.menu.map((item) => (
                <Button
                  key={item.dishId}
                  type="button"
                  variant="outline"
                  className="dish-tab"
                  aria-pressed={dish.id === item.dishId}
                  onClick={() => selectDish(item.dishId)}
                >
                  {getDish(item.dishId).shape}
                </Button>
              ))}
            </nav>
          </div>

          <article className="dish-panel" id="dish" aria-labelledby="dish-name" tabIndex={-1}>
            <section className="dish-hero" aria-labelledby="dish-name">
              <div className="dish-info">
                <p className="dish-kicker"><Leaf size={16} aria-hidden="true" /> پاستای {restaurant.name}</p>
                <h2 id="dish-name">{dish.name}</h2>
                <p className="dish-description">{dish.description}</p>
                <div className="base-price">
                  <span>قیمت پایه</span>
                  <Price value={menuEntry.price} />
                </div>
              </div>
              <div className={cn("hero-photo", dish.id === "alfredo" && "hero-photo-wide")}>
                <Image
                  key={dish.id}
                  src={dish.id === "alfredo" ? "/images/alfredo-hero.webp" : dish.image}
                  alt={"بشقاب " + dish.name}
                  fill
                  priority={dish.id === "alfredo"}
                  sizes="(max-width: 760px) 96vw, (max-width: 1080px) 46vw, 570px"
                />
              </div>
            </section>

            <aside className="dish-rail" aria-label="مشخصات غذا">
              <div className="rail-heading"><ChefHat size={19} aria-hidden="true" /> مشخصات پاستا</div>
              <dl>
                <div>
                  <dt><Clock3 size={15} aria-hidden="true" /> زمان آماده‌سازی</dt>
                  <dd><bdi>{formatNumber(dish.minutes)}</bdi> <span>دقیقه</span></dd>
                </div>
                <div>
                  <dt><Flame size={15} aria-hidden="true" /> انرژی</dt>
                  <dd><bdi>{formatNumber(dish.calories)}</bdi> <span>کیلوکالری</span></dd>
                </div>
                <div>
                  <dt><Wheat size={15} aria-hidden="true" /> نوع پاستا</dt>
                  <dd className="rail-shape">{dish.shape}</dd>
                </div>
              </dl>
            </aside>

            <section className="toppings-section" aria-labelledby="toppings-title">
              <div className="toppings-heading">
                <h3 id="toppings-title">تاپینگ‌های دلخواه</h3>
                <span className="toppings-detail">{selectedToppings.length ? formatNumber(selectedToppings.length) + " انتخاب شده" : "اختیاری"}</span>
              </div>
              <div className="toppings-grid">
                {availableToppings.map((topping) => {
                  const selected = selectedToppings.includes(topping.id);
                  return (
                    <button
                      key={topping.id}
                      type="button"
                      className="topping-card"
                      aria-pressed={selected}
                      onClick={() => toggleTopping(topping.id)}
                    >
                      <span className="topping-photo">
                        <Image src={topping.image} alt="" fill sizes="88px" />
                      </span>
                      <span className="topping-text">
                        <strong>{topping.name}</strong>
                        <Price value={topping.price} />
                      </span>
                      <span className="topping-toggle" aria-hidden="true">
                        {selected ? <Check size={16} /> : <Plus size={16} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="dish-order">
              <div className="order-total" aria-live="polite">
                <span>جمع این پاستا</span>
                <Price value={total} />
              </div>
              <span className="order-status" role="status">{feedback}</span>
              <Button type="button" size="lg" className="order-button" onClick={addToCart}>
                <ShoppingBag size={18} aria-hidden="true" />
                افزودن به سبد
              </Button>
            </div>
          </article>

          <section className="more-dishes" aria-labelledby="more-dishes-title">
            <h2 id="more-dishes-title">پاستاهای دیگر {restaurant.name}</h2>
            <div className="more-grid">
              {restaurant.menu.filter((item) => item.dishId !== dish.id).map((item) => {
                const option = getDish(item.dishId);
                return (
                  <button key={option.id} type="button" className="more-card" onClick={() => selectDish(option.id, true)}>
                    <span className="more-photo"><Image src={option.image} alt="" fill sizes="130px" /></span>
                    <span className="more-copy">
                      <strong>{option.name}</strong>
                      <Price value={item.price} />
                    </span>
                    <span className="more-action">مشاهده</span>
                  </button>
                );
              })}
            </div>
          </section>
        </main>

        <footer className="site-footer frame">
          <Utensils size={15} aria-hidden="true" />
          <span>میز ایتالیایی</span>
          <span className="footer-note">منوی نمونه</span>
        </footer>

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
