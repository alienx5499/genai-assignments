import test from "node:test";
import assert from "node:assert/strict";
import { createLlm } from "../services/llm.service.js";
import { ProviderError } from "../errors.js";

const model = (result) => async () => ({ invoke: async () => result });

test("returns trimmed final text only", async () => {
  assert.equal(await createLlm(model({ text: "  hello \n", meta: 1 }))([]), "hello");
});

test("empty or whitespace output is a ProviderError", async () => {
  for (const text of ["", "   ", undefined])
    await assert.rejects(createLlm(model({ text }))([]), ProviderError);
});

test("provider failure, including a missing key at load time, is a ProviderError", async () => {
  await assert.rejects(createLlm(async () => ({ invoke: async () => { throw new Error("quota"); } }))([]), ProviderError);
  await assert.rejects(createLlm(async () => { throw new Error("Missing GEMINI_API_KEY"); })([]), ProviderError);
});

test("passes the message list through untouched", async () => {
  let seen;
  const messages = [{ role: "system", content: "s" }, { role: "user", content: "u" }];
  await createLlm(async () => ({ invoke: async (m) => { seen = m; return { text: "ok" }; } }))(messages);
  assert.deepEqual(seen, messages);
});

test("model is loaded lazily and only once", async () => {
  let loads = 0;
  const llm = createLlm(async () => { loads++; return { invoke: async () => ({ text: "ok" }) }; });
  assert.equal(loads, 0);
  await llm([]); await llm([]);
  assert.equal(loads, 1);
});
