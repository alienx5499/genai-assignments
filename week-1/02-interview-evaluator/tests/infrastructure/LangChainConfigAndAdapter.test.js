import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AIMessage } from "@langchain/core/messages";
import { ConfigurationError, UpstreamModelError } from "../../src/domain/errors/DomainErrors.js";
import { loadLangChainConfig } from "../../src/infrastructure/config/LangChainConfig.js";
import { LangChainInterviewEvaluator } from "../../src/infrastructure/langchain/LangChainInterviewEvaluator.js";

describe("loadLangChainConfig", () => {
  it("throws ConfigurationError when GEMINI_API_KEY is missing", () => {
    assert.throws(() => loadLangChainConfig({}), ConfigurationError);
  });

  it("applies defaults and validates numeric env overrides", () => {
    const config = loadLangChainConfig({ GEMINI_API_KEY: "test-key" });
    assert.equal(config.model, "gemini-3.5-flash-lite");
    assert.equal(config.temperature, 0.2);
    assert.equal(config.maxOutputTokens, 800);
    assert.equal(config.port, 3002);

    assert.throws(
      () => loadLangChainConfig({ GEMINI_API_KEY: "test-key", GEMINI_TEMPERATURE: "5" }),
      ConfigurationError,
    );
  });
});

describe("LangChainInterviewEvaluator", () => {
  it("returns AIMessage text from content blocks and passes empty text to the use case", async () => {
    const blocks = new LangChainInterviewEvaluator({
      invoke: async () => new AIMessage({ content: [{ type: "text", text: "Score: 7/10" }] }),
    });
    assert.equal(await blocks.evaluate({ systemInstruction: "S", userPrompt: "U" }), "Score: 7/10");

    const empty = new LangChainInterviewEvaluator({ invoke: async () => new AIMessage("") });
    assert.equal(await empty.evaluate({ systemInstruction: "S", userPrompt: "U" }), "");
  });

  it("invokes chatModel.invoke() with SystemMessage and HumanMessage", async () => {
    let capturedMessages = null;
    const mockModel = {
      async invoke(messages) {
        capturedMessages = messages;
        return new AIMessage("Score: 4/10\nVerdict: Partially correct");
      },
    };

    const evaluator = new LangChainInterviewEvaluator(mockModel);
    const reply = await evaluator.evaluate({
      systemInstruction: "RUBRIC_SYSTEM",
      userPrompt: "CANDIDATE_USER",
    });

    assert.equal(reply, "Score: 4/10\nVerdict: Partially correct");
    assert.equal(capturedMessages.length, 2);
    assert.equal(capturedMessages[0].content, "RUBRIC_SYSTEM");
    assert.equal(capturedMessages[1].content, "CANDIDATE_USER");
  });

  it("wraps model invocation errors in UpstreamModelError", async () => {
    const failingModel = {
      async invoke() {
        throw new Error("Quota exceeded");
      },
    };
    const evaluator = new LangChainInterviewEvaluator(failingModel);

    await assert.rejects(
      () =>
        evaluator.evaluate({
          systemInstruction: "SYS",
          userPrompt: "USR",
        }),
      UpstreamModelError,
    );
  });
});
