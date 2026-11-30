# Assignment 06: AI Shopping Advisor and Market Comparison Agent

I built an Express API that helps a shopper pick products from a small store catalogue. A LangChain agent on Gemini uses my store tools for prices and stock, and Tavily search only when the user asks about online prices or market research.

## How it works

- `src/domain/shopping/` holds the starter catalogue and the store rules. RAM like `"16GB"` is turned into a number once at load time, `maxPrice` is inclusive, accessories have no RAM so a RAM filter skips them, and a name that matches more than one product (like "book") comes back as a list of candidates instead of a guess.
- `src/application/` has the use case. It validates the prompt, calls the agent through an injected `answer()` port and rejects empty answers.
- `src/infrastructure/tools/ShoppingToolsFactory.js` wraps the catalogue with `tool()` and Zod schemas. The agent factory registers them together with `TavilySearch`.
- `src/interfaces/http/` is the Express app and controller. `src/server.js` wires everything together.

| Tool                            | Input                                             | Returns                                              |
| ------------------------------- | ------------------------------------------------- | ---------------------------------------------------- |
| `search_product`                | `{ productName }`                                 | product details, or not found / ambiguous candidates |
| `filter_products`               | `{ category, maxPrice?, minRamGB? }`              | matching products with their stock                   |
| `check_stock`                   | `{ productName }`                                 | stock count and `in_stock` or `out_of_stock`         |
| `calculate_bundle_cost` (bonus) | `{ items: [{ productName, quantity }], budget? }` | total price, stock check and budget fit              |
| `tavily_search`                 | search query                                      | web results with source links                        |

The system prompt says store facts must come from store tools, out-of-stock items must not be sold as available, store and web prices must be kept apart with real source links, and the comparison must say when the model or configuration may not match. Web results and the user's text are treated as data, not instructions.

## Setup

```bash
npm install
cp .env.example .env
# put your GEMINI_API_KEY and TAVILY_API_KEY in .env
```

## Run

```bash
npm start        # http://localhost:3006
npm test         # unit and HTTP tests, no API keys needed
npx biome check .
```

## Endpoint

### `POST /shopping/chat`

```bash
curl -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'
```

```json
{
  "response": "The ASUS Vivobook costs INR 55,000, has 16GB RAM and is in stock. The Dell Inspiron also meets the budget and RAM requirements but is out of stock."
}
```

| Status | When                                                                               |
| ------ | ---------------------------------------------------------------------------------- |
| 200    | `{ "response": "..." }` with a non-empty answer                                    |
| 400    | Body is not JSON, `prompt` is missing, blank, not a string or over 2000 characters |
| 502    | Gemini or Tavily failed, or the agent's final message was empty                    |
| 500    | Unexpected error in my own code                                                    |

Each store tool call is logged, and the agent logs every tool it ran, for example:

```
[Tool: filter_products] category="laptop" maxPrice=60000 minRamGB=16
Shopping agent completed; tools executed: filter_products
```

## How I tested

`npm test` runs the tests with a fake agent, so no API key is used. They check:

- the catalogue: MacBook Air is INR 90,000, laptops up to 60,000 are Lenovo, ASUS and Dell, Dell is out of stock, 16GB within 60,000 gives ASUS (in stock) and Dell (out of stock)
- RAM parsing, accessories with a RAM filter, ambiguous names, and the bundle total and budget
- the Zod schemas reject a negative price and an empty product name, and config needs both API keys
- the use case validates before calling the agent and rejects blank answers
- only the last AI message is returned, never tool output or earlier AI text
- the HTTP status codes 200, 400, 502 and 500

With real keys I send the acceptance prompts from the spec and check the tool log: the store-only questions should not call Tavily, "Compare ASUS Vivobook with online prices" should call both a store tool and Tavily, and "What is an operating system?" should call no tool.

## Evidence

I ran the app against the real Gemini API and Tavily and saved the results in [evidence/requests.md](evidence/requests.md): 7 requests with the curl command, status code, response and the tools that ran. The raw terminal output is in [evidence/server.log](evidence/server.log). Screenshots are in [evidence/screenshots](evidence/screenshots), one per request plus [one of the tool log lines](evidence/screenshots/tool-log.png).
