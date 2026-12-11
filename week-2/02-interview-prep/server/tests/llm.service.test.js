import test from "node:test";
import assert from "node:assert/strict";
import { createLlm } from "../services/llm.service.js";
import { ProviderError } from "../errors.js";

const model = (result) => async () => ({ invoke: async () => result });

test("returns trimmed final text only", async () => {
  const llm = createLlm(model({ text: "  hello \n", response_metadata: { x: 1 } }));
  assert.equal(await llm("sys", "user"), "hello");
});

test("empty or whitespace output is a ProviderError", async () => {
  for (const text of ["", "   ", undefined])
    await assert.rejects(createLlm(model({ text }))("s", "u"), ProviderError);
});

test("provider failure, including a missing key at load time, is a ProviderError", async () => {
  await assert.rejects(createLlm(async () => ({ invoke: async () => { throw new Error("quota"); } }))("s", "u"), ProviderError);
  await assert.rejects(createLlm(async () => { throw new Error("Missing GEMINI_API_KEY"); })("s", "u"), ProviderError);
});

test("model is loaded lazily and only once", async () => {
  let loads = 0;
  const llm = createLlm(async () => { loads++; return { invoke: async () => ({ text: "ok" }) }; });
  assert.equal(loads, 0);
  await llm("s", "u"); await llm("s", "u");
  assert.equal(loads, 1);
});
