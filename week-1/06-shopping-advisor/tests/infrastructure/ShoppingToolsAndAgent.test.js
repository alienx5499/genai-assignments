import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AdviseShoppingQueryUseCase } from "../../src/application/shopping/AdviseShoppingQueryUseCase.js";
import {
  ConfigurationError,
  UpstreamModelError,
  ValidationError,
} from "../../src/domain/errors/DomainErrors.js";
import { createProductCatalog } from "../../src/domain/shopping/ProductCatalog.js";
import { LangChainShoppingAgent } from "../../src/infrastructure/agents/LangChainShoppingAgent.js";
import { loadShoppingConfig } from "../../src/infrastructure/config/ShoppingConfig.js";
import { createShoppingTools } from "../../src/infrastructure/tools/ShoppingToolsFactory.js";

describe("loadShoppingConfig", () => {
  it("requires both GEMINI_API_KEY and TAVILY_API_KEY", () => {
    assert.throws(() => loadShoppingConfig({}), ConfigurationError);
    assert.throws(() => loadShoppingConfig({ GEMINI_API_KEY: "g" }), ConfigurationError);
    assert.throws(() => loadShoppingConfig({ TAVILY_API_KEY: "t" }), ConfigurationError);

    const config = loadShoppingConfig({ GEMINI_API_KEY: "g", TAVILY_API_KEY: "t" });
    assert.equal(config.port, 3006);
    assert.equal(config.tavilyMaxResults, 5);
  });
});

describe("ShoppingToolsFactory (4 custom Zod tools)", () => {
  it("executes all internal store tools and rejects invalid Zod inputs", async () => {
    const logs = [];
    const catalog = createProductCatalog();
    const tools = createShoppingTools(catalog, {
      info(msg) {
        logs.push(msg);
      },
    });
    assert.equal(tools.length, 4);

    const [searchTool, filterTool, checkStockTool, bundleTool] = tools;

    assert.equal(
      JSON.parse(await searchTool.invoke({ productName: "MacBook Air" })).product.price,
      90000,
    );
    assert.equal(
      JSON.parse(await filterTool.invoke({ category: "laptop", maxPrice: 60000, minRamGB: 16 }))
        .count,
      2,
    );
    assert.equal(
      JSON.parse(await checkStockTool.invoke({ productName: "Dell Inspiron" })).inStock,
      false,
    );
    assert.equal(
      JSON.parse(
        await bundleTool.invoke({
          items: [
            { productName: "ASUS Vivobook", quantity: 1 },
            { productName: "Logitech Mouse", quantity: 1 },
          ],
          budget: 60000,
        }),
      ).totalCost,
      56500,
    );
    assert.equal(logs.length, 4);

    await assert.rejects(() => filterTool.invoke({ category: "laptop", maxPrice: -500 }));
    await assert.rejects(() => searchTool.invoke({ productName: "" }));
  });
});

describe("AdviseShoppingQueryUseCase & LangChainShoppingAgent", () => {
  it("skips agent on invalid prompt and extracts only final AI message", async () => {
    let calls = 0;
    const useCase = new AdviseShoppingQueryUseCase({
      async answer() {
        calls += 1;
        return "ok";
      },
    });
    await assert.rejects(() => useCase.execute({ prompt: " " }), ValidationError);
    assert.equal(calls, 0);

    const agent = new LangChainShoppingAgent(
      {
        async invoke() {
          return {
            messages: [
              { type: "tool", name: "filter_products", content: "{}" },
              { type: "tool", name: "tavily_search", content: "{}" },
              { type: "ai", content: "ASUS Vivobook costs INR 55,000 and is in stock." },
            ],
          };
        },
      },
      { info() {} },
    );

    const text = await agent.answer("Recommend a laptop under 60000 with 16GB RAM");
    assert.equal(text, "ASUS Vivobook costs INR 55,000 and is in stock.");

    const failing = new LangChainShoppingAgent(
      {
        async invoke() {
          throw new Error("Tavily error");
        },
      },
      { info() {} },
    );
    await assert.rejects(() => failing.answer("hi"), UpstreamModelError);
  });
});

describe("LangChainShoppingAgent final message extraction", () => {
  const traceAgent = (messages) =>
    new LangChainShoppingAgent(
      {
        async invoke() {
          return { messages };
        },
      },
      { info() {} },
    );

  it("does not fall back to intermediate AI text when the final AI message is empty", async () => {
    const agent = traceAgent([
      { type: "ai", content: "Let me check that.", tool_calls: [{ name: "x", args: {} }] },
      { type: "tool", name: "x", content: "{}" },
      { type: "ai", content: "" },
    ]);
    await assert.rejects(() => agent.answer("hi"), UpstreamModelError);
  });

  it("rejects a trace that ends on a tool message", async () => {
    const agent = traceAgent([
      { type: "ai", content: "Calling a tool.", tool_calls: [{ name: "x", args: {} }] },
      { type: "tool", name: "x", content: "{}" },
    ]);
    await assert.rejects(() => agent.answer("hi"), UpstreamModelError);
  });

  it("joins text blocks of the final AI message", async () => {
    const agent = traceAgent([
      {
        type: "ai",
        content: [
          { type: "text", text: "Part one." },
          { type: "text", text: "Part two." },
        ],
      },
    ]);
    assert.equal(await agent.answer("hi"), "Part one.\nPart two.");
  });
});
