import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { startApp, fakeLlm } from "./helpers.js";
import { useMongo } from "./mongod.js";
import { createLlm } from "../services/llm.service.js";
import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";
import { connectDB } from "../config/db.js";
import { createMongoStore } from "../repositories/mongoStore.js";

const ctx = useMongo();
async function withApp(opts, fn) {
  const app = await startApp(opts);
  try { await fn(app); } finally { app.close(); }
}
const contents = (messages) => messages.map((m) => m.content);
const counts = async () => [await Conversation.countDocuments(), await Message.countDocuments()];

test("fresh ID, first successful turn: one conversation and two message documents", () =>
  withApp({ llm: fakeLlm("hi back") }, async ({ chat }) => {
    const res = await chat("chat-1", "hello tutor");
    assert.deepEqual(res.body, { conversationId: "chat-1", response: "hi back" });
    assert.deepEqual(await counts(), [1, 2]);
  }));

test("second turn, same ID: same metadata, four messages, follow-up carries the first turn", () =>
  withApp({ llm: fakeLlm((n) => `reply ${n}`) }, async ({ chat, llm }) => {
    await chat("chat-1", "My preferred language is JavaScript");
    const before = await Conversation.findById("chat-1").lean();
    await chat("chat-1", "Which language do I prefer?");
    const after = await Conversation.findById("chat-1").lean();
    assert.deepEqual(await counts(), [1, 4]);
    assert.equal(after.title, before.title);
    assert.deepEqual(contents(llm.calls[1]).slice(1), ["My preferred language is JavaScript", "reply 1", "Which language do I prefer?"]);
  }));

test("a different ID gets no messages from the first conversation", () =>
  withApp({ llm: fakeLlm((n) => `reply ${n}`) }, async ({ chat, llm }) => {
    await chat("A", "My preferred language is JavaScript");
    await chat("B", "My preferred language is Python");
    await chat("A", "which?"); await chat("B", "which?");
    assert.doesNotMatch(contents(llm.calls[2]).join("|"), /Python/);
    assert.doesNotMatch(contents(llm.calls[3]).join("|"), /JavaScript/);
  }));

test("restart: a new connection, store and app still remember the ID", async () => {
  const first = await startApp({ llm: fakeLlm("stored answer") });
  await first.chat("persist-1", "remember this");
  first.close();
  await mongoose.disconnect();
  await connectDB(ctx.uri);
  await withApp({}, async ({ chat, llm }) => {
    await chat("persist-1", "what did I say?");
    assert.deepEqual(contents(llm.calls[0]).slice(1), ["remember this", "stored answer", "what did I say?"]);
  });
});

test("invalid ID or prompt is 400, the model is not called, nothing is written", () =>
  withApp({}, async ({ call, llm }) => {
    for (const body of [{}, { prompt: "hi" }, { conversationId: "bad id", prompt: "hi" }, { conversationId: "a", prompt: "  " }, { conversationId: "x".repeat(101), prompt: "hi" }])
      assert.equal((await call("POST", "/tutor/chat", body)).status, 400);
    assert.equal(llm.calls.length, 0);
    assert.deepEqual(await counts(), [0, 0]);
  }));

test("provider failure is 502 and nothing is written; empty output is 502 too", async () => {
  await withApp({ llm: fakeLlm(new Error("boom")) }, async ({ chat }) => {
    assert.equal((await chat("a", "hello")).status, 502);
    assert.deepEqual(await counts(), [0, 0]);
  });
  const empty = createLlm(async () => ({ invoke: async () => ({ text: " " }) }));
  await withApp({ llm: empty }, async ({ chat }) => {
    assert.equal((await chat("a", "hello")).status, 502);
    assert.deepEqual(await counts(), [0, 0]);
  });
});

test("failure after a good turn leaves the stored history exactly as it was", () =>
  withApp({ llm: fakeLlm((n) => (n === 2 ? new Error("boom") : "fine")) }, async ({ chat, llm }) => {
    await chat("a", "first");
    assert.equal((await chat("a", "second")).status, 502);
    assert.deepEqual(await counts(), [1, 2]);
    await chat("a", "third");
    assert.ok(!contents(llm.calls[2]).includes("second"));
  }));

test("DELETE removes one conversation and its messages only", () =>
  withApp({}, async ({ call, chat }) => {
    await chat("A", "qa"); await chat("B", "qb");
    assert.equal((await call("DELETE", "/tutor/conversations/A")).status, 204);
    assert.deepEqual(await counts(), [1, 2]);
    assert.equal((await call("GET", "/conversations/A/messages")).status, 404);
    assert.equal((await call("GET", "/conversations/B/messages")).status, 200);
  }));

test("GET /conversations lists titles, latest activity first, without calling the model", () =>
  withApp({}, async ({ call, chat, llm }) => {
    await chat("A", "first topic"); await chat("B", "second topic"); await chat("A", "more on first");
    const calls = llm.calls.length;
    const res = await call("GET", "/conversations");
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.map((c) => [c.id, c.title]), [["A", "first topic"], ["B", "second topic"]]);
    assert.ok(Date.parse(res.body[0].updatedAt) >= Date.parse(res.body[1].updatedAt));
    assert.deepEqual(Object.keys(res.body[0]).sort(), ["id", "title", "updatedAt"]);
    assert.equal(llm.calls.length, calls);
  }));

test("title is the first prompt cut to 100 characters", () =>
  withApp({}, async ({ call, chat }) => {
    await chat("A", "x".repeat(150));
    assert.equal((await call("GET", "/conversations")).body[0].title.length, 100);
  }));

test("GET messages returns ordered role/content only; unknown is 404; bad ID is 400", () =>
  withApp({ llm: fakeLlm((n) => `reply ${n}`) }, async ({ call, chat }) => {
    await chat("A", "q1"); await chat("A", "q2");
    const res = await call("GET", "/conversations/A/messages");
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, {
      conversationId: "A",
      messages: [
        { role: "user", content: "q1" }, { role: "assistant", content: "reply 1" },
        { role: "user", content: "q2" }, { role: "assistant", content: "reply 2" },
      ],
    });
    assert.equal((await call("GET", "/conversations/nope/messages")).status, 404);
    assert.equal((await call("GET", "/conversations/bad.id/messages")).status, 400);
  }));

test("database unavailable: controlled 500 on every route, no false success", () =>
  withApp({}, async ({ call, chat }) => {
    await mongoose.disconnect();
    const res = await chat("a", "hello");
    assert.equal(res.status, 500);
    assert.deepEqual(res.body, { error: "Server error" });
    assert.equal((await call("GET", "/conversations")).status, 500);
    assert.equal((await call("GET", "/conversations/a/messages")).status, 500);
  }));

test("write failure after a good model reply is 500, not a success", async () => {
  const store = { ...createMongoStore(), saveTurn: async () => { throw new Error("disk full"); } };
  await withApp({ store }, async ({ chat, llm }) => {
    const res = await chat("a", "hello");
    assert.equal(res.status, 500);
    assert.equal(llm.calls.length, 1);
    assert.deepEqual(await counts(), [0, 0]);
  });
});
