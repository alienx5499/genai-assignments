# Week 3, Assignment 01: Memory-Enabled Coding Tutor

I built a small Express backend for a coding tutor that remembers earlier turns. The model has no memory of its own. On every request the server looks up the conversation in a `Map`, builds the full message list and sends all of it to Gemini. If the server does not send the history, the model does not know it.

Stack: Node 20+, Express 5, `@langchain/google-genai` (`gemini-3.5-flash-lite`). Plain JavaScript, no memory library.

## Setup and run

```bash
cd server
cp .env.example .env        # put your GEMINI_API_KEY in .env
npm install
npm start                   # http://localhost:7301
npm test                    # no key needed
```

`.env` is gitignored. The key is only read on the first AI request, so the server and the tests start without it. `GEMINI_MODEL` can override the model name (I used a bad name to produce a real 502).

## Layout

```
server/
  app.js                    createApp({ llm, store }), no listen call
  index.js                  wires the real model and the Map store
  errors.js                 InputError, ProviderError
  domain/conversation.js    pure rules: ID check, prompt check, buildMessages
  prompts/tutorPrompt.js    system prompt
  services/llm.service.js   lazy Gemini model, returns trimmed text or throws ProviderError
  services/tutor.service.js read history, call model, save the turn, clear
  repositories/memoryStore.js   Map implementation of the store port
  controllers/ routes/      HTTP parsing and error to status mapping
  tests/                    node:test with a fake model
```

The service only talks to two injected ports: `llm(messages)` and a store with `history(id)`, `saveTurn(id, prompt, response)` and `clear(id)`. All three store methods are async, so a database can replace the Map without touching the service (assignment 03 does exactly that).

## API contract

`POST /api/tutor/chat`

```bash
curl -X POST http://localhost:7301/api/tutor/chat \
  -H 'Content-Type: application/json' \
  -d '{"conversationId":"chat-1","prompt":"I am a beginner learning closures. Explain with a small example."}'
# {"conversationId":"chat-1","response":"..."}
```

`DELETE /api/tutor/conversations/:id`

```bash
curl -i -X DELETE http://localhost:7301/api/tutor/conversations/chat-1   # 204, no body
```

| Status | When |
| --- | --- |
| 200 | Reply returned and both messages stored |
| 204 | Conversation cleared (also for an ID that never existed) |
| 400 | Missing or invalid ID (1 to 100 letters, digits, `-`, `_`), missing, blank or over 2000 character prompt, bad JSON |
| 404 | Unknown route |
| 502 | Model failed or returned empty text. Nothing is stored |
| 500 | Anything unexpected. The body is a generic message |

## How history becomes model messages

`buildMessages(systemPrompt, history, prompt)` in `domain/conversation.js` returns:

1. the system prompt, alone, first
2. the stored turns for this ID, in the order they happened (`user`, `assistant`, ...)
3. the current prompt, once, last

The current prompt is not in the store yet. Only after the model returns non-empty text does the service save the user and assistant messages together. That is why a failed call leaves history untouched and why the prompt never appears twice. `evidence/trace.md` prints the model input at three stages: stateless (system plus prompt), one global array (shows A and B leaking into each other with synthetic data), and the Map.

## How I tested

`npm test` runs 27 tests with Node's built-in runner and a fake model (no network, no key). They cover the ID and prompt rules, `buildMessages`, the store, the Gemini wrapper (lazy load, empty output), and the HTTP routes through `createApp` on a free port.

Acceptance rows and where they are checked: recalls A and recalls B (two IDs never see each other's text), simplify the previous example (the earlier assistant reply is in the second call), clear A (next A call is system plus prompt only), B unaffected by the clear, restart (a new store is empty), missing ID and blank prompt (400, model never called), model failure (502, history equal to before, and the failed prompt is absent from the next call), empty model output (502, nothing saved).

I also broke one rule on purpose: I moved `saveTurn` before the model call. Four tests failed (follow-up memory, simplify, 502 history, empty output). I restored it and all 27 pass.

Live checks with the real model are in [evidence/requests.md](evidence/requests.md) (15 curl cases, including stateless vs memory, two IDs, clear, invalid input, a real 502 from a bad model name, and a restart). [evidence/trace.md](evidence/trace.md) has the model input trace.

## Limits

- Memory lives in RAM. Restart the server and every conversation is gone.
- A conversation ID is a label, not a login. Anyone who knows or guesses an ID can read into that chat and clear it. This is a local single-user classroom app.
- Two turns for the same ID at the same moment both read the same history, then both save. The order can interleave and one turn will miss the other. I did not add locking.
- History grows without a limit. Every turn sends the whole conversation, so cost and latency rise and a long chat will eventually hit the model's context limit. I did not add a sliding window or summaries.
