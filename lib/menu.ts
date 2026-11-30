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

export const categories = [
  { id: "pasta", label: "پاستا", title: "پاستاهای رستوران", backdrop: "/images/italy/pasta.webp" },
  { id: "pizza", label: "پیتزا", title: "پیتزاهای رستوران", backdrop: "/images/italy/pizza.webp" },
  { id: "antipasti", label: "پیش‌غذا", title: "پیش‌غذاهای رستوران", backdrop: "/images/italy/antipasti.webp" },
  { id: "dessert", label: "دسر", title: "دسرهای رستوران", backdrop: "/images/italy/dessert.webp" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export function getCategory(id: CategoryId) {
  return categories.find((category) => category.id === id)!;
}

export const dishes = [
  {
    id: "alfredo",
    category: "pasta",
    taste: "کره‌ای و ملایم",
    suitable: "اگر سس کره‌ای و طعم پنیر را می‌پسندید، آلفردو انتخاب خوبی است.",
    history: "فتوچینی آلفردو با رستوران آلفردو دی‌للیو در رم شناخته شد.",
    name: "فتوچینی آلفردو",
    shape: "فتوچینی",
    description: "فتوچینی دست‌ساز با سس کره و پارمزان، فلفل سیاه تازه و چند برگ ریحان.",
    historySource: "https://www.unioncamere.gov.it/imprese-storiche/alfredo-alla-scrofa-srl",
    image: "/images/alfredo.webp",
    minutes: 20,
    calories: 620,
    toppingIds: ["parmesan", "mushroom", "olives", "basil-tomato", "mozzarella", "zucchini", "sun-dried-tomato", "pine-nuts"],
  },
  {
    id: "pesto",
    category: "pasta",
    taste: "سبز و معطر",
    suitable: "اگر عطر سبزی تازه را دوست دارید، ریحان طعم اصلی این پاستاست. برای سبزی بیشتر کدوی گریل‌شده را اضافه کنید.",
    history: "پستوی ریحان از چاشنی‌های سنتی جنوا در منطقهٔ لیگوریاست.",
    name: "فوسیلی پستو",
    shape: "فوسیلی",
    description: "فوسیلی با پستوی ریحان تازه، پنیر پارمزان و کمی مغز پسته.",
    historySource: "https://www.italia.it/en/liguria/things-to-do/pesto-genovese",
    image: "/images/pesto.webp",
    minutes: 16,
    calories: 540,
    toppingIds: ["parmesan", "basil-tomato", "mushroom", "olives", "mozzarella", "zucchini", "sun-dried-tomato", "pine-nuts"],
  },
  {
    id: "pomodoro",
    category: "pasta",
    taste: "گوجه‌ای و سبک‌تر",
    suitable: "اگر گوجه و طعم ملایم می‌پسندید، این غذا یکی از گزینه‌های کم‌کالری‌تر منوی پاستاست.",
    history: "ونچنتسو کورادو در نوشته‌هایش دربارهٔ ناپل از گوجه به‌عنوان چاشنی ماکارونی یاد کرد.",
    name: "اسپاگتی پومودورو",
    shape: "اسپاگتی",
    description: "اسپاگتی با سس گوجهٔ آرام‌پز، روغن زیتون و ریحان تازه.",
    historySource: "https://www.pizzanapoletana.org/public/press/Regolamento%20Eu%20Pizza%20napoletana%20STG%20UK.pdf",
    image: "/images/pomodoro.webp",
    minutes: 18,
    calories: 485,
    toppingIds: ["basil-tomato", "parmesan", "olives", "mushroom", "mozzarella", "zucchini", "sun-dried-tomato", "pine-nuts"],
  },
  {
    id: "arrabbiata",
    category: "pasta",
    taste: "تند و گوجه‌ای",
    suitable: "اگر تندی محسوس دوست دارید، فلفل قرمز در این پاستا طعم شاخصی دارد.",
    history: "آرابیاتا از پاستاهای رم است و نامش در ایتالیایی به معنی «عصبانی» است.",
    name: "پنه آرابیاتا",
    shape: "پنه",
    description: "پنه با سس گوجه، سیر و فلفل قرمز، با کمی جعفری تازه.",
    historySource: "https://www.turismoroma.it/it/page/penne-allarrabbiata",
    image: "/images/arrabbiata.webp",
    minutes: 17,
    calories: 510,
    toppingIds: ["mozzarella", "basil-tomato", "olives", "sun-dried-tomato", "parmesan", "mushroom", "zucchini", "pine-nuts"],
  },
  {
    id: "tagliatelle",
    category: "pasta",
    taste: "قارچی و کره‌ای",
    suitable: "اگر طعم قارچ و عطر آویشن را می‌پسندید، این پاستای کره‌ای انتخاب خوبی است.",
    history: "تالیاتله، پاستای نواری و تخم‌مرغی، با سنت آشپزی بولونیا پیوند دارد.",
    name: "تالیاتله قارچ",
    shape: "تالیاتله",
    description: "تالیاتله با قارچ پورچینی، سس کره و آویشن.",
    historySource: "https://www.bolognawelcome.com/it/altro/ricette-e-prodotti-tipici/tagliatelle-al-ragu",
    image: "/images/tagliatelle.webp",
    minutes: 22,
    calories: 590,
    toppingIds: ["mushroom", "parmesan", "pine-nuts", "mozzarella", "zucchini", "olives", "sun-dried-tomato", "basil-tomato"],
  },
  {
    id: "margherita",
    category: "pizza",
    name: "پیتزا مارگاریتا",
    shape: "مارگاریتا",
    description: "خمیر ناپلی با سس گوجه، موزارلا و ریحان تازه.",
    taste: "ملایم و پنیری",
    suitable: "اگر پیتزای ساده با پنیر و عطر ریحان را ترجیح می‌دهید، مارگاریتا انتخاب خوبی است.",
    history: "مارگاریتا یکی از دو پیتزای کلاسیک ناپلی است.",
    historySource: "https://www.pizzanapoletana.org/en/decalogo",
    image: "/images/margherita.webp",
    minutes: 15,
    calories: 590,
    toppingIds: ["mozzarella", "mushroom", "olives", "zucchini", "sun-dried-tomato", "basil-tomato"],
  },
  {
    id: "marinara",
    category: "pizza",
    name: "پیتزا مارینارا",
    shape: "مارینارا",
    description: "پیتزای ناپلی با گوجه، سیر، اورگانو و روغن زیتون.",
    taste: "سیری و بدون پنیر",
    suitable: "اگر عطر سیر و اورگانو را دوست دارید، مارینارا در ترکیب پایه پنیر ندارد.",
    history: "مارینارا، همراه مارگاریتا، از شکل‌های سنتی پیتزا در ناپل است.",
    historySource: "https://www.italia.it/en/campania/naples/things-to-do/pizza",
    image: "/images/marinara.webp",
    minutes: 14,
    calories: 480,
    toppingIds: ["olives", "basil-tomato", "zucchini", "sun-dried-tomato", "mushroom"],
  },
  {
    id: "caprese",
    category: "antipasti",
    name: "سالاد کاپره‌زه",
    shape: "کاپره‌زه",
    description: "برش‌های گوجه، موزارلای تازه، ریحان و روغن زیتون.",
    taste: "تازه و سبک",
    suitable: "اگر پیش‌غذای خنک و سبزی تازه می‌خواهید، گوجه و ریحان در این سالاد حضور پررنگی دارند.",
    history: "نام کاپره‌زه به جزیرهٔ کاپری در جنوب ایتالیا اشاره دارد.",
    historySource: "https://www.treccani.it/vocabolario/caprese/",
    image: "/images/caprese.webp",
    minutes: 8,
    calories: 270,
    toppingIds: [],
  },
  {
    id: "bruschetta",
    category: "antipasti",
    name: "بروسکتای گوجه",
    shape: "بروسکتا",
    description: "نان برشته با گوجهٔ خردشده، سیر، ریحان و روغن زیتون.",
    taste: "ترد و گوجه‌ای",
    suitable: "اگر پیش‌غذای ترد و طعم گوجهٔ تازه را می‌پسندید، بروسکتا برای شروع مناسب است.",
    history: "نان برشته و روغن زیتون پایهٔ بروسکتای سنتی ایتالیاست.",
    historySource: "https://www.italia.it/en/abruzzo/things-to-do/abruzzo-food-products-and-dishes-the-guide",
    image: "/images/bruschetta.webp",
    minutes: 10,
    calories: 230,
    toppingIds: [],
  },
  {
    id: "tiramisu",
    category: "dessert",
    name: "تیرامیسو",
    shape: "تیرامیسو",
    description: "بیسکویت آغشته به قهوه، کرم ماسکارپونه و پودر کاکائو.",
    taste: "قهوه‌ای و کاکائویی",
    suitable: "اگر قهوه و تلخی ملایم کاکائو را کنار شیرینی دوست دارید، تیرامیسو انتخاب خوبی است.",
    history: "تیرامیسوی کلاسیک با شهر ترویزو در شمال ایتالیا پیوند دارد.",
    historySource: "https://www.lebeccherietiramisu.it/en/press-and-awards",
    image: "/images/tiramisu.webp",
    minutes: 6,
    calories: 420,
    toppingIds: [],
  },
  {
    id: "panna-cotta",
    category: "dessert",
    name: "پاناکوتای وانیلی",
    shape: "پاناکوتا",
    description: "دسر خامه‌ای وانیلی با سس توت‌های قرمز.",
    taste: "وانیلی و میوه‌ای",
    suitable: "اگر دسر خنک با بافت نرم و کمی ترشی میوه می‌پسندید، پاناکوتا مناسب سلیقه‌تان است.",
    history: "پاناکوتا، به معنی «خامهٔ پخته»، از دسرهای سنتی پیمونت است.",
    historySource: "https://www.piemonteagri.it/qualita/it/prodotti/paste-e-dolci/scheda/334-panna-cotta",
    image: "/images/panna-cotta.webp",
    minutes: 6,
    calories: 325,
    toppingIds: [],
  },
] as const satisfies ReadonlyArray<{
  id: string;
  category: CategoryId;
  name: string;
  shape: string;
  taste: string;
  suitable: string;
  history: string;
  historySource: string;
  description: string;
  image: string;
  minutes: number;
  calories: number;
  toppingIds: readonly ToppingId[];
}>;

export type Dish = (typeof dishes)[number];

const traditionalDishes = [
  { dishId: "margherita", price: 389000 },
  { dishId: "marinara", price: 329000 },
  { dishId: "caprese", price: 195000 },
  { dishId: "bruschetta", price: 175000 },
  { dishId: "tiramisu", price: 225000 },
  { dishId: "panna-cotta", price: 195000 },
] as const;

type Restaurant = {
  id: string;
  name: string;
  menu: readonly { dishId: Dish["id"]; price: number }[];
};

export const restaurants = [
  { id: "roma", name: "روما", menu: [{ dishId: "alfredo", price: 345000 }, { dishId: "pesto", price: 325000 }, { dishId: "pomodoro", price: 295000 }, { dishId: "arrabbiata", price: 315000 }, { dishId: "tagliatelle", price: 365000 }, ...traditionalDishes] },
  { id: "firenze", name: "فیرنزه", menu: [{ dishId: "pesto", price: 339000 }, { dishId: "alfredo", price: 359000 }, { dishId: "pomodoro", price: 305000 }, { dishId: "tagliatelle", price: 379000 }, { dishId: "arrabbiata", price: 325000 }, ...traditionalDishes] },
  { id: "napoli", name: "ناپولی", menu: [{ dishId: "pomodoro", price: 309000 }, { dishId: "pesto", price: 329000 }, { dishId: "alfredo", price: 349000 }, { dishId: "arrabbiata", price: 329000 }, { dishId: "tagliatelle", price: 369000 }, ...traditionalDishes] },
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
