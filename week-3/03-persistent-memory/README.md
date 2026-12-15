# Week 3, Assignment 03: Persistent Conversation History

I took the assignment 01 tutor and moved its memory from a `Map` to MongoDB with Mongoose. The model still has no memory of its own. What changed is where the server reads the history from before each request. After a restart the same conversation ID gets its old turns back. I also added two read-only routes to list conversations and read one, and wired the React chat list from assignment 02 to them (the bonus).

`server/` is the 01 backend with one adapter swapped. The service, controller, domain rules, prompt and model wrapper are the same code. Only `repositories/mongoStore.js` (new) replaced `memoryStore.js`, plus the two models and two GET routes. `client/` is the 02 client with the history calls added. Each assignment folder runs on its own.

## Setup and run

You need Node 20+ and a local MongoDB.

```bash
cd server
cp .env.example .env        # set MONGO_URI and GEMINI_API_KEY
npm install
npm start                   # http://localhost:7303
npm test                    # starts its own throwaway mongod, needs `mongod` on PATH (or MONGOD_BIN)

cd ../client
npm install
npm run dev                 # http://localhost:5173, proxies /api to 7303
npm run build
npm test
```

`.env` is gitignored. The key is read on the first AI request. The tests need no key but do need the `mongod` binary: each Mongo test file starts one on a free port with a temp folder and stops it afterwards.

## Data model

| Collection | Fields |
| --- | --- |
| `conversations` | `_id` (the conversation ID string), `title` (first prompt cut to 100 characters), `createdAt`, `updatedAt` |
| `messages` | `_id` (ObjectId), `conversationId` (string reference, not enforced), `role` (`user` or `assistant`), `content`, `createdAt`, `updatedAt` |

`messages` has a compound index on `conversationId, createdAt, _id`. Real documents from my run are in [evidence/mongo-documents.md](evidence/mongo-documents.md).

## API contract

```bash
curl -X POST http://localhost:7303/api/tutor/chat -H 'Content-Type: application/json' \
  -d '{"conversationId":"p-1","prompt":"My preferred language is JavaScript."}'
# {"conversationId":"p-1","response":"..."}

curl http://localhost:7303/api/conversations
# [{"id":"p-1","title":"My preferred language is JavaScript.","updatedAt":"2026-12-18T07:23:12.244Z"}]

curl http://localhost:7303/api/conversations/p-1/messages
# {"conversationId":"p-1","messages":[{"role":"user","content":"..."},{"role":"assistant","content":"..."}]}

curl -i -X DELETE http://localhost:7303/api/tutor/conversations/p-1   # 204, removes its messages and metadata
```

| Status | When |
| --- | --- |
| 200 | Chat reply returned and stored, or a list or history read worked |
| 204 | Conversation deleted |
| 400 | Invalid ID (1 to 100 letters, digits, `-`, `_`), bad prompt, bad JSON |
| 404 | `GET /conversations/:id/messages` for an ID with no stored conversation, or unknown route |
| 502 | Model failed or returned empty text. Nothing is written |
| 500 | Database failure (read or write), or anything unexpected. The body is a generic message |

The two GET routes never call the model.

## How history is retrieved and turned into model messages

1. `store.history(id)` runs `Message.find({ conversationId: id }).sort({ createdAt: 1, _id: 1 }).select("role content -_id").lean()`. Only this ID's messages come back, oldest first, as plain `{ role, content }` objects. The `_id` sort key breaks ties when two timestamps are equal.
2. `buildMessages` (same pure function as 01) puts the system prompt alone first, then those stored turns in order, then the current prompt once at the end.
3. The model is called. If it returns non-empty text, `store.saveTurn` upserts the conversation (`$setOnInsert` for the title, so the first title stays) and then inserts the user and assistant messages. Both writes are awaited before the 200 goes out.

A failed model call never reaches step 3, so nothing is stored. A database failure on step 1 stops before the model is called. A database failure on step 3 returns 500, not a fake success.

If the second write fails after the first succeeded, the conversation row can exist without messages. These are two writes, not a transaction, and I did not make them atomic. That conversation would show in the list and return 404 when opened, because I treat a conversation as existing once it has stored messages.

## How I tested

`npm test` in `server/` runs 30 tests: 6 domain, 5 Gemini wrapper, 6 store tests against a real temporary mongod, 13 HTTP tests against the same (fake model, real database). They cover: fresh ID gives one conversation and two messages, second turn gives four messages with the same title, a different ID gets none of the first conversation's messages, restart (disconnect, reconnect, new store and app) still remembers the ID, list order and titles, ordered messages and 404, 400 with no model call and no writes, 502 with no writes, a write failure after a good reply is 500, and mongod unavailable gives 500 on every route. `client/` has 5 tests for the chat state helpers and `npm run build` passes.

Mutation check: I removed the `conversationId` filter from `history`. Four tests failed (isolation, delete, messages and store isolation). I restored it and all 30 pass. One honest note: the `_id` tie-break test passes even without `_id` in the sort, because the compound index already returns equal timestamps in `_id` order. The explicit sort key keeps that guarantee visible.

Live evidence:

- [evidence/requests.md](evidence/requests.md): 15 curl cases against real Gemini and a temporary mongod (two turns, a different ID, list, read, 404, 400s, restart persistence, a real 502 from a bad model name, and 500 with mongod stopped).
- [evidence/mongo-documents.md](evidence/mongo-documents.md): the synthetic documents and the index after each phase.
- [evidence/browser.md](evidence/browser.md) with [screenshots](evidence/screenshots): the chat list reopening after a refresh.

## Limits

- IDs are not ownership. Anyone who knows an ID can read and continue that conversation, and anyone can list every conversation. This is a local single-user classroom app with synthetic data.
- Two turns for the same ID at the same moment both read the same history and both write. Messages can interleave and one turn can miss the other. There is no locking.
- The two writes in `saveTurn` are not atomic, see above.
- History is unbounded. Every turn reads and sends the whole conversation, so cost and latency grow and a long chat will hit the context limit. There is no window, summary or retrieval.
- Delete removes messages and metadata with two calls, also not atomic.
