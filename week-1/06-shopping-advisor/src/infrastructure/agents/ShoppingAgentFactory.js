import { ChatGoogle } from "@langchain/google";
import { TavilySearch } from "@langchain/tavily";
import { createAgent } from "langchain";
import { createProductCatalog } from "../../domain/shopping/ProductCatalog.js";
import { SHOPPING_ADVISOR_SYSTEM_PROMPT } from "../../domain/shopping/ShoppingAdvisorPrompt.js";
import { createShoppingTools } from "../tools/ShoppingToolsFactory.js";

/**
 * Creates a single reusable multi-tool shopping advisor agent combining internal store tools and TavilySearch.
 *
 * @param {Readonly<{ geminiApiKey: string, tavilyApiKey: string, model: string, temperature: number, maxOutputTokens: number, tavilyMaxResults: number }>} config
 * @param {{ info?: (...args: unknown[]) => void }} [logger=console]
 * @returns {ReturnType<typeof createAgent>}
 */
export function createShoppingAgent(config, logger = console) {
  const model = new ChatGoogle({
    model: config.model,
    apiKey: config.geminiApiKey,
    temperature: config.temperature,
    maxOutputTokens: config.maxOutputTokens,
    maxRetries: 2,
  });

  const catalog = createProductCatalog();
  const internalTools = createShoppingTools(catalog, logger);
  const tavilySearchTool = new TavilySearch({
    tavilyApiKey: config.tavilyApiKey,
    maxResults: config.tavilyMaxResults,
    topic: "general",
  });

  return createAgent({
    model,
    tools: [...internalTools, tavilySearchTool],
    systemPrompt: SHOPPING_ADVISOR_SYSTEM_PROMPT,
  });
}
