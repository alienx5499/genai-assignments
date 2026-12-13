# Live request evidence: Memory Tutor 01 (real Gemini, in-memory Map)

Server on 7301 with `gemini-3.5-flash-lite`. Synthetic prompts only. Long text is trimmed with a note. Model replies vary, so I judge the behaviour, not the wording.

## 1. Stateless: a fresh ID has no history

I asked a fresh ID what language I prefer and checked the model could not know, because only system plus this prompt was sent.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"stateless-1","prompt":"Which programming language do I prefer? If you do not know, say so in one sentence."}'
```

Status: **200**

```json
{
  "conversationId": "stateless-1",
  "response": "I do not know which programming language you prefer because you haven't told me yet!"
}
```

## 2. Chat A states a preference

I stored the JavaScript preference under ID chat-a and checked for a 200 with the same conversationId.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"chat-a","prompt":"My preferred language is JavaScript. Reply in one short sentence."}'
```

Status: **200**

```json
{
  "conversationId": "chat-a",
  "response": "Got it, we will use JavaScript!"
}
```

## 3. Chat B states a different preference

I used a second ID, chat-b, with Python so I can test isolation next.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"chat-b","prompt":"My preferred language is Python. Reply in one short sentence."}'
```

Status: **200**

```json
{
  "conversationId": "chat-b",
  "response": "Got it, we will use Python for our coding adventures!"
}
```

## 4. Memory: A recalls JavaScript

I checked that chat-a answers JavaScript, which only works if the first turn was sent back to the model.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"chat-a","prompt":"Which language do I prefer? Answer with one word."}'
```

Status: **200**

```json
{
  "conversationId": "chat-a",
  "response": "JavaScript"
}
```

## 5. Isolation: B recalls Python, not JavaScript

I checked that chat-b answers Python and shows nothing from chat-a.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"chat-b","prompt":"Which language do I prefer? Answer with one word."}'
```

Status: **200**

```json
{
  "conversationId": "chat-b",
  "response": "Python"
}
```

## 6. Follow-up uses the previous assistant message (part 1)

I asked chat-a for a small example so the next call has an assistant message to refer to.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"chat-a","prompt":"Show a 3 line closure example in JavaScript. No explanation."}'
```

Status: **200**

```json
{
  "conversationId": "chat-a",
  "response": "```javascript\nfunction outer() {\n  let count = 0;\n  return () => ++count;\n}\n```"
}
```

## 7. Follow-up uses the previous assistant message (part 2)

I checked that 'the previous example' is understood, so the earlier assistant reply reached the model.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"chat-a","prompt":"Simplify the previous example. Reply with code only."}'
```

Status: **200**

```json
{
  "conversationId": "chat-a",
  "response": "```javascript\nconst outer = (c = 0) => () => ++c;\n```"
}
```

## 8. Clear chat A

I cleared chat-a and checked for 204 with no body.

```bash
curl -X DELETE http://localhost:7301/api/tutor/conversations/chat-a
```

Status: **204**

```json
(empty body)
```

## 9. After clear, A has no history

I checked chat-a no longer knows my language after the clear.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"chat-a","prompt":"Which language do I prefer? If you do not know, say so in one sentence."}'
```

Status: **200**

```json
{
  "conversationId": "chat-a",
  "response": "I do not know which language you prefer yet."
}
```

## 10. B is unaffected by clearing A

I checked chat-b still answers Python after chat-a was cleared.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"chat-b","prompt":"Which language do I prefer? Answer with one word."}'
```

Status: **200**

```json
{
  "conversationId": "chat-b",
  "response": "Python"
}
```

## 11. Invalid: missing conversationId

I sent no ID and checked for 400 before any model call.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"prompt":"hello"}'
```

Status: **400**

```json
{
  "error": "conversationId must be 1 to 100 letters, digits, hyphens or underscores"
}
```

## 12. Invalid: whitespace prompt

I sent a blank prompt and checked for 400.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"chat-a","prompt":"   "}'
```

Status: **400**

```json
{
  "error": "prompt is required"
}
```

## 13. Invalid: ID with a space

I sent an ID outside the allowed characters and checked for 400.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"bad id!","prompt":"hello"}'
```

Status: **400**

```json
{
  "error": "conversationId must be 1 to 100 letters, digits, hyphens or underscores"
}
```

---

Failure run: server restarted with `GEMINI_MODEL=not-a-real-model` (the model name is read from the environment, nothing else changed).

## 14. Model failure: unknown model name

I restarted the server with GEMINI_MODEL=not-a-real-model, sent a valid request and checked for 502 with a generic error body.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"chat-fail","prompt":"hello"}'
```

Status: **502**

```json
{
  "error": "AI provider failed"
}
```

---

Restart run: server stopped and started again, same code and key.

## 15. Restart: Map histories are gone

I restarted the server with the good model and asked chat-b what it prefers. It should not know, because RAM history died with the process.

```bash
curl -X POST http://localhost:7301/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"chat-b","prompt":"Which language do I prefer? If you do not know, say so in one sentence."}'
```

Status: **200**

```json
{
  "conversationId": "chat-b",
  "response": "I do not know which language you prefer yet."
}
```
