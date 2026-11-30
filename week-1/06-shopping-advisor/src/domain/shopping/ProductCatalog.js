import {
  buildProductIndexes,
  parseRamGB,
  STARTER_PRODUCTS,
  STORE_CURRENCY,
} from "./StarterProducts.js";

export { parseRamGB, STARTER_PRODUCTS };

/**
 * Pre-indexed immutable store catalogue supporting O(1) exact and category lookups.
 */
class ProductCatalog {
  /**
   * @param {readonly Array<{ id: number, name: string, category: string, price: number, stock: number, ram?: string }>} [rawProducts=STARTER_PRODUCTS]
   */
  constructor(rawProducts = STARTER_PRODUCTS) {
    const indexes = buildProductIndexes(rawProducts);
    this.products = indexes.products;
    this.productsByName = indexes.productsByName;
    this.productsByCategory = indexes.productsByCategory;
    this.availableCategories = indexes.availableCategories;
  }

  /**
   * Resolves a product by exact name, else by a single partial match.
   * Several partial matches (e.g. "book") are ambiguous and returned as candidates instead of guessed.
   *
   * @param {string} rawName
   * @returns {{ product: object | null, candidates: string[] }}
   */
  findProductRecord(rawName) {
    if (typeof rawName !== "string" || !rawName.trim()) {
      return { product: null, candidates: [] };
    }

    const query = rawName.trim().toLowerCase();
    const exact = this.productsByName.get(query);
    if (exact) {
      return { product: exact, candidates: [] };
    }

    const partialMatches = [];
    for (const [key, product] of this.productsByName.entries()) {
      if (key.includes(query) || query.includes(key)) {
        partialMatches.push(product);
      }
    }

    if (partialMatches.length === 1) {
      return { product: partialMatches[0], candidates: [] };
    }
    return { product: null, candidates: partialMatches.map((product) => product.name) };
  }

  /**
   * Looks up a product in the internal store catalogue.
   *
   * @param {string} productName
   */
  searchProduct(productName) {
    const requestedProduct = typeof productName === "string" ? productName.trim() : "";
    const { product, candidates } = this.findProductRecord(requestedProduct);
    if (!product) {
      return Object.freeze({
        found: false,
        requestedProduct,
        candidates,
        message:
          candidates.length > 0
            ? `Product "${requestedProduct}" is ambiguous; ask which one: ${candidates.join(", ")}.`
            : `Product "${requestedProduct}" was not found in store catalogue.`,
      });
    }

    return Object.freeze({ found: true, product });
  }

  /**
   * Filters store products deterministically by category, inclusive maxPrice, and optional minRamGB.
   *
   * @param {{ category: string, maxPrice?: number, minRamGB?: number }} criteria
   */
  filterProducts({ category, maxPrice, minRamGB }) {
    const categoryKey = typeof category === "string" ? category.trim().toLowerCase() : "";
    const candidates = categoryKey
      ? (this.productsByCategory.get(categoryKey) ?? [])
      : this.products;

    const matches = [];
    for (const product of candidates) {
      if (maxPrice !== undefined && product.price > maxPrice) {
        continue;
      }
      if (minRamGB !== undefined && (product.ramGB === null || product.ramGB < minRamGB)) {
        continue;
      }
      matches.push(product);
    }

    return Object.freeze({
      category: categoryKey,
      availableCategories: this.availableCategories,
      count: matches.length,
      products: Object.freeze(matches),
    });
  }

  /**
   * Checks availability and stock count for a named product.
   *
   * @param {string} productName
   */
  checkStock(productName) {
    const requestedProduct = typeof productName === "string" ? productName.trim() : "";
    const { product, candidates } = this.findProductRecord(requestedProduct);
    if (!product) {
      return Object.freeze({
        found: false,
        requestedProduct,
        candidates,
        inStock: false,
        stock: 0,
        status: "not_found",
      });
    }

    return Object.freeze({
      found: true,
      name: product.name,
      price: product.price,
      currency: STORE_CURRENCY,
      stock: product.stock,
      inStock: product.inStock,
      status: product.inStock ? "in_stock" : "out_of_stock",
    });
  }

  /**
   * Deterministic bundle cost and budget/stock verification across multiple products.
   *
   * @param {Array<{ productName: string, quantity: number }>} items
   * @param {number} [budget]
   */
  calculateBundleCost(items, budget = undefined) {
    let totalCost = 0;
    const lineItems = [];
    const missingProducts = [];
    const insufficientStock = [];

    for (const entry of items) {
      const { product } = this.findProductRecord(entry.productName);
      if (!product) {
        missingProducts.push(entry.productName);
        continue;
      }

      const lineTotal = product.price * entry.quantity;
      totalCost += lineTotal;
      if (product.stock < entry.quantity) {
        insufficientStock.push({
          name: product.name,
          requestedQuantity: entry.quantity,
          availableStock: product.stock,
        });
      }

      lineItems.push(
        Object.freeze({
          name: product.name,
          unitPrice: product.price,
          quantity: entry.quantity,
          lineTotal,
          availableStock: product.stock,
        }),
      );
    }

    const canFulfillAll = missingProducts.length === 0 && insufficientStock.length === 0;
    const withinBudget = budget === undefined ? null : totalCost <= budget;

    return Object.freeze({
      currency: STORE_CURRENCY,
      totalCost,
      ...(budget !== undefined
        ? { budget, withinBudget, remainingBudget: budget - totalCost }
        : {}),
      canFulfillAll,
      lineItems: Object.freeze(lineItems),
      missingProducts: Object.freeze(missingProducts),
      insufficientStock: Object.freeze(insufficientStock),
    });
  }
}

/**
 * Factory creating a pre-indexed ProductCatalog instance.
 *
 * @param {readonly Array<{ id: number, name: string, category: string, price: number, stock: number, ram?: string }>} [rawProducts=STARTER_PRODUCTS]
 */
export function createProductCatalog(rawProducts = STARTER_PRODUCTS) {
  return new ProductCatalog(rawProducts);
}
