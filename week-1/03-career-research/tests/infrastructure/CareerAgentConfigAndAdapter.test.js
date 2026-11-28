import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AIMessage, HumanMessage, ToolMessage } from "@langchain/core/messages";
import { ConfigurationError, UpstreamModelError } from "../../src/domain/errors/DomainErrors.js";
import {
  extractFinalAgentResponse,
  LangChainCareerResearchAgent,
} from "../../src/infrastructure/agents/LangChainCareerResearchAgent.js";
import { loadCareerAgentConfig } from "../../src/infrastructure/config/CareerAgentConfig.js";

describe("loadCareerAgentConfig", () => {
  it("requires both GEMINI_API_KEY and TAVILY_API_KEY", () => {
    assert.throws(() => loadCareerAgentConfig({}), ConfigurationError);
    assert.throws(
      () => loadCareerAgentConfig({ GEMINI_API_KEY: "gemini-only" }),
      ConfigurationError,
    );
    assert.throws(
      () => loadCareerAgentConfig({ TAVILY_API_KEY: "tavily-only" }),
      ConfigurationError,
    );
  });

  it("loads defaults and validates numeric overrides", () => {
    const config = loadCareerAgentConfig({
      GEMINI_API_KEY: "g-key",
      TAVILY_API_KEY: "t-key",
    });

    assert.equal(config.model, "gemini-3.5-flash-lite");
    assert.equal(config.tavilyMaxResults, 5);
    assert.equal(config.port, 3003);
  });
});

describe("extractFinalAgentResponse & LangChainCareerResearchAgent", () => {
  const toolMessage = new ToolMessage({
    name: "tavily_search",
    tool_call_id: "call_1",
    content: '{"results":[{"url":"https://a.com"}]}',
  });

  it("extracts only the final AI message text and ignores intermediate tool payloads", () => {
    const trace = {
      messages: [
        new HumanMessage("Analyze Backend Developer"),
        new AIMessage({
          content: "",
          tool_calls: [{ id: "call_1", name: "tavily_search", args: { query: "backend" } }],
        }),
        toolMessage,
        new AIMessage({
          content: [
            { type: "text", text: "1. Current Market Requirements\nSource: https://a.com" },
          ],
        }),
      ],
    };

    const extracted = extractFinalAgentResponse(trace);
    assert.equal(extracted.text, "1. Current Market Requirements\nSource: https://a.com");
    assert.deepEqual(extracted.executedTools, ["tavily_search"]);
  });

  it("never falls back to an earlier intermediate AI message when the final one is empty", () => {
    const trace = {
      messages: [
        new HumanMessage("Analyze Backend Developer"),
        new AIMessage("Let me search for current backend requirements."),
        toolMessage,
        new AIMessage(""),
      ],
    };

    assert.equal(extractFinalAgentResponse(trace).text, "");
  });

  it("invokes agent.invoke with user message array and wraps failures", async () => {
    const logs = [];
    const agent = new LangChainCareerResearchAgent(
      {
        async invoke(input) {
          assert.equal(input.messages[0].role, "user");
          return { messages: [toolMessage, new AIMessage("Final roadmap response")] };
        },
      },
      {
        info(msg) {
          logs.push(msg);
        },
      },
    );

    const text = await agent.analyze("Profile message");
    assert.equal(text, "Final roadmap response");
    assert.ok(logs[0].includes("tavily_search"));

    const failingAgent = new LangChainCareerResearchAgent(
      {
        async invoke() {
          throw new Error("Tavily rate limited");
        },
      },
      { info() {} },
    );

    await assert.rejects(() => failingAgent.analyze("Profile"), UpstreamModelError);
  });
});
