import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AnswerHelpdeskQueryUseCase } from "../../src/application/helpdesk/AnswerHelpdeskQueryUseCase.js";
import { UpstreamModelError, ValidationError } from "../../src/domain/errors/DomainErrors.js";
import { LangChainHelpdeskAgent } from "../../src/infrastructure/agents/LangChainHelpdeskAgent.js";
import { createUniversityInfoTool } from "../../src/infrastructure/tools/UniversityInfoTool.js";

describe("UniversityInfoTool (Zod schema + execution log)", () => {
  it("invokes tool with valid topic and logs execution", async () => {
    const logs = [];
    const infoTool = createUniversityInfoTool({
      info(msg) {
        logs.push(msg);
      },
    });

    const rawOutput = await infoTool.invoke({ topic: "library" });
    const parsed = JSON.parse(rawOutput);
    assert.equal(parsed.found, true);
    assert.ok(parsed.information.includes("8 AM to 10 PM"));
    assert.ok(logs[0].includes('requested topic="library"'));

    const missingOutput = await infoTool.invoke({ topic: "hostel wifi" });
    assert.equal(JSON.parse(missingOutput).found, false);
  });

  it("rejects invalid argument types via Zod schema", async () => {
    const infoTool = createUniversityInfoTool({ info() {} });
    await assert.rejects(() => infoTool.invoke({ topic: "" }));
    await assert.rejects(() => infoTool.invoke({ topic: 123 }));
  });
});

describe("AnswerHelpdeskQueryUseCase & LangChainHelpdeskAgent", () => {
  it("skips agent when prompt validation fails", async () => {
    let calls = 0;
    const useCase = new AnswerHelpdeskQueryUseCase({
      async answer() {
        calls += 1;
        return "ok";
      },
    });

    await assert.rejects(() => useCase.execute({ prompt: "   " }), ValidationError);
    assert.equal(calls, 0);
  });

  it("extracts final AI answer only and wraps upstream errors", async () => {
    const agentAdapter = new LangChainHelpdeskAgent(
      {
        async invoke() {
          return {
            messages: [
              { type: "human", content: "When must I pay fees?" },
              { type: "tool", name: "get_university_information", content: "{}" },
              { type: "ai", content: "The semester fee payment deadline is December 5." },
            ],
          };
        },
      },
      { info() {} },
    );

    const text = await agentAdapter.answer("When must I pay fees?");
    assert.equal(text, "The semester fee payment deadline is December 5.");

    const failingAdapter = new LangChainHelpdeskAgent(
      {
        async invoke() {
          throw new Error("API down");
        },
      },
      { info() {} },
    );
    await assert.rejects(() => failingAdapter.answer("hi"), UpstreamModelError);
  });
});

describe("LangChainHelpdeskAgent final message extraction", () => {
  const traceAgent = (messages) =>
    new LangChainHelpdeskAgent(
      {
        async invoke() {
          return { messages };
        },
      },
      { info() {} },
    );

  it("does not fall back to intermediate AI text when the final AI message is empty", async () => {
    const agent = traceAgent([
      { type: "ai", content: "Let me check that.", tool_calls: [{ name: "x", args: {} }] },
      { type: "tool", name: "x", content: "{}" },
      { type: "ai", content: "" },
    ]);
    await assert.rejects(() => agent.answer("hi"), UpstreamModelError);
  });

  it("rejects a trace that ends on a tool message", async () => {
    const agent = traceAgent([
      { type: "ai", content: "Calling a tool.", tool_calls: [{ name: "x", args: {} }] },
      { type: "tool", name: "x", content: "{}" },
    ]);
    await assert.rejects(() => agent.answer("hi"), UpstreamModelError);
  });

  it("joins text blocks of the final AI message", async () => {
    const agent = traceAgent([
      {
        type: "ai",
        content: [
          { type: "text", text: "Part one." },
          { type: "text", text: "Part two." },
        ],
      },
    ]);
    assert.equal(await agent.answer("hi"), "Part one.\nPart two.");
  });
});
