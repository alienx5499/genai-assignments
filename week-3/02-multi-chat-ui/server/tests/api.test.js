import test from "node:test";
import assert from "node:assert/strict";
import { startApp, fakeLlm } from "./helpers.js";
import { createLlm } from "../services/llm.service.js";
import { TUTOR_SYSTEM_PROMPT } from "../prompts/tutorPrompt.js";

async function withApp(opts, fn) {
  const app = await startApp(opts);
  try { await fn(app); } finally { app.close(); }
}
const contents = (messages) => messages.map((m) => m.content);

test("200 returns conversationId and response", () =>
  withApp({ llm: fakeLlm("closures keep scope") }, async ({ chat }) => {
    const res = await chat("chat-1", "explain closures");
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { conversationId: "chat-1", response: "closures keep scope" });
  }));

test("stateless first call is system + prompt; the follow-up also carries the first turn", () =>
  withApp({ llm: fakeLlm((n) => `answer ${n}`) }, async ({ chat, llm }) => {
    await chat("a", "My preferred language is JavaScript");
    await chat("a", "Which language do I prefer?");
    assert.deepEqual(llm.calls[0], [
      { role: "system", content: TUTOR_SYSTEM_PROMPT },
      { role: "user", content: "My preferred language is JavaScript" },
    ]);
    assert.deepEqual(llm.calls[1].map((m) => m.role), ["system", "user", "assistant", "user"]);
    assert.deepEqual(contents(llm.calls[1]).slice(1), [
      "My preferred language is JavaScript", "answer 1", "Which language do I prefer?",
    ]);
  }));

test("simplify-the-previous-example uses the previous assistant message", () =>
  withApp({ llm: fakeLlm((n) => (n === 1 ? "EXAMPLE-CODE" : "simpler")) }, async ({ chat, llm }) => {
    await chat("a", "show a closure");
    await chat("a", "simplify the previous example");
    assert.ok(contents(llm.calls[1]).includes("EXAMPLE-CODE"));
    assert.equal(contents(llm.calls[1]).filter((c) => c === "simplify the previous example").length, 1);
  }));

test("two ids never see each other's history", () =>
  withApp({ llm: fakeLlm((n) => `reply ${n}`) }, async ({ chat, llm }) => {
    await chat("A", "My preferred language is JavaScript");
    await chat("B", "My preferred language is Python");
    await chat("A", "which language?");
    await chat("B", "which language?");
    const seenA = contents(llm.calls[2]).join("|");
    const seenB = contents(llm.calls[3]).join("|");
    assert.match(seenA, /JavaScript/); assert.doesNotMatch(seenA, /Python/);
    assert.match(seenB, /Python/); assert.doesNotMatch(seenB, /JavaScript/);
  }));

test("DELETE clears one conversation, returns 204, leaves others alone", () =>
  withApp({}, async ({ call, chat, llm }) => {
    await chat("A", "qa"); await chat("B", "qb");
    const del = await call("DELETE", "/tutor/conversations/A");
    assert.equal(del.status, 204);
    await chat("A", "after clear"); await chat("B", "b again");
    assert.equal(llm.calls[2].length, 2); // system + prompt only
    assert.equal(llm.calls[3].length, 4); // B kept its turn
    assert.ok(contents(llm.calls[3]).includes("qb"));
  }));

test("DELETE on an unseen valid id is 204, invalid id is 400", () =>
  withApp({}, async ({ call }) => {
    assert.equal((await call("DELETE", "/tutor/conversations/never-used")).status, 204);
    assert.equal((await call("DELETE", "/tutor/conversations/bad.id")).status, 400);
  }));

test("restart (new store) forgets every history", async () => {
  const first = await startApp();
  await first.chat("a", "remember me");
  first.close();
  await withApp({}, async ({ chat, llm }) => {
    await chat("a", "do you remember?");
    assert.equal(llm.calls[0].length, 2);
  });
});

test("invalid id or prompt is 400 and the model is never called", () =>
  withApp({}, async ({ call, chat, llm }) => {
    for (const body of [
      {}, { prompt: "hi" }, { conversationId: "", prompt: "hi" }, { conversationId: "bad id", prompt: "hi" },
      { conversationId: "x".repeat(101), prompt: "hi" }, { conversationId: "a" }, { conversationId: "a", prompt: "   " },
      { conversationId: "a", prompt: 5 }, { conversationId: "a", prompt: "x".repeat(2001) },
    ])
      assert.equal((await call("POST", "/tutor/chat", body)).status, 400, JSON.stringify(body).slice(0, 60));
    assert.equal(llm.calls.length, 0);
    await chat("a", "ok now");
    assert.equal(llm.calls[0].length, 2);
  }));

test("malformed JSON is 400 and an unknown route is 404", () =>
  withApp({}, async ({ call, url, llm }) => {
    const bad = await fetch(`${url}/tutor/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{oops" });
    assert.equal(bad.status, 400);
    assert.equal((await call("GET", "/nothing")).status, 404);
    assert.equal(llm.calls.length, 0);
  }));

test("model failure is 502 and history is unchanged", () =>
  withApp({ llm: fakeLlm((n) => (n === 2 ? new Error("boom") : "fine")) }, async ({ chat, llm, store }) => {
    await chat("a", "first");
    const before = await store.history("a");
    const failed = await chat("a", "this one fails");
    assert.equal(failed.status, 502);
    assert.deepEqual(await store.history("a"), before);
    await chat("a", "third");
    assert.ok(!contents(llm.calls[2]).includes("this one fails"));
    assert.equal(contents(llm.calls[2]).filter((c) => c === "third").length, 1);
  }));

test("empty model output is 502 and nothing is saved", async () => {
  const llm = createLlm(async () => ({ invoke: async () => ({ text: "  " }) }));
  await withApp({ llm }, async ({ chat, store }) => {
    assert.equal((await chat("a", "hello")).status, 502);
    assert.deepEqual(await store.history("a"), []);
  });
});

test("unexpected store failure is 500 with a generic body", () =>
  withApp({ store: { history: async () => { throw new Error("secret detail"); } } }, async ({ chat }) => {
    const res = await chat("a", "hi");
    assert.equal(res.status, 500);
    assert.deepEqual(res.body, { error: "Server error" });
  }));
