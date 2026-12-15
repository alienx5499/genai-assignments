import test from "node:test";
import assert from "node:assert/strict";
import { createChat, appendMessage, dropLastMessage, fromServer, setMessages, DEFAULT_TITLE } from "./chats.js";

test("each new chat has its own id and an empty transcript", () => {
  const [a, b] = [createChat(), createChat()];
  assert.notEqual(a.id, b.id);
  assert.deepEqual(a.messages, []);
  assert.equal(a.title, DEFAULT_TITLE);
});

test("a reply lands only in the chat that asked, whichever chat is active", () => {
  const [a, b] = [createChat(), createChat()];
  let chats = appendMessage([a, b], a.id, { role: "user", content: "q" });
  chats = appendMessage(chats, a.id, { role: "assistant", content: "r" });
  assert.equal(chats[0].messages.length, 2);
  assert.deepEqual(chats[1].messages, []);
});

test("title comes from the first user message and is not replaced later", () => {
  const a = createChat();
  let chats = appendMessage([a], a.id, { role: "user", content: "x".repeat(150) });
  assert.equal(chats[0].title.length, 100);
  chats = appendMessage(chats, a.id, { role: "user", content: "second" });
  assert.equal(chats[0].title.length, 100);
});

test("dropLastMessage removes only the failed prompt and does not mutate", () => {
  const a = createChat();
  const before = appendMessage([a], a.id, { role: "user", content: "q" });
  const after = dropLastMessage(before, a.id);
  assert.deepEqual(after[0].messages, []);
  assert.equal(before[0].messages.length, 1);
});

test("a chat listed by the server starts unloaded, then fills in only that chat", () => {
  const [stored, other] = [fromServer({ id: "s1", title: "old" }), createChat()];
  assert.equal(stored.loaded, false);
  assert.equal(other.loaded, true);
  const chats = setMessages([stored, other], "s1", [{ role: "user", content: "q" }]);
  assert.equal(chats[0].loaded, true);
  assert.equal(chats[0].messages.length, 1);
  assert.deepEqual(chats[1].messages, []);
});
