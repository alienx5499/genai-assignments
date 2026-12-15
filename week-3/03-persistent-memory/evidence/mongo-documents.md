# MongoDB documents: Persistent Memory 03

Synthetic data from the live run in [requests.md](requests.md). `mongosh` is not installed on this machine, so I read the collections with the MongoDB Node driver. The documents are exactly what `db.conversations.find()` and `db.messages.find()` return in mongosh.

## After phase 1 (p-1: three turns = 6 messages, p-2: one turn = 2 messages)

```text
conversations: 2 document(s)   messages: 8 document(s)
```

### db.conversations.find().sort({ updatedAt: -1 })

```json
[
  {
    "_id": "p-1",
    "createdAt": "2026-12-18T07:24:56.740Z",
    "title": "My preferred language is JavaScript. Reply in one short sentence.",
    "updatedAt": "2026-12-18T07:25:17.854Z"
  },
  {
    "_id": "p-2",
    "createdAt": "2026-12-18T07:25:11.314Z",
    "title": "My preferred language is Python. Reply in one short sentence.",
    "updatedAt": "2026-12-18T07:25:11.314Z"
  }
]
```

### db.messages.find().sort({ conversationId: 1, createdAt: 1, _id: 1 })

```json
[
  {
    "_id": "6b24dfc81351e13ece8dcc1f",
    "conversationId": "p-1",
    "role": "user",
    "content": "My preferred language is JavaScript. Reply in one short sentence.",
    "createdAt": "2026-12-18T07:24:56.746Z",
    "updatedAt": "2026-12-18T07:24:56.746Z"
  },
  {
    "_id": "6b24dfc81351e13ece8dcc20",
    "conversationId": "p-1",
    "role": "assistant",
    "content": "Got it, we will use JavaScript!",
    "createdAt": "2026-12-18T07:24:56.746Z",
    "updatedAt": "2026-12-18T07:24:56.746Z"
  },
  {
    "_id": "6b24dfd01351e13ece8dcc24",
    "conversationId": "p-1",
    "role": "user",
    "content": "Which language do I prefer? Answer with one word.",
    "createdAt": "2026-12-18T07:25:04.552Z",
    "updatedAt": "2026-12-18T07:25:04.552Z"
  },
  {
    "_id": "6b24dfd01351e13ece8dcc25",
    "conversationId": "p-1",
    "role": "assistant",
    "content": "JavaScript",
    "createdAt": "2026-12-18T07:25:04.552Z",
    "updatedAt": "2026-12-18T07:25:04.552Z"
  },
  {
    "_id": "6b24dfdd1351e13ece8dcc2e",
    "conversationId": "p-1",
    "role": "user",
    "content": "Which language do I prefer? Answer with one word.",
    "createdAt": "2026-12-18T07:25:17.855Z",
    "updatedAt": "2026-12-18T07:25:17.855Z"
  },
  {
    "_id": "6b24dfdd1351e13ece8dcc2f",
    "conversationId": "p-1",
    "role": "assistant",
    "content": "JavaScript",
    "createdAt": "2026-12-18T07:25:17.855Z",
    "updatedAt": "2026-12-18T07:25:17.855Z"
  },
  {
    "_id": "6b24dfd71351e13ece8dcc29",
    "conversationId": "p-2",
    "role": "user",
    "content": "My preferred language is Python. Reply in one short sentence.",
    "createdAt": "2026-12-18T07:25:11.316Z",
    "updatedAt": "2026-12-18T07:25:11.316Z"
  },
  {
    "_id": "6b24dfd71351e13ece8dcc2a",
    "conversationId": "p-2",
    "role": "assistant",
    "content": "Got it, we will use Python for our coding adventures!",
    "createdAt": "2026-12-18T07:25:11.316Z",
    "updatedAt": "2026-12-18T07:25:11.316Z"
  }
]
```

### db.messages.getIndexes()

```json
[
  {
    "name": "_id_",
    "key": {
      "_id": 1
    }
  },
  {
    "name": "conversationId_1_createdAt_1__id_1",
    "key": {
      "conversationId": 1,
      "createdAt": 1,
      "_id": 1
    }
  }
]
```

