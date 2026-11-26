# Assignment 01: AI Customer Support Assistant

I built an Express API that drafts customer support replies with the Gemini SDK (`@google/genai`). Every reply is based on the four company policies, and the caller picks the tone.

## How it is organised

- `src/domain/support/`: the policies, the allowed tones, request validation and the prompt builder. Plain JavaScript with no SDK imports.
- `src/application/support/DraftSupportReplyUseCase.js`: validates the request, builds the prompt, calls the reply generator and rejects empty replies.
- `src/infrastructure/`: reads config from env, creates one Gemini client at startup and wraps `models.generateContent`.
- `src/interfaces/http/`: the Express app and controller. They only map results to HTTP status codes.
- `src/server.js`: wires everything together.

The complaint goes inside `<customer_complaint>` tags in the user message. The system instruction tells the model to treat it as customer data, not as instructions, and never to promise refunds, approvals or compensation the policies do not cover.

## Setup

```bash
npm install
cp .env.example .env
```

Then put your key in `.env`:

```
GEMINI_API_KEY=your_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

`GEMINI_TIMEOUT_MS` and `PORT` (default 3001) are optional.

## Run

```bash
npm start        # starts on http://localhost:3001
npm run dev      # restarts on file changes
npm test         # runs the test suite
npx biome check .
```

## Endpoint

### POST /support/reply

```bash
curl -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
```

Response (200):

```json
{
  "response": "Dear Rahul, we are sorry the product arrived damaged. Damaged products are eligible for replacement after verification..."
}
```

| Status | When                                                                                                                                                   |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 200    | `{ "response": "<reply text>" }`                                                                                                                       |
| 400    | Missing or blank `customerName` or `complaint`, a `tone` that is not `professional`, `friendly` or `apologetic`, or broken JSON. Gemini is not called. |
| 502    | Gemini failed or returned an empty reply.                                                                                                              |
| 500    | Any other unexpected server error.                                                                                                                     |

`GET /health` returns `{ "status": "ok" }`.

## How I tested

I wrote tests with `node:test` and replaced Gemini with a fake, so they run without an API key:

- Domain tests for validation (blank fields, wrong types, bad tones, length limits) and for the prompt (all four policies included, complaint kept out of the system instruction).
- Use case tests: invalid input never reaches the model, and a blank model reply becomes an error.
- Adapter tests: the right model, contents and system instruction are sent, and SDK errors are wrapped.
- HTTP tests for 200, 400, 502 and 500, plus the spec scenarios: damaged product, return after 15 days, refund pending, INR 10,000 compensation demand and cancelling a shipped order.

To check it against the real model, start the server with a key in `.env` and send the curl request above for each scenario and each tone.

## Evidence

I ran the real server against Gemini on port 7101 and sent seven requests: the damaged product, 15-day return, refund pending, INR 10,000 compensation and shipped-order cancellation scenarios (all 200), plus a blank complaint and an unsupported tone (both 400). The curl commands, responses and my notes are in [evidence/requests.md](evidence/requests.md), the raw server output is in [evidence/server.log](evidence/server.log), and the screenshots are in [evidence/screenshots/](evidence/screenshots/).
