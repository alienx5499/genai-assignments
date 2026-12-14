# Week 3, Assignment 02: Multi-Conversation Chat UI

I built a React chat page on top of the Map-backed tutor API from assignment 01. Each chat has its own UUID, and the page can keep several chats open and switch between them while it stays loaded. The server keeps the history in RAM per ID. The browser keeps a separate copy of the transcript so it can draw it. They are two different things, and only the server's copy ever reaches the model.

To keep the milestones separate, `server/` here is a copy of the assignment 01 backend (same code, same tests, port 7302). Nothing is shared between the folders.

## Setup and run

```bash
cd server
cp .env.example .env        # put your GEMINI_API_KEY in .env
npm install
npm start                   # http://localhost:7302

cd ../client
npm install
npm run dev                 # http://localhost:5173, proxies /api to 7302
npm run build               # production build
npm test                    # 4 tests for the chat state helpers
```

## Layout

```
server/                     assignment 01 backend, unchanged except the default port
client/src/
  App.jsx                   state, New chat, select, send
  chats.js                  pure helpers: createChat, appendMessage, dropLastMessage
  chats.test.js             node:test
  services/api.js           POST /api/tutor/chat
  components/               ChatList, Transcript, Composer
```

## How it works

- `crypto.randomUUID()` runs inside a lazy `useState` initializer for the first chat and inside the New chat handler. It never runs per request, so every message of a chat carries the same ID.
- State is `chats` (array of `{ id, title, messages }`), `activeId`, the draft, a `pending` flag and an `error`. The visible transcript is derived from `activeId`.
- The title is the first user message, cut to 100 characters. No model call is used for titles.
- `send` captures the active ID before the `await`, then writes the reply to that ID with immutable updates. On top of that, the New chat button and every chat in the list are disabled while a request is pending, so the active chat cannot change mid request.
- Empty or whitespace input keeps Send disabled. While waiting, the page shows "Tutor is thinking...".
- If the request fails (for example a 502), the page shows the error, removes the unsent user bubble and puts the text back in the input. No fake assistant message is added. The server did not store that turn either, so the screen and the server stay in step.
- A refresh clears the chat list. Nothing is saved in the browser, and the page says so. (The server still holds the old histories in RAM until it restarts, but the page has no way to reopen them. Assignment 03 adds that.)

## API contract (unchanged from 01)

```bash
curl -X POST http://localhost:7302/api/tutor/chat -H 'Content-Type: application/json' \
  -d '{"conversationId":"5b0f5a43-1e0a-4c0e-9a30-0a8c1c1d0001","prompt":"Explain closures briefly."}'
# {"conversationId":"5b0f5a43-...","response":"..."}
```

| Status | When |
| --- | --- |
| 200 | Reply returned and both messages stored |
| 204 | `DELETE /api/tutor/conversations/:id` cleared the chat (the UI does not call it) |
| 400 | Invalid ID, blank or over long prompt, bad JSON |
| 502 | Model failed or gave empty text, nothing stored |
| 500 | Unexpected error |

## How history becomes model messages

Same as 01. For each request the server reads the stored turns for that ID and sends: system prompt, stored turns in order, then the current prompt once. The browser sends only the ID and the new prompt. It never uploads its transcript.

## How I tested

- `server`: 27 node:test tests (copied from 01) with a fake model. `npm test`.
- `client`: 4 node:test tests for the pure chat helpers: unique IDs and blank transcript, a reply lands only in the chat that asked, title rule, `dropLastMessage` does not mutate. `npm test`. I made `updateChat` touch every chat once and the routing test failed; I restored it.
- `npm run build` passes.
- Live: [evidence/requests.md](evidence/requests.md) has 7 curl cases with UUIDs (two chats, no leakage from A into B, invalid input, a real 502). [evidence/browser.md](evidence/browser.md) has the browser run with the network IDs and screenshots in [evidence/screenshots](evidence/screenshots): two chats, switching, New chat, refresh, and the 502 error state.

## Limits

- Chat records live in React state. Refresh and they are gone. The server's RAM history is gone on restart.
- A UUID is a label, not authentication. Anyone with the ID can use that conversation.
- Blocking the UI while a request is pending avoids concurrent turns from one tab. Two tabs, or direct API calls, with the same ID can still race on the server.
- Every request sends the whole conversation to the model, so long chats cost more and will hit the context limit. There is no window or summary.
- Not done: the optional local delete or clear chat button.
