# Project Review Dashboard

I built this for week 2, assignment 03. An instructor saves a rubric, adds a synthetic student submission (summary plus an optional code excerpt), asks Gemini for a draft review, edits it, and then approves it with an explicit button. Everything is stored in MongoDB, so a page refresh keeps drafts and approved feedback.

Stack: Express 5, Mongoose 8, `@langchain/google-genai`, React 19 with Vite. The layout follows StudyPilot.

## Setup

You need Node 20+ and a local MongoDB.

```bash
cd server
cp .env.example .env      # fill in MONGO_URI and GEMINI_API_KEY
npm install
npm run seed              # optional: mock rubric + one synthetic submission
npm run dev               # API on http://localhost:8003

cd ../client
npm install
npm run dev               # UI on http://localhost:5173 (proxies /api to 8003)
```

`.env` values: `MONGO_URI`, `GEMINI_API_KEY`, `PORT` (default 8003), `CLIENT_ORIGIN` (default `http://localhost:5173`). The Gemini model is only created on the first review request, so the server starts without a key and a missing key shows up as a 502.

Tests: `cd server && npm test`. Client build: `cd client && npm run build`.

## Layout

```
server/
  app.js, index.js        createApp is separate from startup (DB + listen)
  domain/                 pure rules: limits, validation, review lifecycle
  prompts/                system prompt and submission prompt builders
  services/               catalog, review, and the reusable LLM helper
  repositories/mongo.js   the only code that touches Mongoose models
  models/ controllers/ routes/ config/ test/ seed.js
client/src/               App, components (forms, list, review panel), hooks, api
```

Services get their LLM and repositories injected, so tests use a fake model and in-memory repositories.

## API

All bodies are JSON. Examples assume `B=http://localhost:8003/api`.

```bash
# create a rubric (201)
curl -X POST $B/rubrics -H 'Content-Type: application/json' -d '{
  "title": "REST API rubric",
  "assignmentInstructions": "Build a notes API.",
  "criteria": [{"name": "Validation", "description": "Inputs are checked before writes."}]
}'

# create a submission (201); codeExcerpt is optional
curl -X POST $B/submissions -H 'Content-Type: application/json' -d '{
  "rubricId": "<rubric _id>", "projectName": "Notes API",
  "summary": "Express API with POST /notes.", "codeExcerpt": "if (!title) return 400;"
}'

curl $B/submissions                                  # list (200)
curl -X POST $B/submissions/<id>/reviews             # generate and save a draft (201)
curl $B/submissions/<id>/reviews                     # all drafts and approved reviews (200)
curl -X PATCH $B/reviews/<reviewId>/approve -H 'Content-Type: application/json' \
  -d '{"finalFeedback": "Instructor-approved feedback"}'   # approve (200)
```

`GET /api/rubrics` also exists so the UI can list saved rubrics.

| Status | When |
| --- | --- |
| 200 / 201 | Success / created |
| 400 | Invalid ObjectId, missing or too long text, no criteria, blank `finalFeedback`, bad JSON |
| 404 | Rubric, submission or review does not exist |
| 409 | Review is already approved |
| 502 | Model call failed or returned empty text (no review is saved) |
| 500 | Database or other unexpected error |

Length limits live in `server/domain/limits.js`, for example summary 4000 characters, code excerpt 8000, feedback 6000, at most 10 criteria.

## How I tested

`npm test` runs 25 `node:test` tests with a fake model and in-memory repositories. The API tests start the real Express app on a random port and call it with `fetch`.

1. Generate creates a draft with status `draft` and no `finalFeedback`; the prompt contains the rubric and the stored code.
2. Summary only: the prompt carries "NO CODE PROVIDED".
3. Injection: a code comment saying to ignore the rubric, plus a fake `</submission_data>` tag, stays inside the data block. The rubric stays in the system prompt.
4. Edit then approve: `finalFeedback` is saved next to the untouched `draftFeedback`, status becomes `approved`, and the submission becomes `reviewed`.
5. Approve twice returns 409 and the first text is kept.
6. Negative cases: bad ids (400), blank approval (400), missing rubric, submission or review (404), no criteria (400).
7. Model throws or returns blank text: 502 and zero reviews stored. A repository error gives 500.
8. Bonus: a second draft after approval is added and the approved review is untouched.

To check the tests catch real bugs, I removed the tag escaping in the prompt builder once. Both injection tests failed, then I put it back.

I also ran the app against a temporary local `mongod` and the real Gemini model (`gemini-3.5-flash-lite`): created a rubric and submission, generated a draft, approved it, got 409 on a second approval, and the approved review persisted with the submission marked `reviewed`. Details are in the Evidence section.

## What the model does vs what my code enforces

The model only writes the plain-text draft: observations per criterion, missing evidence, suggested improvements. My code decides everything else: which rubric and submission are used, ID and length validation, that the submission is wrapped in data tags with `<` and `>` escaped, that empty output fails, that a draft is saved only after a good response, that approval needs a non-blank text, that an approved review cannot be approved again, and that the submission becomes `reviewed`. The prompt also tells the model not to claim it ran code, invent tests or give grades, but that is a request, not a guarantee, which is why the instructor reads every draft.

## Why suggestions and state changes are separate

A model output is a suggestion that can be wrong or manipulated, so it should never change application state by itself. Approval is a human decision that follows fixed rules in code, and keeping the two apart means a bad draft costs an edit, not a wrong released grade.

## Evidence

I ran 14 requests and a browser flow against real Gemini and a real MongoDB: create rubric and submission, generate draft, approve, second approval (409), listing, an injection attempt in the code excerpt, bad id (400), unknown submission and review (404), blank approval (400) and a rubric without criteria (400). The browser flow creates a submission, generates a draft, edits it, approves it, and the approved review is still shown after a reload. The only browser console error was a missing favicon (404).

- [evidence/requests.md](evidence/requests.md): curl commands, status codes, trimmed responses and MongoDB document counts before and after each request.
- [evidence/server.log](evidence/server.log): server output with one `[model-call]` line per real Gemini request.
Screenshots (1280x900, Chrome driven by playwright-core):
- [01-dashboard.png](evidence/screenshots/01-dashboard.png)
- [02-submission-created-selected.png](evidence/screenshots/02-submission-created-selected.png)
- [03-draft-generated-not-released.png](evidence/screenshots/03-draft-generated-not-released.png)
- [04-draft-edited.png](evidence/screenshots/04-draft-edited.png)
- [05-approved.png](evidence/screenshots/05-approved.png)
- [06-approved-after-reload.png](evidence/screenshots/06-approved-after-reload.png)
