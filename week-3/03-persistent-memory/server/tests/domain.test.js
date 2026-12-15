import test from "node:test";
import assert from "node:assert/strict";
import { parseConversationId, parsePrompt, parseChatInput, buildMessages, makeTitle, LIMITS } from "../domain/conversation.js";
import { InputError } from "../errors.js";

test("conversation id: 1 to 100 letters, digits, hyphens, underscores", () => {
  for (const ok of ["a", "chat-1", "A_b-9", "x".repeat(100), crypto.randomUUID()])
    assert.equal(parseConversationId(ok), ok);
  for (const bad of ["", "x".repeat(101), "has space", "a/b", "é", "a.b", undefined, null, 5, {}])
    assert.throws(() => parseConversationId(bad), InputError);
});

test("prompt: trimmed, required, limited", () => {
  assert.equal(parsePrompt("  hi  "), "hi");
  for (const bad of ["", "   ", undefined, 7, "x".repeat(LIMITS.prompt + 1)])
    assert.throws(() => parsePrompt(bad), InputError);
  assert.equal(parsePrompt("x".repeat(LIMITS.prompt)).length, LIMITS.prompt);
});

test("chat input needs both fields and tolerates a missing body", () => {
  assert.deepEqual(parseChatInput({ conversationId: "a", prompt: " q " }), { conversationId: "a", prompt: "q" });
  assert.throws(() => parseChatInput({ prompt: "q" }), InputError);
  assert.throws(() => parseChatInput({ conversationId: "a" }), InputError);
  assert.throws(() => parseChatInput(undefined), InputError);
});

test("buildMessages: system first, history in order, current prompt once at the end", () => {
  const history = [
    { role: "user", content: "u1", extra: "dropped" },
    { role: "assistant", content: "a1" },
  ];
  const messages = buildMessages("SYS", history, "now");
  assert.deepEqual(messages, [
    { role: "system", content: "SYS" },
    { role: "user", content: "u1" },
    { role: "assistant", content: "a1" },
    { role: "user", content: "now" },
  ]);
  assert.equal(messages.filter((m) => m.content === "now").length, 1);
  assert.equal(messages.filter((m) => m.role === "system").length, 1);
  assert.equal(history.length, 2);
});

test("buildMessages with no history is the stateless shape: system + current prompt", () => {
  assert.deepEqual(buildMessages("SYS", [], "q"), [
    { role: "system", content: "SYS" },
    { role: "user", content: "q" },
  ]);
});

test("title is the prompt cut to 100 characters", () => {
  assert.equal(makeTitle("short"), "short");
  assert.equal(makeTitle("x".repeat(150)).length, 100);
});
