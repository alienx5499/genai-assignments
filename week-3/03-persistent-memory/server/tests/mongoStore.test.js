import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { useMongo } from "./mongod.js";
import { createMongoStore } from "../repositories/mongoStore.js";
import { Message } from "../models/Message.js";
import { Conversation } from "../models/Conversation.js";

useMongo();

test("history is empty for an unseen ID and returns plain role/content objects", async () => {
  const store = createMongoStore();
  assert.deepEqual(await store.history("nope"), []);
  await store.saveTurn("a", "q", "r");
  assert.deepEqual(await store.history("a"), [{ role: "user", content: "q" }, { role: "assistant", content: "r" }]);
});

test("saveTurn upserts once: the title stays the first prompt, two messages per turn", async () => {
  const store = createMongoStore();
  await store.saveTurn("a", "first prompt", "r1");
  await store.saveTurn("a", "second prompt", "r2");
  assert.equal(await Conversation.countDocuments(), 1);
  assert.equal((await Conversation.findById("a").lean()).title, "first prompt");
  assert.equal(await Message.countDocuments({ conversationId: "a" }), 4);
});

test("equal timestamps fall back to _id order", async () => {
  const at = new Date("2026-01-01T00:00:00Z");
  const ids = [0, 1, 2, 3].map(() => new mongoose.Types.ObjectId());
  const doc = (i, content) => ({ _id: ids[i], conversationId: "t", role: i % 2 ? "assistant" : "user", content, createdAt: at, updatedAt: at });
  await Message.collection.insertMany([doc(3, "d"), doc(1, "b"), doc(2, "c"), doc(0, "a")]);
  assert.deepEqual((await createMongoStore().history("t")).map((m) => m.content), ["a", "b", "c", "d"]);
});

test("ids are isolated and clear removes only one", async () => {
  const store = createMongoStore();
  await store.saveTurn("a", "qa", "ra");
  await store.saveTurn("b", "qb", "rb");
  await store.clear("a");
  assert.deepEqual(await store.history("a"), []);
  assert.equal((await store.history("b")).length, 2);
  assert.deepEqual((await store.list()).map((c) => c.id), ["b"]);
});

test("list is most recently updated first", async () => {
  const store = createMongoStore();
  await store.saveTurn("a", "qa", "ra");
  await store.saveTurn("b", "qb", "rb");
  await store.saveTurn("a", "qa2", "ra2");
  assert.deepEqual((await store.list()).map((c) => c.id), ["a", "b"]);
});

test("a second store instance reads what the first wrote, and the compound index exists", async () => {
  await createMongoStore().saveTurn("a", "q", "r");
  assert.equal((await createMongoStore().history("a")).length, 2);
  const keys = (await Message.collection.indexes()).map((i) => Object.keys(i.key).join(","));
  assert.ok(keys.includes("conversationId,createdAt,_id"));
});
