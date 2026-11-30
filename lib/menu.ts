export const toppings = [
  { id: "parmesan", name: "پارمزان", description: "پنیر رنده‌شده", price: 45000, image: "/images/parmesan.webp" },
  { id: "mushroom", name: "قارچ", description: "تفت‌داده‌شده", price: 39000, image: "/images/mushroom.webp" },
  { id: "basil-tomato", name: "گوجه و ریحان", description: "گوجه گیلاسی برشته", price: 32000, image: "/images/basil-tomato.webp" },
  { id: "olives", name: "زیتون سیاه", description: "حلقه‌شده", price: 29000, image: "/images/olives.webp" },
  { id: "mozzarella", name: "موزارلا", description: "تکه‌های پنیر تازه", price: 49000, image: "/images/mozzarella.webp" },
  { id: "zucchini", name: "کدوی گریل‌شده", description: "برش‌های کدوی سبز", price: 35000, image: "/images/zucchini.webp" },
  { id: "sun-dried-tomato", name: "گوجهٔ خشک", description: "ورقه‌های گوجهٔ آفتاب‌خشک", price: 38000, image: "/images/sun-dried-tomato.webp" },
  { id: "pine-nuts", name: "دانهٔ کاج", description: "دانه‌های برشته", price: 55000, image: "/images/pine-nuts.webp" },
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
    toppingIds: ["parmesan", "mushroom", "olives", "basil-tomato", "mozzarella", "zucchini", "sun-dried-tomato", "pine-nuts"],
  },
  {
    id: "pesto",
    name: "فوسیلی پستو",
    shape: "فوسیلی",
    description: "فوسیلی با پستوی ریحان تازه، پنیر پارمزان و کمی مغز پسته.",
    image: "/images/pesto.webp",
    minutes: 16,
    calories: 540,
    toppingIds: ["parmesan", "basil-tomato", "mushroom", "olives", "mozzarella", "zucchini", "sun-dried-tomato", "pine-nuts"],
  },
  {
    id: "pomodoro",
    name: "اسپاگتی پومودورو",
    shape: "اسپاگتی",
    description: "اسپاگتی با سس گوجهٔ آرام‌پز، روغن زیتون و ریحان تازه.",
    image: "/images/pomodoro.webp",
    minutes: 18,
    calories: 485,
    toppingIds: ["basil-tomato", "parmesan", "olives", "mushroom", "mozzarella", "zucchini", "sun-dried-tomato", "pine-nuts"],
  },
  {
    id: "arrabbiata",
    name: "پنه آرابیاتا",
    shape: "پنه",
    description: "پنه با سس گوجه، سیر و فلفل قرمز، با کمی جعفری تازه.",
    image: "/images/arrabbiata.webp",
    minutes: 17,
    calories: 510,
    toppingIds: ["mozzarella", "basil-tomato", "olives", "sun-dried-tomato", "parmesan", "mushroom", "zucchini", "pine-nuts"],
  },
  {
    id: "tagliatelle",
    name: "تالیاتله قارچ",
    shape: "تالیاتله",
    description: "تالیاتله با قارچ پورچینی، سس کره و آویشن.",
    image: "/images/tagliatelle.webp",
    minutes: 22,
    calories: 590,
    toppingIds: ["mushroom", "parmesan", "pine-nuts", "mozzarella", "zucchini", "olives", "sun-dried-tomato", "basil-tomato"],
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
  { id: "roma", name: "روما", menu: [{ dishId: "alfredo", price: 345000 }, { dishId: "pesto", price: 325000 }, { dishId: "pomodoro", price: 295000 }, { dishId: "arrabbiata", price: 315000 }, { dishId: "tagliatelle", price: 365000 }] },
  { id: "firenze", name: "فیرنزه", menu: [{ dishId: "pesto", price: 339000 }, { dishId: "alfredo", price: 359000 }, { dishId: "pomodoro", price: 305000 }, { dishId: "tagliatelle", price: 379000 }, { dishId: "arrabbiata", price: 325000 }] },
  { id: "napoli", name: "ناپولی", menu: [{ dishId: "pomodoro", price: 309000 }, { dishId: "pesto", price: 329000 }, { dishId: "alfredo", price: 349000 }, { dishId: "arrabbiata", price: 329000 }, { dishId: "tagliatelle", price: 369000 }] },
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
