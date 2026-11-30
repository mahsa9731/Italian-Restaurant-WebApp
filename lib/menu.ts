export const toppings = [
  { id: "parmesan", name: "پارمزان", description: "پنیر رنده‌شده", price: 45000, image: "/images/parmesan.webp" },
  { id: "mushroom", name: "قارچ", description: "تفت‌داده‌شده", price: 39000, image: "/images/mushroom.webp" },
  { id: "basil-tomato", name: "گوجه و ریحان", description: "گوجه گیلاسی برشته", price: 32000, image: "/images/basil-tomato.webp" },
  { id: "olives", name: "زیتون سیاه", description: "حلقه‌شده", price: 29000, image: "/images/olives.webp" },
] as const;

export type Topping = (typeof toppings)[number];
export type ToppingId = Topping["id"];

export const dishes = [
  {
    id: "alfredo",
    name: "فتوچینی آلفردو",
    shape: "فتوچینی",
    description: "فتوچینی دست‌ساز با سس کره و پارمزان، فلفل سیاه تازه و چند برگ ریحان.",
    image: "/images/alfredo.webp",
    minutes: 20,
    calories: 620,
    toppingIds: ["parmesan", "mushroom", "olives", "basil-tomato"],
  },
  {
    id: "pesto",
    name: "فوسیلی پستو",
    shape: "فوسیلی",
    description: "فوسیلی با پستوی ریحان تازه، پنیر پارمزان و کمی مغز پسته.",
    image: "/images/pesto.webp",
    minutes: 16,
    calories: 540,
    toppingIds: ["parmesan", "basil-tomato", "mushroom", "olives"],
  },
  {
    id: "pomodoro",
    name: "اسپاگتی پومودورو",
    shape: "اسپاگتی",
    description: "اسپاگتی با سس گوجهٔ آرام‌پز، روغن زیتون و ریحان تازه.",
    image: "/images/pomodoro.webp",
    minutes: 18,
    calories: 485,
    toppingIds: ["basil-tomato", "parmesan", "olives", "mushroom"],
  },
] as const satisfies ReadonlyArray<{
  id: string;
  name: string;
  shape: string;
  description: string;
  image: string;
  minutes: number;
  calories: number;
  toppingIds: readonly ToppingId[];
}>;

export type Dish = (typeof dishes)[number];

type Restaurant = {
  id: string;
  name: string;
  menu: readonly { dishId: Dish["id"]; price: number }[];
};

export const restaurants = [
  { id: "roma", name: "روما", menu: [{ dishId: "alfredo", price: 345000 }, { dishId: "pesto", price: 325000 }, { dishId: "pomodoro", price: 295000 }] },
  { id: "firenze", name: "فیرنزه", menu: [{ dishId: "pesto", price: 339000 }, { dishId: "alfredo", price: 359000 }, { dishId: "pomodoro", price: 305000 }] },
  { id: "napoli", name: "ناپولی", menu: [{ dishId: "pomodoro", price: 309000 }, { dishId: "pesto", price: 329000 }, { dishId: "alfredo", price: 349000 }] },
] as const satisfies readonly Restaurant[];

export function getDish(id: Dish["id"]) {
  return dishes.find((dish) => dish.id === id)!;
}

export function getToppings(ids: readonly ToppingId[]) {
  return ids.map((id) => toppings.find((topping) => topping.id === id)!);
}

const formatter = new Intl.NumberFormat("fa-IR");
export function formatNumber(value: number) {
  return formatter.format(value);
}

export type CartLine = {
  restaurantId: (typeof restaurants)[number]["id"];
  dishId: Dish["id"];
  toppingIds: ToppingId[];
  quantity: number;
};

export function cartLineKey(line: Omit<CartLine, "quantity">) {
  return [line.restaurantId, line.dishId, ...line.toppingIds].join("/");
}

export function cartLinePrice(line: CartLine) {
  const restaurant = restaurants.find(({ id }) => id === line.restaurantId)!;
  const basePrice = restaurant.menu.find(({ dishId }) => dishId === line.dishId)!.price;
  return basePrice + getToppings(line.toppingIds).reduce((total, topping) => total + topping.price, 0);
}

export function restoreCart(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const lines: unknown = JSON.parse(raw);
    if (!Array.isArray(lines)) return [];
    return lines.flatMap((line): CartLine[] => {
      const restaurant = restaurants.find(({ id }) => id === line?.restaurantId);
      const dish = dishes.find(({ id }) => id === line?.dishId);
      const menuEntry = restaurant?.menu.find(({ dishId }) => dishId === dish?.id);
      if (!restaurant || !dish || !menuEntry || !Number.isSafeInteger(line.quantity) || line.quantity <= 0) return [];
      const toppingIds = Array.isArray(line.toppingIds)
        ? toppings.filter(({ id }) => line.toppingIds.includes(id) && (dish.toppingIds as readonly ToppingId[]).includes(id)).map(({ id }) => id)
        : [];
      return [{ restaurantId: restaurant.id, dishId: dish.id, toppingIds, quantity: line.quantity }];
    });
  } catch {
    return [];
  }
}