## After restart and one more turn (p-1 now 4 turns = 8 messages)

```text
conversations: 2 document(s)   messages: 10 document(s)
```

### db.conversations.find().sort({ updatedAt: -1 })

```json
[
  {
    "_id": "p-1",
    "createdAt": "2026-12-18T07:24:56.740Z",
    "title": "My preferred language is JavaScript. Reply in one short sentence.",
    "updatedAt": "2026-12-18T07:27:21.651Z"
  },
  {
    "_id": "p-2",
    "createdAt": "2026-12-18T07:25:11.314Z",
    "title": "My preferred language is Python. Reply in one short sentence.",
    "updatedAt": "2026-12-18T07:25:11.314Z"
  }
]
```

### db.messages.find().sort({ conversationId: 1, createdAt: 1, _id: 1 })

```json
[
  {
    "_id": "6b24dfc81351e13ece8dcc1f",
    "conversationId": "p-1",
    "role": "user",
    "content": "My preferred language is JavaScript. Reply in one short sentence.",
    "createdAt": "2026-12-18T07:24:56.746Z",
    "updatedAt": "2026-12-18T07:24:56.746Z"
  },
  {
    "_id": "6b24dfc81351e13ece8dcc20",
    "conversationId": "p-1",
    "role": "assistant",
    "content": "Got it, we will use JavaScript!",
    "createdAt": "2026-12-18T07:24:56.746Z",
    "updatedAt": "2026-12-18T07:24:56.746Z"
  },
  {
    "_id": "6b24dfd01351e13ece8dcc24",
    "conversationId": "p-1",
    "role": "user",
    "content": "Which language do I prefer? Answer with one word.",
    "createdAt": "2026-12-18T07:25:04.552Z",
    "updatedAt": "2026-12-18T07:25:04.552Z"
  },
  {
    "_id": "6b24dfd01351e13ece8dcc25",
    "conversationId": "p-1",
    "role": "assistant",
    "content": "JavaScript",
    "createdAt": "2026-12-18T07:25:04.552Z",
    "updatedAt": "2026-12-18T07:25:04.552Z"
  },
  {
    "_id": "6b24dfdd1351e13ece8dcc2e",
    "conversationId": "p-1",
    "role": "user",
    "content": "Which language do I prefer? Answer with one word.",
    "createdAt": "2026-12-18T07:25:17.855Z",
    "updatedAt": "2026-12-18T07:25:17.855Z"
  },
  {
    "_id": "6b24dfdd1351e13ece8dcc2f",
    "conversationId": "p-1",
    "role": "assistant",
    "content": "JavaScript",
    "createdAt": "2026-12-18T07:25:17.855Z",
    "updatedAt": "2026-12-18T07:25:17.855Z"
  },
  {
    "_id": "6b24e059e69a200c5792a11d",
    "conversationId": "p-1",
    "role": "user",
    "content": "Which language do I prefer? Answer with one word.",
    "createdAt": "2026-12-18T07:27:21.655Z",
    "updatedAt": "2026-12-18T07:27:21.655Z"
  },
  {
    "_id": "6b24e059e69a200c5792a11e",
    "conversationId": "p-1",
    "role": "assistant",
    "content": "JavaScript",
    "createdAt": "2026-12-18T07:27:21.655Z",
    "updatedAt": "2026-12-18T07:27:21.655Z"
  },
  {
    "_id": "6b24dfd71351e13ece8dcc29",
    "conversationId": "p-2",
    "role": "user",
    "content": "My preferred language is Python. Reply in one short sentence.",
    "createdAt": "2026-12-18T07:25:11.316Z",
    "updatedAt": "2026-12-18T07:25:11.316Z"
  },
  {
    "_id": "6b24dfd71351e13ece8dcc2a",
    "conversationId": "p-2",
    "role": "assistant",
    "content": "Got it, we will use Python for our coding adventures!",
    "createdAt": "2026-12-18T07:25:11.316Z",
    "updatedAt": "2026-12-18T07:25:11.316Z"
  }
]
```

