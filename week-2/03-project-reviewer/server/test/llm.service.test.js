import test from "node:test";
import assert from "node:assert/strict";
import { createLlm } from "../services/llm.service.js";
import { fakeModel } from "./helpers.js";

test("returns trimmed text, including from content parts", async () => {
  assert.equal(await createLlm(fakeModel("  hi \n")).generateText({ system: "s", user: "u" }), "hi");
  const parts = { invoke: async () => ({ content: [{ text: "a" }, { text: "b" }] }) };
  assert.equal(await createLlm(parts).generateText({ system: "s", user: "u" }), "ab");
});

test("empty output and thrown errors become 502", async () => {
  await assert.rejects(createLlm(fakeModel("  ")).generateText({ system: "s", user: "u" }), { status: 502 });
  await assert.rejects(createLlm(fakeModel(new Error("boom"))).generateText({ system: "s", user: "u" }), { status: 502 });
});
