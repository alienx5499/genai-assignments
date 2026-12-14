# Live request evidence: Multi-Chat UI 02 (server side, real Gemini)

Backend on 7302, the same Map-backed tutor API as assignment 01, called with the UUIDs the React app generates. Chat A = `051faeba-dc2f-4d78-b15f-2db2bef9c6e9`, chat B = `3606cd89-c23a-4035-840e-087b8354c316`. The browser run (network IDs and screenshots) is in [browser.md](browser.md).

## 1. Chat A, first message (UUID)

I sent the first message with a crypto-style UUID and checked the response echoes the same conversationId.

```bash
curl -X POST http://localhost:7302/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"051faeba-dc2f-4d78-b15f-2db2bef9c6e9","prompt":"My preferred language is JavaScript. Reply in one short sentence."}'
```

Status: **200**

```json
{
  "conversationId": "051faeba-dc2f-4d78-b15f-2db2bef9c6e9",
  "response": "Got it, we will use JavaScript for our coding adventures!"
}
```

## 2. Chat A, second message, same UUID

I reused chat A's UUID and checked the model answers JavaScript, so A's own history was sent.

```bash
curl -X POST http://localhost:7302/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"051faeba-dc2f-4d78-b15f-2db2bef9c6e9","prompt":"Which language do I prefer? Answer with one word."}'
```

Status: **200**

```json
{
  "conversationId": "051faeba-dc2f-4d78-b15f-2db2bef9c6e9",
  "response": "JavaScript"
}
```

## 3. Chat B (new UUID) asks about A

I used a different UUID and checked the answer does not know A's language, so no A history was supplied.

```bash
curl -X POST http://localhost:7302/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"3606cd89-c23a-4035-840e-087b8354c316","prompt":"Which language did I say I prefer earlier? If you do not know, say so in one sentence."}'
```

Status: **200**

```json
{
  "conversationId": "3606cd89-c23a-4035-840e-087b8354c316",
  "response": "You did not mention a preferred language earlier in our conversation."
}
```

## 4. Switch back to A: follow-up still remembers

I sent a follow-up on A's UUID and checked it still remembers JavaScript after B was used in between.

```bash
curl -X POST http://localhost:7302/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"051faeba-dc2f-4d78-b15f-2db2bef9c6e9","prompt":"Which language do I prefer? Answer with one word."}'
```

Status: **200**

```json
{
  "conversationId": "051faeba-dc2f-4d78-b15f-2db2bef9c6e9",
  "response": "JavaScript"
}
```

## 5. Invalid: ID that is not letters, digits, - or _

I sent an ID with spaces and punctuation and checked for 400.

```bash
curl -X POST http://localhost:7302/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"my chat!","prompt":"hi"}'
```

Status: **400**

```json
{
  "error": "conversationId must be 1 to 100 letters, digits, hyphens or underscores"
}
```

## 6. Invalid: empty prompt

I sent an empty prompt on a valid UUID and checked for 400.

```bash
curl -X POST http://localhost:7302/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"051faeba-dc2f-4d78-b15f-2db2bef9c6e9","prompt":""}'
```

Status: **400**

```json
{
  "error": "prompt is required"
}
```

---

Failure run: backend restarted with `GEMINI_MODEL=not-a-real-model`.

## 7. Backend returns 502 (bad model name)

I restarted the backend with GEMINI_MODEL=not-a-real-model and checked for a 502 with an error body and no assistant text.

```bash
curl -X POST http://localhost:7302/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"051faeba-dc2f-4d78-b15f-2db2bef9c6e9","prompt":"hello"}'
```

Status: **502**

```json
{
  "error": "AI provider failed"
}
```
