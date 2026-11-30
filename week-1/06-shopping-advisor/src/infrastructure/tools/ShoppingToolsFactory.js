import { tool } from "@langchain/core/tools";
import { z } from "zod";

/**
 * Wraps internal store catalog operations into independent LangChain tools with Zod validation.
 *
 * @param {ReturnType<import("../../domain/shopping/ProductCatalog.js").createProductCatalog>} catalog
 * @param {{ info?: (...args: unknown[]) => void }} [logger=console]
 */
export function createShoppingTools(catalog, logger = console) {
  const searchProductTool = tool(
    async ({ productName }) => {
      logger.info?.(`[Tool: search_product] productName="${productName}"`);
      return JSON.stringify(catalog.searchProduct(productName));
    },
    {
      name: "search_product",
      description:
        "Retrieve internal store product details (price in INR, stock, category, RAM) by product name.",
      schema: z.object({
        productName: z
          .string()
          .trim()
          .min(1)
          .describe("Exact or partial product name to search in the store catalog."),
      }),
    },
  );

  const filterProductsTool = tool(
    async ({ category, maxPrice, minRamGB }) => {
      logger.info?.(
        `[Tool: filter_products] category="${category}" maxPrice=${maxPrice ?? "none"} minRamGB=${minRamGB ?? "none"}`,
      );
      return JSON.stringify(catalog.filterProducts({ category, maxPrice, minRamGB }));
    },
    {
      name: "filter_products",
      description:
        "Filter internal store products by category (laptop or accessories), optional inclusive maxPrice in INR, and optional minRamGB.",
      schema: z.object({
        category: z
          .string()
          .trim()
          .min(1)
          .describe("Store product category (e.g. laptop, accessories)."),
        maxPrice: z
          .number()
          .nonnegative()
          .finite()
          .optional()
          .describe("Inclusive maximum price in INR."),
        minRamGB: z
          .number()
          .positive()
          .finite()
          .optional()
          .describe("Minimum required RAM capacity in GB (e.g. 16)."),
      }),
    },
  );

  const checkStockTool = tool(
    async ({ productName }) => {
      logger.info?.(`[Tool: check_stock] productName="${productName}"`);
      return JSON.stringify(catalog.checkStock(productName));
    },
    {
      name: "check_stock",
      description: "Check internal store stock count and availability for a product.",
      schema: z.object({
        productName: z
          .string()
          .trim()
          .min(1)
          .describe("Product name whose store stock should be checked."),
      }),
    },
  );

  const calculateBundleCostTool = tool(
    async ({ items, budget }) => {
      logger.info?.(
        `[Tool: calculate_bundle_cost] items=${items.length} budget=${budget ?? "none"}`,
      );
      return JSON.stringify(catalog.calculateBundleCost(items, budget));
    },
    {
      name: "calculate_bundle_cost",
      description:
        "Calculate deterministic combined INR price, stock sufficiency, and budget fit for multiple selected store products.",
      schema: z.object({
        items: z
          .array(
            z.object({
              productName: z.string().trim().min(1).describe("Store product name."),
              quantity: z.number().int().positive().describe("Positive integer quantity."),
            }),
          )
          .min(1)
          .describe("Selected products and quantities."),
        budget: z
          .number()
          .nonnegative()
          .finite()
          .optional()
          .describe("Optional total budget in INR."),
      }),
    },
  );

  return [searchProductTool, filterProductsTool, checkStockTool, calculateBundleCostTool];
}
