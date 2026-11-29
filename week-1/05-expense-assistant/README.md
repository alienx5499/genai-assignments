# Assignment 05: AI Smart Expense Assistant

I built an Express API that answers questions about one month of spending. A LangChain agent on Gemini has four custom tools. All the maths runs in JavaScript, so the model only explains numbers it got from a tool.

## How it works

- `src/domain/expenses/ExpenseLedger.js` holds the starter expenses and the INR 20,000 budget. It adds everything up once when it is created and answers four questions: total, one category, breakdown by category, and budget status. Budget status also takes an optional `proposedAmount` so "can I spend another 8,000?" is worked out in code.
- `src/application/` has the use case. It validates the prompt, calls the agent through an injected `answer()` port and rejects empty answers.
- `src/infrastructure/tools/ExpenseToolsFactory.js` wraps each ledger method with `tool()` and a Zod schema. The agent factory registers all four with one `createAgent`.
- `src/interfaces/http/` is the Express app and controller. `src/server.js` wires everything together.

| Tool                    | Input                 | Returns                                                         |
| ----------------------- | --------------------- | --------------------------------------------------------------- |
| `get_total_expenses`    | `{}`                  | total and number of expenses                                    |
| `get_category_expenses` | `{ category }`        | category total, or `found: false` with the known categories     |
| `get_expense_breakdown` | `{}`                  | categories sorted high to low and the highest one               |
| `get_budget_status`     | `{ proposedAmount? }` | budget, total, remaining, and if given, whether the amount fits |

The read-only tools never change the starter data. I did not build the optional `add_expense` bonus.

## Setup

```bash
npm install
cp .env.example .env
# put your GEMINI_API_KEY in .env (GEMINI_MODEL is optional)
```

## Run

```bash
npm start        # http://localhost:3005
npm test         # unit and HTTP tests, no API key needed
npx biome check .
```

## Endpoint

### `POST /expenses/chat`

```bash
curl -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'
```

```json
{
  "response": "Shopping is your highest spending category at INR 5,500. You have spent INR 13,500 of your INR 20,000 budget, leaving INR 6,500. Consider reducing discretionary shopping."
}
```

| Status | When                                                                               |
| ------ | ---------------------------------------------------------------------------------- |
| 200    | `{ "response": "..." }` with a non-empty answer                                    |
| 400    | Body is not JSON, `prompt` is missing, blank, not a string or over 2000 characters |
| 502    | Gemini failed or the agent's final message was empty                               |
| 500    | Unexpected error in my own code                                                    |

Each tool call is logged in the terminal, for example:

```
[Tool: get_expense_breakdown] invoked
[Tool: get_budget_status] proposedAmount=none
Expense agent completed; tools executed: get_expense_breakdown, get_budget_status
```

## How I tested

`npm test` runs the tests with a fake agent, so no API key is used. They check:

- the ledger against the reference table: food 2,200, travel 1,800, shopping 5,500, entertainment 2,200, utilities 1,800, total 13,500, remaining 6,500
- an extra INR 8,000 goes over budget by 1,500, "rent" is not found, an empty list and an over-budget month
- the Zod schemas reject an empty category and a negative amount
- the use case validates before calling the agent and rejects blank answers
- only the last AI message is returned, never tool output or earlier AI text
- the HTTP status codes 200, 400, 502 and 500

With a real key I send the acceptance prompts from the spec and check the tool log: how much have I spent, how much on food, which category is highest, how much budget remains, can I spend another INR 8,000, how can I reduce expenses, and how much did I spend on rent.

## Evidence

I ran the app against the real Gemini API and saved the results in [evidence/requests.md](evidence/requests.md): 7 requests with the curl command, status code, response and the tools that ran. The raw terminal output is in [evidence/server.log](evidence/server.log). Screenshots are in [evidence/screenshots](evidence/screenshots), one per request plus [one of the tool log lines](evidence/screenshots/tool-log.png).
