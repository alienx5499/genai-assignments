# StudyPilot: personalized study plan generator

I extended the StudyPilot starter (Express, Mongoose, React) so a student can preview an AI study plan for a saved goal, edit it, and save it only when happy. Previewing and regenerating never touch the database.

## Setup

Needs Node 20+ and a MongoDB (local or Atlas).

```bash
cd server && npm install
cp .env.example .env        # fill in MONGO_URI and GEMINI_API_KEY
npm run seed                # React goal: Hooks, Routing, Redux, due in 4 days, 1.5 h/day, Beginner
npm run dev                 # API on PORT (default 8006)

cd ../client && npm install
npm run dev                 # http://localhost:5173, proxies /api to 8006
```

Tests need no database and no Gemini key: `cd server && npm test`.
Client build check: `cd client && npm run build`.

## What I changed

- `server/domain/studyPlanRules.js`: pure rules (inclusive UTC day count, 30 day cap, total hours, version check, draft check, ObjectId check). No Mongoose, no HTTP.
- `server/services/planner.service.js`: builds the prompt and calls an injected `llm`. The real Gemini model (`llm.service.js`) is loaded lazily by `defaultLlm.js`, so nothing needs `GEMINI_API_KEY` until a model call happens.
- `server/services/planGeneration.service.js`: preview and confirm use cases. They depend on injected `goals` and `plans` repositories, the model and a clock.
- `server/controllers/planGeneration.js` and `routes/planGeneration.js`: parse the request and respond. `middleware/errorHandler.js` is the one place that maps errors to status codes.
- `server/app.js` (`createApp`) is split from `index.js` so tests can start the app on port 0 with fakes.
- Client: `components/AiPlanPreview.jsx` on the Plans page.
- The old `POST /api/plans/generate` route is removed. It generated and saved in one step, which is the coupling this task removes, and the Plans page button that used it is replaced by the new component.
- `StudyPlan` got an optional unique `idempotencyKey` (the bonus).

## API

Base URL `http://localhost:8006/api`.

```bash
curl -X POST localhost:8006/api/plans/preview -H 'Content-Type: application/json' \
  -d '{"goalId":"<goalId>"}'
# 200 {"goalId":"...","days":5,"availableHours":7.5,"goalVersion":"2026-12-13T07:06:31.668Z","generatedPlan":"Day 1: ..."}

curl -X POST localhost:8006/api/plans/confirm -H 'Content-Type: application/json' \
  -d '{"goalId":"<goalId>","goalVersion":"<from preview>","generatedPlan":"<approved text>","idempotencyKey":"<optional uuid>"}'
# 201 saved StudyPlan with source "ai"
```

`idempotencyKey` is optional. Sending the same key again returns the first saved plan with 200 and creates nothing new. The React page makes one key per preview.

| Status | When |
| --- | --- |
| 200 | Preview ok, or confirm repeated with the same idempotency key |
| 201 | Plan saved |
| 400 | Malformed JSON, missing or invalid goalId, bad or missing goalVersion, blank or over 50,000 character draft, deadline in the past or more than 30 days away. The model is not called. |
| 404 | No goal with that id |
| 409 | Goal was edited after the preview (goalVersion no longer equals the goal's `updatedAt`) |
| 502 | Model call failed or returned empty text. Nothing is saved. |
| 500 | Database error |

Days are counted as inclusive UTC calendar days: today and the deadline both count, and a deadline of today is 1 day. Hours and deadline always come from the stored goal, never from the request.

## How I tested

`npm test` runs 25 `node:test` tests against the real Express app on port 0, with a fake LLM and in-memory repositories, plus direct tests of the pure rules.

1. Deadline 4 days out and 1.5 h/day gives 5 days and 7.5 hours; deadline today gives 1 day.
2. Past deadline and 31 days out both return 400 and the fake LLM records zero calls.
3. Preview twice (regenerate) leaves zero saved plans.
4. Confirm saves exactly one plan with the right goalId and `source: "ai"`, and makes no model call.
5. Goal edited after preview returns 409 and saves nothing.
6. Invalid id is 400, unknown id is 404, empty model answer is 502 with nothing saved, blank and oversize drafts are 400, DB failure is 500, a repeated idempotency key saves once.

To check the tests actually bite, I changed the 30 day limit to 31 once. Two tests failed (the 31 day API test and the boundary test). I restored it and all 25 pass.

Live run: I ran the real app against a temporary local `mongod` and the real Gemini model (`gemini-3.5-flash-lite`). Plan count was 0 after two previews, 1 after confirm, still 1 after a repeated confirm, and a confirm after editing the goal returned 409. Details are in the Evidence section.

## What the model does vs what my code enforces

The model writes the day-wise text: how to split topics, which exercises, where revision fits. My code decides everything that must hold: which goal is used, the hours and deadline (read from MongoDB), whether the deadline is valid, the 30 day cap, whether a preview is stale, draft length, and that confirm saves without calling the model.

A prompt instruction cannot enforce a hard constraint because the model only predicts text and may ignore or misread an instruction, and the goal data it reads could itself contain instructions. The prompt asks the model to stay within the daily budget, but only code that checks before the call or before the save gives a guarantee. I also do not parse the plan to verify hour totals, so the time budget is a request to the model that I check by reading the output.

## Evidence

I ran 13 requests and a browser flow against real Gemini and a real MongoDB: preview, regenerate, confirm, repeated idempotency key, invalid id (400), unknown id (404), blank draft (400), stale goal (409), past deadline (400) and an injection attempt in a goal topic. The browser flow selects the seeded goal, previews, edits the draft, confirms, and the saved plan is still listed after a reload. The only browser console error was a missing favicon (404).

- [evidence/requests.md](evidence/requests.md): curl commands, status codes, trimmed responses and MongoDB document counts before and after each request.
- [evidence/server.log](evidence/server.log): server output with one `[model-call]` line per real Gemini request.
Screenshots (1280x900, Chrome driven by playwright-core):
- [01-dashboard.png](evidence/screenshots/01-dashboard.png)
- [02-goal-selected.png](evidence/screenshots/02-goal-selected.png)
- [03-preview-draft-not-saved.png](evidence/screenshots/03-preview-draft-not-saved.png)
- [04-draft-edited.png](evidence/screenshots/04-draft-edited.png)
- [05-plan-saved-listed.png](evidence/screenshots/05-plan-saved-listed.png)
- [06-after-reload-plans-persist.png](evidence/screenshots/06-after-reload-plans-persist.png)
