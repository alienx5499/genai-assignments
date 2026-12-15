# Live request evidence: Persistent Memory 03 (real Gemini, real MongoDB)

Server on 7303, temporary local `mongod` on 49479 (dbpath in a temp folder, database `w3_memory_tutor`). Synthetic prompts only. Long text is trimmed with a note. Document dumps are in [mongo-documents.md](mongo-documents.md).

## 1. First turn on a fresh ID

I sent the first message for p-1 and checked a 200; the Mongo dump shows one conversation and two messages.

```bash
curl -X POST http://localhost:7303/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"p-1","prompt":"My preferred language is JavaScript. Reply in one short sentence."}'
```

Status: **200**

```json
{
  "conversationId": "p-1",
  "response": "Got it, we will use JavaScript!"
}
```

## 2. Second turn, same ID

I sent a follow-up on p-1 and checked it recalls JavaScript; the dump shows the same conversation and four messages.

```bash
curl -X POST http://localhost:7303/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"p-1","prompt":"Which language do I prefer? Answer with one word."}'
```

Status: **200**

```json
{
  "conversationId": "p-1",
  "response": "JavaScript"
}
```

## 3. A different ID

I used p-2 with Python so I can check the two conversations stay apart.

```bash
curl -X POST http://localhost:7303/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"p-2","prompt":"My preferred language is Python. Reply in one short sentence."}'
```

Status: **200**

```json
{
  "conversationId": "p-2",
  "response": "Got it, we will use Python for our coding adventures!"
}
```

## 4. Isolation: p-1 still answers JavaScript

I asked p-1 again after p-2 was written and checked no Python leaked into its answer.

```bash
curl -X POST http://localhost:7303/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"p-1","prompt":"Which language do I prefer? Answer with one word."}'
```

Status: **200**

```json
{
  "conversationId": "p-1",
  "response": "JavaScript"
}
```

## 5. List conversations

I checked the list has p-1 (updated most recently) before p-2, with titles taken from the first prompt.

```bash
curl -X GET http://localhost:7303/api/conversations
```

Status: **200**

```json
[
  {
    "id": "p-1",
    "title": "My preferred language is JavaScript. Reply in one short sentence.",
    "updatedAt": "2026-12-18T07:25:17.854Z"
  },
  {
    "id": "p-2",
    "title": "My preferred language is Python. Reply in one short sentence.",
    "updatedAt": "2026-12-18T07:25:11.314Z"
  }
]
```

## 6. Read an existing conversation

I checked p-1 returns its messages oldest first as role and content only.

```bash
curl -X GET http://localhost:7303/api/conversations/p-1/messages
```

Status: **200**

```json
{
  "conversationId": "p-1",
  "messages": [
    {
      "role": "user",
      "content": "My preferred language is JavaScript. Reply in one short sentence."
    },
    {
      "role": "assistant",
      "content": "Got it, we will use JavaScript!"
    },
    {
      "role": "user",
      "content": "Which language do I prefer? Answer with one word."
    },
    {
      "role": "assistant",
      "content": "JavaScript"
    },
    {
      "role": "user",
      "content": "Which language do I prefer? Answer with one word."
    },
    {
      "role": "assistant",
      "content": "JavaScript"
    }
  ]
}
```

## 7. Unknown conversation

I asked for an ID that was never stored and checked for 404.

```bash
curl -X GET http://localhost:7303/api/conversations/never-used/messages
```

Status: **404**

```json
{
  "error": "Conversation not found"
}
```

## 8. Invalid ID on chat

I sent an ID with a space and checked for 400 before any database or model call.

```bash
curl -X POST http://localhost:7303/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"bad id","prompt":"hello"}'
```

Status: **400**

```json
{
  "error": "conversationId must be 1 to 100 letters, digits, hyphens or underscores"
}
```

## 9. Invalid ID on read

I used a dot in the ID on the history route and checked for 400.

```bash
curl -X GET http://localhost:7303/api/conversations/bad.id/messages
```

Status: **400**

```json
{
  "error": "conversationId must be 1 to 100 letters, digits, hyphens or underscores"
}
```

---

Restart run: server process killed and started again. MongoDB kept running with the same data.

## 10. After restart: same ID remembers

I stopped the server process, started it again, and asked p-1 for its language. A Map would have forgotten; Mongo did not.

```bash
curl -X POST http://localhost:7303/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"p-1","prompt":"Which language do I prefer? Answer with one word."}'
```

Status: **200**

```json
{
  "conversationId": "p-1",
  "response": "JavaScript"
}
```

## 11. After restart: history is still there

I read p-1 back after the restart and checked all earlier turns plus the new one are there in order.

```bash
curl -X GET http://localhost:7303/api/conversations/p-1/messages
```

Status: **200**

```json
{
  "conversationId": "p-1",
  "messages": [
    {
      "role": "user",
      "content": "My preferred language is JavaScript. Reply in one short sentence."
    },
    {
      "role": "assistant",
      "content": "Got it, we will use JavaScript!"
    },
    {
      "role": "user",
      "content": "Which language do I prefer? Answer with one word."
    },
    {
      "role": "assistant",
      "content": "JavaScript"
    },
    {
      "role": "user",
      "content": "Which language do I prefer? Answer with one word."
    },
    {
      "role": "assistant",
      "content": "JavaScript"
    },
    {
      "role": "user",
      "content": "Which language do I prefer? Answer with one word."
    },
    {
      "role": "assistant",
      "content": "JavaScript"
    }
  ]
}
```

---

Provider failure run: server restarted with `GEMINI_MODEL=not-a-real-model`.

## 12. Provider failure: nothing written

I restarted the server with GEMINI_MODEL=not-a-real-model, sent a turn on p-1 and checked for 502.

```bash
curl -X POST http://localhost:7303/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"p-1","prompt":"This turn must not be saved."}'
```

Status: **502**

```json
{
  "error": "AI provider failed"
}
```

## 13. History unchanged after the 502

I read p-1 back and checked the failed prompt is not stored (same messages as before).

```bash
curl -X GET http://localhost:7303/api/conversations/p-1/messages
```

Status: **200**

```json
{
  "conversationId": "p-1",
  "messages": [
    {
      "role": "user",
      "content": "My preferred language is JavaScript. Reply in one short sentence."
    },
    {
      "role": "assistant",
      "content": "Got it, we will use JavaScript!"
    },
    {
      "role": "user",
      "content": "Which language do I prefer? Answer with one word."
    },
    {
      "role": "assistant",
      "content": "JavaScript"
    },
    {
      "role": "user",
      "content": "Which language do I prefer? Answer with one word."
    },
    {
      "role": "assistant",
      "content": "JavaScript"
    },
    {
      "role": "user",
      "content": "Which language do I prefer? Answer with one word."
    },
    {
      "role": "assistant",
      "content": "JavaScript"
    }
  ]
}
```

---

Database failure run: `mongod` stopped (SIGTERM to its PID) while the server kept running.

## 14. Database unavailable: chat

I stopped mongod while the server was running, sent a turn and checked for a controlled 500 with a generic body, not a fake success.

```bash
curl -X POST http://localhost:7303/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"p-1","prompt":"hello"}'
```

Status: **500**

```json
{
  "error": "Server error"
}
```

## 15. Database unavailable: list

With mongod still stopped I called the list route and checked for 500.

```bash
curl -X GET http://localhost:7303/api/conversations
```

Status: **500**

```json
{
  "error": "Server error"
}
```
