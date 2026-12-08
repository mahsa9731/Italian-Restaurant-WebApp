import type { D1Database } from "@cloudflare/workers-types";
import { categories, dishes, restaurantMenu, toppings, type CartLine } from "../lib/menu";

// Increment when any dish, price, category, or add-on in the published menu changes.
const revision = 3;
const catalog = {
  revision,
  categories,
  dishes: restaurantMenu.map(({ dishId, price }) => {
    const dish = dishes.find(({ id }) => id === dishId)!;
    return { ...dish, price };
  }),
  toppings,
};

type Catalog = typeof catalog;

export async function loadCatalog(db: D1Database): Promise<Catalog> {
  const latest = () => db.prepare("SELECT revision, catalog_json FROM menu_catalog ORDER BY revision DESC LIMIT 1")
    .first<{ revision: number; catalog_json: string }>();

  const stored = await latest();
  if (stored && stored.revision >= revision) return JSON.parse(stored.catalog_json) as Catalog;

  // Publishing a revision is safe across concurrent requests. Older Workers never replace newer rows.
  await db.prepare("INSERT INTO menu_catalog (revision, catalog_json, created_at) VALUES (?, ?, ?) " +
    "ON CONFLICT(revision) DO NOTHING")
    .bind(revision, JSON.stringify(catalog), Date.now()).run();
  const published = await latest();
  if (!published) throw new Error("Missing published menu catalog");
  return JSON.parse(published.catalog_json) as Catalog;
}

export async function priceCart(db: D1Database, lines: CartLine[]) {
  const catalog = await loadCatalog(db);
  const dishes = new Map(catalog.dishes.map((dish) => [dish.id, dish]));
  const toppings = new Map<string, number>(catalog.toppings.map(({ id, price }) => [id, price]));
  const unitPrices: number[] = [];
  let subtotal = 0;
  let preparationMinutes = 0;

  for (const line of lines) {
    const dish = dishes.get(line.dishId);
    if (!dish) return null;
    const allowed: readonly string[] = dish.toppingIds;
    let unitPrice = dish.price;
    for (const id of line.toppingIds) {
      const price = toppings.get(id);
      if (price === undefined || !allowed.includes(id)) return null;
      unitPrice += price;
    }
    unitPrices.push(unitPrice);
    subtotal += unitPrice * line.quantity;
    preparationMinutes = Math.max(preparationMinutes, dish.minutes);
  }
  return { unitPrices, subtotal, preparationMinutes };
}
