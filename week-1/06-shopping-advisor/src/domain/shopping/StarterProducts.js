export const STORE_CURRENCY = "INR";

/**
 * Fictional store product catalogue (prices in INR).
 */
export const STARTER_PRODUCTS = Object.freeze([
  Object.freeze({
    id: 1,
    name: "Lenovo IdeaPad",
    category: "laptop",
    price: 45000,
    stock: 8,
    ram: "8GB",
  }),
  Object.freeze({
    id: 2,
    name: "ASUS Vivobook",
    category: "laptop",
    price: 55000,
    stock: 5,
    ram: "16GB",
  }),
  Object.freeze({
    id: 3,
    name: "MacBook Air",
    category: "laptop",
    price: 90000,
    stock: 3,
    ram: "16GB",
  }),
  Object.freeze({
    id: 4,
    name: "Dell Inspiron",
    category: "laptop",
    price: 60000,
    stock: 0,
    ram: "16GB",
  }),
  Object.freeze({
    id: 5,
    name: "Logitech Mouse",
    category: "accessories",
    price: 1500,
    stock: 20,
  }),
  Object.freeze({
    id: 6,
    name: "Mechanical Keyboard",
    category: "accessories",
    price: 3500,
    stock: 12,
  }),
]);

/**
 * Parses a RAM string such as "16GB" into numeric GB once at load time.
 *
 * @param {string | undefined} rawRam
 * @returns {number | null}
 */
export function parseRamGB(rawRam) {
  if (typeof rawRam !== "string") {
    return null;
  }
  const match = rawRam.trim().match(/^(\d+(?:\.\d+)?)\s*gb$/i);
  if (!match) {
    return null;
  }
  const value = Number(match[1]);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Builds normalized product indexes in a single O(n) pass.
 *
 * @param {readonly Array<{ id: number, name: string, category: string, price: number, stock: number, ram?: string }>} rawProducts
 */
export function buildProductIndexes(rawProducts) {
  const productsByName = new Map();
  const productsByCategory = new Map();
  const normalizedProducts = [];

  for (const item of rawProducts) {
    const normalized = Object.freeze({
      id: item.id,
      name: item.name,
      category: item.category,
      price: item.price,
      currency: STORE_CURRENCY,
      stock: item.stock,
      inStock: item.stock > 0,
      ...(item.ram !== undefined ? { ram: item.ram } : {}),
      ramGB: parseRamGB(item.ram),
    });

    normalizedProducts.push(normalized);
    productsByName.set(item.name.trim().toLowerCase(), normalized);

    const categoryKey = item.category.trim().toLowerCase();
    const bucket = productsByCategory.get(categoryKey);
    if (bucket) {
      bucket.push(normalized);
    } else {
      productsByCategory.set(categoryKey, [normalized]);
    }
  }

  for (const [key, list] of productsByCategory.entries()) {
    productsByCategory.set(key, Object.freeze(list));
  }

  return {
    products: Object.freeze(normalizedProducts),
    productsByName,
    productsByCategory,
    availableCategories: Object.freeze(Array.from(productsByCategory.keys())),
  };
}
