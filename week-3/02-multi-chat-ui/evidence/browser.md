# Browser evidence: Multi-Chat UI 02

Real Chrome (playwright-core driving the installed Chrome, 1280x900), Vite dev server on 5173 proxying /api to the backend on 7302. The network lines are the request bodies the page sent, captured by the driver, not typed by hand.

## Run 1: normal backend

```text
POST /api/tutor/chat conversationId=c0c888d1-b270-44b7-986e-f5f61de2405a prompt="My preferred language is JavaScript. Reply in one short sent"
  -> 200
POST /api/tutor/chat conversationId=c0c888d1-b270-44b7-986e-f5f61de2405a prompt="Which language do I prefer? Answer with one word."
# while the 2nd request was pending, every sidebar button disabled: true
  -> 200
POST /api/tutor/chat conversationId=d54edcb9-fa43-4f9c-863a-8c4b3d0fbcfa prompt="Which language did I say I prefer earlier? If you do not kno"
  -> 200
POST /api/tutor/chat conversationId=c0c888d1-b270-44b7-986e-f5f61de2405a prompt="Show a 2 line example in that language. Code only."
  -> 200
```

| Screenshot | What I checked |
| --- | --- |
| [01-chat-a-two-messages](screenshots/01-chat-a-two-messages.png) | I sent two messages in chat A and both requests above carry the same UUID. |
| [02-new-chat-blank](screenshots/02-new-chat-blank.png) | I clicked New chat and got a new list entry with a blank transcript. |
| [03-chat-b-has-no-history-of-a](screenshots/03-chat-b-has-no-history-of-a.png) | I asked B about A's language and the tutor said it does not know, so no A history was sent. |
| [04-switched-back-to-a](screenshots/04-switched-back-to-a.png) | I switched back to A and its transcript was restored. |
| [05-a-followup-same-id](screenshots/05-a-followup-same-id.png) | I sent a follow-up in A and the request used A's UUID again; the answer used A's earlier context. |
| [06-after-refresh-list-is-gone](screenshots/06-after-refresh-list-is-gone.png) | I reloaded the page and the list is back to one blank chat with a new UUID, as the sidebar note says. |

While the second request was pending, every sidebar button (New chat and each chat) was disabled, so a reply cannot land in the wrong chat. The reply is also written to the ID captured before the request, as a second guard.

## Run 2: backend returns 502

Backend restarted with `GEMINI_MODEL=not-a-real-model`.

```text
POST /api/tutor/chat conversationId=73de2e26-906b-42fb-8565-15d086b37e70 prompt="hello"
  -> 502
# error text: Request failed: AI provider failed. Your message was not saved, try again.
# assistant bubbles shown: 0; draft restored: hello
```

[07-error-502-no-fake-reply](screenshots/07-error-502-no-fake-reply.png): The log above is from the real run with the bad model name. After I restyled the UI I retook this screenshot by replaying that same 502 response in the browser, so the page state matches the real run. I checked that the error banner is visible, no tutor bubble was added, and my text is back in the input so I can retry.
