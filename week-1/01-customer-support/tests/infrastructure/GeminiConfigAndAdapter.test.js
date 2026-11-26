import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ConfigurationError, UpstreamModelError } from "../../src/domain/errors/DomainErrors.js";
import { loadGeminiConfig } from "../../src/infrastructure/config/GeminiConfig.js";
import { GeminiSupportReplyGenerator } from "../../src/infrastructure/gemini/GeminiSupportReplyGenerator.js";

describe("loadGeminiConfig", () => {
  it("throws ConfigurationError when GEMINI_API_KEY is missing", () => {
    assert.throws(() => loadGeminiConfig({}), ConfigurationError);
    assert.throws(() => loadGeminiConfig({ GEMINI_API_KEY: "   " }), ConfigurationError);
  });

  it("applies defaults and validates numeric overrides", () => {
    const config = loadGeminiConfig({ GEMINI_API_KEY: "test-key" });
    assert.equal(config.apiKey, "test-key");
    assert.equal(config.model, "gemini-3.5-flash-lite");
    assert.equal(config.timeoutMs, 15000);
    assert.equal(config.port, 3001);

    assert.throws(
      () => loadGeminiConfig({ GEMINI_API_KEY: "test-key", PORT: "abc" }),
      ConfigurationError,
    );
  });
});

describe("GeminiSupportReplyGenerator", () => {
  it("invokes aiClient.models.generateContent with model, contents, and systemInstruction", async () => {
    let capturedParams = null;
    const mockClient = {
      models: {
        async generateContent(params) {
          capturedParams = params;
          return { text: "Policy-compliant response." };
        },
      },
    };

    const generator = new GeminiSupportReplyGenerator(mockClient, "gemini-3.5-flash-lite");
    const reply = await generator.generateReply({
      systemInstruction: "SYSTEM_RULES",
      userPrompt: "USER_DATA",
    });

    assert.equal(reply, "Policy-compliant response.");
    assert.deepEqual(capturedParams, {
      model: "gemini-3.5-flash-lite",
      contents: "USER_DATA",
      config: { systemInstruction: "SYSTEM_RULES" },
    });
  });

  it("passes empty SDK text through so the use case owns the empty-reply rule", async () => {
    const emptyClient = { models: { generateContent: async () => ({}) } };
    const generator = new GeminiSupportReplyGenerator(emptyClient, "gemini-3.5-flash-lite");

    assert.equal(await generator.generateReply({ systemInstruction: "S", userPrompt: "U" }), "");
  });

  it("wraps SDK errors into UpstreamModelError", async () => {
    const failingClient = {
      models: {
        async generateContent() {
          throw new Error("Network timeout");
        },
      },
    };

    const generator = new GeminiSupportReplyGenerator(failingClient, "gemini-3.5-flash-lite");

    await assert.rejects(
      () =>
        generator.generateReply({
          systemInstruction: "SYSTEM_RULES",
          userPrompt: "USER_DATA",
        }),
      UpstreamModelError,
    );
  });
});
