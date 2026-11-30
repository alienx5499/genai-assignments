import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createProductCatalog,
  parseRamGB,
  STARTER_PRODUCTS,
} from "../../src/domain/shopping/ProductCatalog.js";
import { SHOPPING_ADVISOR_SYSTEM_PROMPT } from "../../src/domain/shopping/ShoppingAdvisorPrompt.js";
import { createShoppingQuery } from "../../src/domain/shopping/ShoppingQuery.js";

describe("ProductCatalog (Pre-indexed O(1) Domain Core)", () => {
  it("parses RAM values safely and handles accessories without RAM", () => {
    assert.equal(parseRamGB("16GB"), 16);
    assert.equal(parseRamGB(" 8 gb "), 8);
    assert.equal(parseRamGB(undefined), null);
    assert.equal(parseRamGB("invalid"), null);
  });

  it("looks up products and stock accurately without mutating starter catalogue", () => {
    const snapshot = JSON.stringify(STARTER_PRODUCTS);
    const catalog = createProductCatalog();

    const macbook = catalog.searchProduct("MacBook Air");
    assert.equal(macbook.found, true);
    assert.equal(macbook.product.price, 90000);
    assert.equal(macbook.product.inStock, true);

    const dellStock = catalog.checkStock("Dell Inspiron");
    assert.equal(dellStock.found, true);
    assert.equal(dellStock.stock, 0);
    assert.equal(dellStock.inStock, false);
    assert.equal(dellStock.status, "out_of_stock");

    const unknown = catalog.searchProduct("iPad Pro");
    assert.equal(unknown.found, false);
    assert.equal(JSON.stringify(STARTER_PRODUCTS), snapshot);
  });

  it("filters by category, inclusive maxPrice, and minRamGB", () => {
    const catalog = createProductCatalog();

    const under60k = catalog.filterProducts({ category: "laptop", maxPrice: 60000 });
    assert.deepEqual(
      under60k.products.map((p) => p.name),
      ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"],
    );

    const laptops16gbUnder60k = catalog.filterProducts({
      category: "laptop",
      maxPrice: 60000,
      minRamGB: 16,
    });
    assert.deepEqual(
      laptops16gbUnder60k.products.map((p) => ({ name: p.name, inStock: p.inStock })),
      [
        { name: "ASUS Vivobook", inStock: true },
        { name: "Dell Inspiron", inStock: false },
      ],
    );

    const accessoriesWithRamFilter = catalog.filterProducts({
      category: "accessories",
      minRamGB: 8,
    });
    assert.equal(accessoriesWithRamFilter.count, 0);
  });

  it("computes deterministic bundle cost and budget/stock checks", () => {
    const catalog = createProductCatalog();

    const bundle = catalog.calculateBundleCost(
      [
        { productName: "ASUS Vivobook", quantity: 1 },
        { productName: "Logitech Mouse", quantity: 1 },
        { productName: "Mechanical Keyboard", quantity: 1 },
      ],
      60000,
    );
    assert.equal(bundle.totalCost, 60000);
    assert.equal(bundle.withinBudget, true);
    assert.equal(bundle.remainingBudget, 0);
    assert.equal(bundle.canFulfillAll, true);

    const outOfStockBundle = catalog.calculateBundleCost([
      { productName: "Dell Inspiron", quantity: 1 },
    ]);
    assert.equal(outOfStockBundle.canFulfillAll, false);
    assert.equal(outOfStockBundle.insufficientStock.length, 1);
  });
});

describe("createShoppingQuery", () => {
  it("validates non-empty prompt strings", () => {
    const valid = createShoppingQuery({ prompt: "  Price of MacBook Air? " });
    assert.equal(valid.ok, true);
    assert.equal(valid.value.prompt, "Price of MacBook Air?");

    assert.equal(createShoppingQuery({ prompt: "   " }).ok, false);
    assert.equal(createShoppingQuery({ prompt: null }).ok, false);
  });
});

describe("ProductCatalog ambiguous names", () => {
  it("resolves a unique partial name but refuses to guess between several matches", () => {
    const catalog = createProductCatalog();

    assert.equal(catalog.searchProduct("air").product.name, "MacBook Air");
    assert.equal(catalog.searchProduct("ASUS Vivobook 15").product.name, "ASUS Vivobook");

    const ambiguous = catalog.searchProduct("book");
    assert.equal(ambiguous.found, false);
    assert.deepEqual(ambiguous.candidates, ["ASUS Vivobook", "MacBook Air"]);

    const ambiguousStock = catalog.checkStock("book");
    assert.equal(ambiguousStock.found, false);
    assert.deepEqual(ambiguousStock.candidates, ["ASUS Vivobook", "MacBook Air"]);

    assert.deepEqual(
      catalog.calculateBundleCost([{ productName: "book", quantity: 1 }]).missingProducts,
      ["book"],
    );
  });

  it("system prompt tells the agent to ask when a product name is ambiguous", () => {
    assert.match(SHOPPING_ADVISOR_SYSTEM_PROMPT, /ambiguous/i);
  });
});
