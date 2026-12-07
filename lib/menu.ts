import { italianDrinks } from "./italian-drinks";
import { italianPizzas } from "./italian-pizzas";
import { expandedDishes } from "./menu-expansion";

export const toppings = [
  { id: "parmesan", name: "پارمزان", description: "پنیر رنده‌شده", price: 61000, image: "/images/parmesan.webp" },
  { id: "mushroom", name: "قارچ", description: "تفت‌داده‌شده", price: 53000, image: "/images/mushroom.webp" },
  { id: "basil-tomato", name: "گوجه و ریحان", description: "گوجه گیلاسی برشته", price: 43000, image: "/images/basil-tomato.webp" },
  { id: "olives", name: "زیتون سیاه", description: "حلقه‌شده", price: 39000, image: "/images/olives.webp" },
  { id: "mozzarella", name: "موزارلا", description: "تکه‌های پنیر تازه", price: 66000, image: "/images/mozzarella.webp" },
  { id: "zucchini", name: "کدوی گریل‌شده", description: "برش‌های کدوی سبز", price: 47000, image: "/images/zucchini.webp" },
  { id: "sun-dried-tomato", name: "گوجهٔ خشک", description: "ورقه‌های گوجهٔ آفتاب‌خشک", price: 51000, image: "/images/sun-dried-tomato.webp" },
  { id: "pine-nuts", name: "دانهٔ کاج", description: "دانه‌های برشته", price: 74000, image: "/images/pine-nuts.webp" },
  { id: "mint", name: "نعناع تازه", description: "چند برگ معطر", price: 24000, image: "/images/toppings/mint.webp" },
  { id: "lemon", name: "لیمو اضافه", description: "برش‌های تازهٔ لیمو", price: 28000, image: "/images/toppings/lemon.webp" },
  { id: "dark-chocolate", name: "شکلات تلخ", description: "تراشه‌های شکلات", price: 45000, image: "/images/toppings/dark-chocolate.webp" },
  { id: "pistachio", name: "خرده‌پسته", description: "پستهٔ ترد و خردشده", price: 59000, image: "/images/toppings/pistachio.webp" },
  { id: "cream", name: "خامهٔ زده‌شده", description: "یک قاشق خامهٔ سبک", price: 42000, image: "/images/toppings/cream.webp" },
] as const;

export type Topping = (typeof toppings)[number];
export type ToppingId = Topping["id"];