## After the 502 (p-1 still 8 messages, nothing from the failed turn)

```text
conversations: 2 document(s)   messages: 10 document(s)
```

### db.conversations.find().sort({ updatedAt: -1 })

```json
[
  {
    "_id": "p-1",
    "createdAt": "2026-12-18T07:24:56.740Z",
    "title": "My preferred language is JavaScript. Reply in one short sentence.",
    "updatedAt": "2026-12-18T07:27:21.651Z"
  },
  {
    "_id": "p-2",
    "createdAt": "2026-12-18T07:25:11.314Z",
    "title": "My preferred language is Python. Reply in one short sentence.",
    "updatedAt": "2026-12-18T07:25:11.314Z"
  }
]
```

### db.messages.find().sort({ conversationId: 1, createdAt: 1, _id: 1 })

```json
[
  {
    "_id": "6b24dfc81351e13ece8dcc1f",
    "conversationId": "p-1",
    "role": "user",
    "content": "My preferred language is JavaScript. Reply in one short sentence.",
    "createdAt": "2026-12-18T07:24:56.746Z",
    "updatedAt": "2026-12-18T07:24:56.746Z"
  },
  {
    "_id": "6b24dfc81351e13ece8dcc20",
    "conversationId": "p-1",
    "role": "assistant",
    "content": "Got it, we will use JavaScript!",
    "createdAt": "2026-12-18T07:24:56.746Z",
    "updatedAt": "2026-12-18T07:24:56.746Z"
  },
  {
    "_id": "6b24dfd01351e13ece8dcc24",
    "conversationId": "p-1",
    "role": "user",
    "content": "Which language do I prefer? Answer with one word.",
    "createdAt": "2026-12-18T07:25:04.552Z",
    "updatedAt": "2026-12-18T07:25:04.552Z"
  },
  {
    "_id": "6b24dfd01351e13ece8dcc25",
    "conversationId": "p-1",
    "role": "assistant",
    "content": "JavaScript",
    "createdAt": "2026-12-18T07:25:04.552Z",
    "updatedAt": "2026-12-18T07:25:04.552Z"
  },
  {
    "_id": "6b24dfdd1351e13ece8dcc2e",
    "conversationId": "p-1",
    "role": "user",
    "content": "Which language do I prefer? Answer with one word.",
    "createdAt": "2026-12-18T07:25:17.855Z",
    "updatedAt": "2026-12-18T07:25:17.855Z"
  },
  {
    "_id": "6b24dfdd1351e13ece8dcc2f",
    "conversationId": "p-1",
    "role": "assistant",
    "content": "JavaScript",
    "createdAt": "2026-12-18T07:25:17.855Z",
    "updatedAt": "2026-12-18T07:25:17.855Z"
  },
  {
    "_id": "6b24e059e69a200c5792a11d",
    "conversationId": "p-1",
    "role": "user",
    "content": "Which language do I prefer? Answer with one word.",
    "createdAt": "2026-12-18T07:27:21.655Z",
    "updatedAt": "2026-12-18T07:27:21.655Z"
  },
  {
    "_id": "6b24e059e69a200c5792a11e",
    "conversationId": "p-1",
    "role": "assistant",
    "content": "JavaScript",
    "createdAt": "2026-12-18T07:27:21.655Z",
    "updatedAt": "2026-12-18T07:27:21.655Z"
  },
  {
    "_id": "6b24dfd71351e13ece8dcc29",
    "conversationId": "p-2",
    "role": "user",
    "content": "My preferred language is Python. Reply in one short sentence.",
    "createdAt": "2026-12-18T07:25:11.316Z",
    "updatedAt": "2026-12-18T07:25:11.316Z"
  },
  {
    "_id": "6b24dfd71351e13ece8dcc2a",
    "conversationId": "p-2",
    "role": "assistant",
    "content": "Got it, we will use Python for our coding adventures!",
    "createdAt": "2026-12-18T07:25:11.316Z",
    "updatedAt": "2026-12-18T07:25:11.316Z"
  }
]
```
