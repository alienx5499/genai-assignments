import test from "node:test";
import assert from "node:assert/strict";
import { createMemoryStore } from "../repositories/memoryStore.js";

test("unseen id has empty history", async () => {
  assert.deepEqual(await createMemoryStore().history("nope"), []);
});

test("saveTurn appends user then assistant, in order", async () => {
  const store = createMemoryStore();
  await store.saveTurn("a", "q1", "r1");
  await store.saveTurn("a", "q2", "r2");
  assert.deepEqual((await store.history("a")).map((m) => m.content), ["q1", "r1", "q2", "r2"]);
  assert.deepEqual((await store.history("a")).map((m) => m.role), ["user", "assistant", "user", "assistant"]);
});

test("ids are isolated and clear removes only one", async () => {
  const store = createMemoryStore();
  await store.saveTurn("a", "qa", "ra");
  await store.saveTurn("b", "qb", "rb");
  await store.clear("a");
  assert.deepEqual(await store.history("a"), []);
  assert.equal((await store.history("b")).length, 2);
});

test("returned history is a copy", async () => {
  const store = createMemoryStore();
  await store.saveTurn("a", "q", "r");
  (await store.history("a")).push({ role: "user", content: "injected" });
  assert.equal((await store.history("a")).length, 2);
});

test("a separate store instance starts empty (restart loses everything)", async () => {
  await createMemoryStore().saveTurn("a", "q", "r");
  assert.deepEqual(await createMemoryStore().history("a"), []);
});