export const categories = [
  { id: "pasta", label: "پاستا", title: "پاستاهای", city: "بولونیا", cityImage: "/images/cities/pasta.webp" },
  { id: "pizza", label: "پیتزا", title: "پیتزاهای", city: "ناپل", cityImage: "/images/cities/pizza.webp" },
  { id: "risotto", label: "ریزوتو", title: "ریزوتوهای", city: "میلان", cityImage: "/images/catalog/cities/milan.webp" },
  { id: "mains", label: "غذای اصلی", title: "غذاهای اصلی", city: "پالرمو", cityImage: "/images/catalog/cities/palermo.webp" },
  { id: "antipasti", label: "پیش‌غذا", title: "پیش‌غذاهای", city: "کاپری", cityImage: "/images/cities/antipasti.webp" },
  { id: "soups", label: "سوپ", title: "سوپ‌های", city: "فلورانس", cityImage: "/images/catalog/cities/florence.webp" },
  { id: "sides", label: "سالاد و کنارغذا", title: "سالاد و کنارغذاهای", city: "کاتانیا", cityImage: "/images/catalog/cities/catania.webp" },
  { id: "bread", label: "نان ایتالیایی", title: "نان‌های ایتالیاییِ", city: "تورین", cityImage: "/images/catalog/cities/turin.webp" },
  { id: "dessert", label: "دسر", title: "دسرهای", city: "ترویزو", cityImage: "/images/cities/dessert.webp" },
  { id: "drinks", label: "نوشیدنی", title: "نوشیدنی‌های", city: "تریسته", cityImage: "/images/cities/drinks.webp" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export function getCategory(id: CategoryId) {
  return categories.find((category) => category.id === id)!;
}

export const dishPreferences = [
  { id: "spicy", label: "تند" },
  { id: "herbal", label: "سبزی و ریحان" },
  { id: "grilled-vegetables", label: "سبزیجات گریل‌شده" },
  { id: "lower-energy", label: "کم‌انرژی‌تر" },
  { id: "no-cheese", label: "بدون پنیر در دستور پایه" },
  { id: "coffee", label: "قهوه‌ای" },
  { id: "fruit", label: "میوه‌ای" },
  { id: "hot", label: "گرم" },
  { id: "cold", label: "سرد" },
  { id: "sparkling", label: "گازدار" },
  { id: "caffeine-free", label: "بدون کافئین در دستور پایه" },
] as const;

export type DishPreference = (typeof dishPreferences)[number]["id"];

export const menuSorts = [
  { id: "menu", label: "ترتیب منو" },
  { id: "price-up", label: "ارزان‌تر اول" },
  { id: "price-down", label: "گران‌تر اول" },
  { id: "quick", label: "آماده‌سازی سریع‌تر" },
] as const;

export type MenuSort = (typeof menuSorts)[number]["id"];

export const dishes = [
  {
    id: "alfredo",
    preferences: [],
    category: "pasta",
    taste: "کره‌ای و ملایم",
    suitable: "اگر سس کره‌ای و طعم پنیر را می‌پسندید، آلفردو انتخاب خوبی است.",
    history: "اسم آلفردو از آشپزی میاد که این فتوچینی رو توی رستورانش در رم معروف کرد.",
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
    preferences: ["herbal"],
    category: "pasta",
    taste: "سبز و معطر",
    suitable: "اگر عطر سبزی تازه را دوست دارید، ریحان طعم اصلی این پاستاست. برای سبزی بیشتر کدوی گریل‌شده را اضافه کنید.",
    history: "این سس ریحونی از جنوا میاد. اونجا پستو از اون چاشنی‌هاییه که با پاستا حسابی می‌چسبه.",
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
    preferences: ["lower-energy", "no-cheese", "herbal"],
    category: "pasta",
    taste: "گوجه‌ای و سبک‌تر",
    suitable: "اگر گوجه و طعم ملایم می‌پسندید، این غذا یکی از گزینه‌های کم‌کالری‌تر منوی پاستاست.",
    history: "توی نوشته‌های قدیمی آشپزی ناپل هم می‌شه ردِ گوجه روی ماکارونی رو پیدا کرد.",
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
    preferences: ["spicy", "no-cheese"],
    category: "pasta",
    taste: "تند و گوجه‌ای",
    suitable: "اگر تندی محسوس دوست دارید، فلفل قرمز در این پاستا طعم شاخصی دارد.",
    history: "آرابیاتا توی ایتالیایی یعنی «عصبانی». با اولین لقمهٔ تندش می‌فهمی چرا!",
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
    preferences: [],
    category: "pasta",
    taste: "قارچی و کره‌ای",
    suitable: "اگر طعم قارچ و عطر آویشن را می‌پسندید، این پاستای کره‌ای انتخاب خوبی است.",
    history: "تالیاتله همون پاستای نواری و تخم‌مرغیه که توی آشپزی بولونیا زیاد می‌بینی.",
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
    preferences: ["herbal"],
    category: "pizza",
    name: "پیتزا مارگاریتا",
    shape: "مارگاریتا",
    description: "خمیر ناپلی با سس گوجه، موزارلا و ریحان تازه.",
    taste: "ملایم و پنیری",
    suitable: "اگر پیتزای ساده با پنیر و عطر ریحان را ترجیح می‌دهید، مارگاریتا انتخاب خوبی است.",
    history: "گوجه، موزارلا و ریحان سه‌تایی‌ان که مارگاریتا رو به یکی از پیتزاهای کلاسیک ناپل تبدیل کردن.",
    historySource: "https://www.pizzanapoletana.org/en/decalogo",
    image: "/images/margherita.webp",
    minutes: 15,
    calories: 590,
    toppingIds: ["mozzarella", "mushroom", "olives", "zucchini", "sun-dried-tomato", "basil-tomato"],
  },
  {
    id: "marinara",
    preferences: ["lower-energy", "no-cheese"],
    category: "pizza",
    name: "پیتزا مارینارا",
    shape: "مارینارا",
    description: "پیتزای ناپلی با گوجه، سیر، اورگانو و روغن زیتون.",
    taste: "سیری و بدون پنیر",
    suitable: "اگر عطر سیر و اورگانو را دوست دارید، مارینارا در ترکیب پایه پنیر ندارد.",
    history: "مارینارا از پیتزاهای قدیمی ناپله. سیر و اورگانو همون عطر آشنای این پیتزا رو می‌سازن.",
    historySource: "https://www.italia.it/en/campania/naples/things-to-do/pizza",
    image: "/images/marinara.webp",
    minutes: 14,
    calories: 480,
    toppingIds: ["olives", "basil-tomato", "zucchini", "sun-dried-tomato", "mushroom"],
  },
  ...italianPizzas,
  {
    id: "caprese",
    preferences: ["herbal"],
    category: "antipasti",
    name: "سالاد کاپره‌زه",
    shape: "کاپره‌زه",
    description: "برش‌های گوجه، موزارلای تازه، ریحان و روغن زیتون.",
    taste: "تازه و سبک",
    suitable: "اگر پیش‌غذای خنک و سبزی تازه می‌خواهید، گوجه و ریحان در این سالاد حضور پررنگی دارند.",
    history: "اسم کاپره‌زه از جزیرهٔ کاپری میاد. همون سالاد سادهٔ گوجه، موزارلا و ریحون.",
    historySource: "https://www.treccani.it/vocabolario/caprese/",
    image: "/images/caprese.webp",
    minutes: 8,
    calories: 270,
    toppingIds: [],
  },
  {
    id: "bruschetta",
    preferences: ["lower-energy", "no-cheese", "herbal"],
    category: "antipasti",
    name: "بروسکتای گوجه",
    shape: "بروسکتا",
    description: "نان برشته با گوجهٔ خردشده، سیر، ریحان و روغن زیتون.",
    taste: "ترد و گوجه‌ای",
    suitable: "اگر پیش‌غذای ترد و طعم گوجهٔ تازه را می‌پسندید، بروسکتا برای شروع مناسب است.",
    history: "بروسکتا از نون برشته و روغن زیتون شروع می‌شه. گوجه و ریحون، ترکیب این مدلش رو کامل می‌کنن.",
    historySource: "https://www.italia.it/en/abruzzo/things-to-do/abruzzo-food-products-and-dishes-the-guide",
    image: "/images/bruschetta.webp",
    minutes: 10,
    calories: 230,
    toppingIds: [],
  },
  {
    id: "tiramisu",
    preferences: ["coffee"],
    category: "dessert",
    name: "تیرامیسو",
    shape: "تیرامیسو",
    description: "بیسکویت آغشته به قهوه، کرم ماسکارپونه و پودر کاکائو.",
    taste: "قهوه‌ای و کاکائویی",
    suitable: "اگر قهوه و تلخی ملایم کاکائو را کنار شیرینی دوست دارید، تیرامیسو انتخاب خوبی است.",
    history: "توی ترویزو، تیرامیسو رو با قهوه، ماسکارپونه و بیسکویت لایه‌لایه درست می‌کنن.",
    historySource: "https://www.lebeccherietiramisu.it/en/press-and-awards",
    image: "/images/tiramisu.webp",
    minutes: 6,
    calories: 420,
    toppingIds: ["dark-chocolate", "pistachio", "cream"],
  },
  {
    id: "panna-cotta",
    preferences: ["fruit", "lower-energy"],
    category: "dessert",
    name: "پاناکوتای وانیلی",
    shape: "پاناکوتا",
    description: "دسر خامه‌ای وانیلی با سس توت‌های قرمز.",
    taste: "وانیلی و میوه‌ای",
    suitable: "اگر دسر خنک با بافت نرم و کمی ترشی میوه می‌پسندید، پاناکوتا مناسب سلیقه‌تان است.",
    history: "پاناکوتا یعنی «خامهٔ پخته». این دسر نرم و خنک از قدیمی‌های منطقهٔ پیمونته.",
    historySource: "https://www.piemonteagri.it/qualita/it/prodotti/paste-e-dolci/scheda/334-panna-cotta",
    image: "/images/panna-cotta.webp",
    minutes: 6,
    calories: 325,
    toppingIds: ["pistachio", "dark-chocolate", "cream"],
  },
  {
    id: "cannoli",
    preferences: [],
    category: "dessert",
    name: "کانولی سیسیلی",
    shape: "کانولی",
    description: "دو شیرینی ترد با کرم ریکوتا و خرده‌پسته.",
    taste: "ترد و پنیری",
    suitable: "اگه ترکیب یه پوستهٔ ترد با کرم نرم دوست داری، کانولی رو امتحان کن.",
    history: "کانولی یکی از شیرینی‌های معروف سیسیله. خمیر تردش رو لوله می‌کنن و وسطش رو با کرم ریکوتا پر می‌کنن.",
    historySource: "https://www.italia.it/en/sicily/catania/guide-history-facts",
    image: "/images/cannoli.webp",
    minutes: 7,
    calories: 360,
    toppingIds: ["pistachio", "dark-chocolate"],
  },
  {
    id: "affogato",
    preferences: ["coffee"],
    category: "dessert",
    name: "آفوگاتو",
    shape: "آفوگاتو",
    description: "یک اسکوپ جلاتوی وانیلی با اسپرسوی داغ.",
    taste: "قهوه‌ای و تلخ‌وشیرین",
    suitable: "اگه هم قهوه می‌خوای و هم یه دسر کوچیک، آفوگاتو هر دو رو با هم داره.",
    history: "آفوگاتو یعنی «غرق‌شده». اسمش هم از همون شات اسپرسویی میاد که روی جلاتو می‌ریزن.",
    historySource: "https://www.lavazzausa.com/en/recipes-and-coffee-hacks/italian-style-coffee-history-types-culture",
    image: "/images/affogato.webp",
    minutes: 5,
    calories: 190,
    toppingIds: ["dark-chocolate", "pistachio", "cream"],
  },
  {
    id: "gelato-pistachio",
    preferences: [],
    category: "dessert",
    name: "جلاتو پسته",
    shape: "جلاتو پسته",
    description: "دو اسکوپ بستنی ایتالیایی پسته‌ای با خرده‌پسته.",
    taste: "خنک و آجیلی",
    suitable: "برای وقتی که بعد غذا یه دسر خنک با مزهٔ پسته می‌خوای.",
    history: "توی سیسیل پسته حسابی طرفدار داره. توی شهر برونته حتی بهش می‌گن «طلای سبز».",
    historySource: "https://www.italia.it/en/sicily/catania/bronte/things-to-do/pistachio-bronte",
    image: "/images/gelato-pistachio.webp",
    minutes: 5,
    calories: 255,
    toppingIds: ["pistachio", "dark-chocolate", "cream"],
  },
  {
    id: "espresso",
    preferences: ["hot", "coffee", "lower-energy"],
    category: "drinks",
    name: "اسپرسو ایتالیایی",
    shape: "اسپرسو",
    description: "یک شات اسپرسوی غلیظ با کرمای طلایی.",
    taste: "گرم، پرعطر و غلیظ",
    suitable: "اگه قهوهٔ کوتاه و تلخ رو دوست داری، یه شات اسپرسو انتخاب خوبیه.",
    history: "اگه توی تریسته اسپرسو بخوای، توی بعضی کافه‌ها بهش می‌گن «نِرو».",
    historySource: "https://www.turismofvg.it/code/20195/Trieste",
    image: "/images/espresso.webp",
    minutes: 3,
    calories: 5,
    toppingIds: ["cream", "dark-chocolate"],
  },
  {
    id: "cappuccino",
    preferences: ["hot", "coffee"],
    category: "drinks",
    name: "کاپوچینو",
    shape: "کاپوچینو",
    description: "اسپرسو با شیر گرم و کف شیر.",
    taste: "گرم و شیری",
    suitable: "اگه مزهٔ قهوه رو با شیر و کف نرم دوست داری، کاپوچینو به سلیقه‌ات می‌خوره.",
    history: "توی ایتالیا کاپوچینو بیشتر یه نوشیدنی صبحونه‌ست. خیلی‌ها کنار یه شیرینی می‌خورنش.",
    historySource: "https://www.lavazzausa.com/en/recipes-and-coffee-hacks/italian-style-coffee-history-types-culture",
    image: "/images/cappuccino.webp",
    minutes: 5,
    calories: 105,
    toppingIds: ["dark-chocolate", "cream"],
  },
  {
    id: "limonata",
    preferences: ["cold", "fruit", "sparkling", "caffeine-free"],
    category: "drinks",
    name: "لیموناتای سیسیلی",
    shape: "لیموناتا",
    description: "نوشیدنی لیمویی گازدار با یخ و برش لیمو، به سبک سیسیلی.",
    taste: "سرد، گازدار و ترش‌وشیرین",
    suitable: "برای وقتی که نوشیدنی خنک و لیمویی می‌خوای.",
    history: "لیموناتا از اون نوشیدنی‌های گازدار ایتالیاست که بعضی دستورهاش رو با لیموی سیسیل درست می‌کنن.",
    historySource: "https://www.sanpellegrino.com/us/sparkling-drinks/brand/origin",
    image: "/images/limonata.webp",
    minutes: 4,
    calories: 115,
    toppingIds: ["lemon", "mint"],
  },
  {
    id: "chinotto",
    preferences: ["cold", "fruit", "sparkling", "caffeine-free"],
    category: "drinks",
    name: "کینوتو",
    shape: "کینوتو",
    description: "نوشابهٔ گازدار ایتالیایی با عصارهٔ مرکبات کینوتو و یخ.",
    taste: "سرد، گازدار و تلخ‌وشیرین",
    suitable: "اگه نوشابه‌ات رو با کمی تلخی مرکبات دوست داری، کینوتو مزهٔ متفاوتی داره.",
    history: "کینوتو هم اسم نوشابه‌ست، هم اسم اون مرکبات تلخی که مزهٔ اصلیش رو می‌سازه.",
    historySource: "https://www.sanpellegrino.com/beverages/chinotto",
    image: "/images/chinotto.webp",
    minutes: 4,
    calories: 125,
    toppingIds: ["lemon", "mint"],
  },
  ...italianDrinks,
  ...expandedDishes,
] as const satisfies ReadonlyArray<{
  id: string;
  category: CategoryId;
  preferences: readonly DishPreference[];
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
export type StoryArchiveDish = Exclude<Dish, (typeof expandedDishes)[number]>;

const traditionalDishes = [
  { dishId: "margherita", price: 535000 },
  { dishId: "marinara", price: 455000 },
  ...italianPizzas.map(({ id: dishId, price }) => ({ dishId, price })),
  { dishId: "caprese", price: 270000 },
  { dishId: "bruschetta", price: 240000 },
  { dishId: "tiramisu", price: 310000 },
  { dishId: "panna-cotta", price: 270000 },
  { dishId: "cannoli", price: 285000 },
  { dishId: "affogato", price: 260000 },
  { dishId: "gelato-pistachio", price: 245000 },
  { dishId: "espresso", price: 125000 },
  { dishId: "cappuccino", price: 175000 },
  { dishId: "limonata", price: 185000 },
  { dishId: "chinotto", price: 205000 },
  ...italianDrinks.map(({ id: dishId, price }) => ({ dishId, price })),
] as const;

export const restaurantId = "roma";

export const restaurantMenu = [
  { dishId: "alfredo", price: 475000 },
  { dishId: "pesto", price: 450000 },
  { dishId: "pomodoro", price: 405000 },
  { dishId: "arrabbiata", price: 435000 },
  { dishId: "tagliatelle", price: 505000 },
  ...traditionalDishes,
  ...expandedDishes.map(({ id: dishId, price }) => ({ dishId, price })),
] as const satisfies readonly { dishId: Dish["id"]; price: number }[];

// These IDs remain valid on stored receipts and older checkout requests.
const restaurantIds = [restaurantId, "firenze", "napoli"] as const;

export const archivedRestaurantNames = {
  roma: "روما",
  firenze: "فیرنزه",
  napoli: "ناپولی",
} satisfies Record<(typeof restaurantIds)[number], string>;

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
  restaurantId: (typeof restaurantIds)[number];
  dishId: Dish["id"];
  toppingIds: ToppingId[];
  quantity: number;
};

export function cartLineKey(line: Omit<CartLine, "quantity">) {
  return [line.restaurantId, line.dishId, ...line.toppingIds].join("/");
}

export function cartLinePrice(line: CartLine) {
  const basePrice = restaurantMenu.find(({ dishId }) => dishId === line.dishId)!.price;
  return basePrice + getToppings(line.toppingIds).reduce((total, topping) => total + topping.price, 0);
}

export function restoreCart(raw: string | null, canonicalRestaurant?: typeof restaurantId): CartLine[] {
  if (!raw) return [];
  try {
    const lines: unknown = JSON.parse(raw);
    if (!Array.isArray(lines)) return [];
    const restored = new Map<string, CartLine>();
    for (const line of lines) {
      const restaurant = restaurantIds.find((id) => id === line?.restaurantId);
      const dish = dishes.find(({ id }) => id === line?.dishId);
      const menuEntry = restaurantMenu.find(({ dishId }) => dishId === dish?.id);
      if (!restaurant || !dish || !menuEntry || !Number.isSafeInteger(line.quantity) || line.quantity <= 0) continue;

      const toppingIds = Array.isArray(line.toppingIds)
        ? toppings.filter(({ id }) => line.toppingIds.includes(id) && (dish.toppingIds as readonly ToppingId[]).includes(id)).map(({ id }) => id)
        : [];
      const item = { restaurantId: canonicalRestaurant ?? restaurant, dishId: dish.id, toppingIds };
      const key = cartLineKey(item);
      const quantity = (restored.get(key)?.quantity ?? 0) + line.quantity;
      if (Number.isSafeInteger(quantity)) restored.set(key, { ...item, quantity });
    }
    return [...restored.values()];
  } catch {
    return [];
  }
}
