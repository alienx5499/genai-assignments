# Browser evidence (bonus): chat list wired to the history routes

Real Chrome (playwright-core driving the installed Chrome, 1280x900), Vite dev server on 5173 proxying /api to the backend on 7303, which uses a temporary local MongoDB. The lines below are the API calls the page made, captured by the driver. The stored chats p-1 and p-2 come from the curl run in [requests.md](requests.md). I ran the browser script twice, so there are two "Explain a closure" chats in the later screenshots.

```text
GET /api/conversations
  -> 200
# --- page opened (fresh load) ---
GET /api/conversations/p-1/messages
  -> 200
POST /api/tutor/chat conversationId=p-1 prompt="Which language do I prefer? Answer with one word."
  -> 200
POST /api/tutor/chat conversationId=03f31780-5455-4b84-9cbb-dfdbb6ad8516 prompt="Explain a closure in one sentence."
  -> 200
# --- page reloaded ---
GET /api/conversations
  -> 200
GET /api/conversations/03f31780-5455-4b84-9cbb-dfdbb6ad8516/messages
  -> 200
```

| Screenshot | What I checked |
| --- | --- |
| [01-stored-chats-listed-on-load](screenshots/01-stored-chats-listed-on-load.png) | I opened the page fresh and the sidebar listed the stored chats from `GET /api/conversations`, most recent first, next to a blank New chat. |
| [02-reopened-p-1-from-mongodb](screenshots/02-reopened-p-1-from-mongodb.png) | I clicked p-1 and its whole transcript came from `GET /api/conversations/p-1/messages`. |
| [03-followup-after-reopen](screenshots/03-followup-after-reopen.png) | I sent a follow-up in the reopened chat; the request used p-1 and the answer is JavaScript. |
| [04-new-chat-saved](screenshots/04-new-chat-saved.png) | I started a New chat (new UUID) and got an answer. |
| [05-after-refresh-all-chats-back](screenshots/05-after-refresh-all-chats-back.png) | I reloaded the page and every chat, including the one I just made, is listed again. |
| [06-reopened-new-chat-after-refresh](screenshots/06-reopened-new-chat-after-refresh.png) | I reopened the new chat after the refresh and its transcript is back. |

The list route returns only id, title and updatedAt, and the messages route returns only role and content. Neither calls the model.
