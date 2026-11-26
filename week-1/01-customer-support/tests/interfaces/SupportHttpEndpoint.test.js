import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { DraftSupportReplyUseCase } from "../../src/application/support/DraftSupportReplyUseCase.js";
import { UpstreamModelError } from "../../src/domain/errors/DomainErrors.js";
import { createApp } from "../../src/interfaces/http/createApp.js";
import { SupportController } from "../../src/interfaces/http/SupportController.js";

describe("POST /support/reply HTTP integration", () => {
  let server;
  let baseUrl;
  let nextReplyBehaviour;
  let modelInvocationCount = 0;

  before(async () => {
    const stubGenerator = {
      async generateReply(prompt) {
        modelInvocationCount += 1;
        return nextReplyBehaviour(prompt);
      },
    };
    const useCase = new DraftSupportReplyUseCase(stubGenerator);
    const silentLogger = { error() {} };
    const controller = new SupportController(useCase, silentLogger);
    const app = createApp(controller);

    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it("returns HTTP 200 and response string for valid customer support requests", async () => {
    nextReplyBehaviour = () =>
      "Dear Rahul, damaged products are eligible for replacement after verification.";

    const res = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Rahul",
        complaint: "I received a damaged product yesterday.",
        tone: "professional",
      }),
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.deepEqual(data, {
      response: "Dear Rahul, damaged products are eligible for replacement after verification.",
    });
  });

  it("handles all policy acceptance scenarios with policy context supplied", async () => {
    const scenarios = [
      {
        customerName: "Asha",
        complaint: "I want to return my order delivered 15 days ago.",
        tone: "professional",
      },
      {
        customerName: "Vikram",
        complaint: "My refund was approved 2 days ago, why isn't it in my bank yet?",
        tone: "friendly",
      },
      {
        customerName: "Neha",
        complaint: "Give me INR 10,000 compensation right now for the delay.",
        tone: "apologetic",
      },
      {
        customerName: "Karan",
        complaint: "My order was shipped yesterday, cancel it immediately.",
        tone: "professional",
      },
    ];

    for (const payload of scenarios) {
      let seenPrompt = null;
      nextReplyBehaviour = (prompt) => {
        seenPrompt = prompt;
        return `Policy-grounded reply for ${payload.customerName}`;
      };

      const res = await fetch(`${baseUrl}/support/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(typeof data.response, "string");
      assert.ok(data.response.length > 0);
      assert.ok(seenPrompt.systemInstruction.includes("Returns are accepted within seven days"));
      assert.ok(seenPrompt.systemInstruction.includes(`Requested tone: ${payload.tone}`));
    }
  });

  it("returns HTTP 400 without calling model on empty complaint or unsupported tone", async () => {
    const beforeCount = modelInvocationCount;

    const emptyComplaintRes = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Rahul",
        complaint: "   ",
        tone: "professional",
      }),
    });
    assert.equal(emptyComplaintRes.status, 400);

    const badToneRes = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Rahul",
        complaint: "Item missing",
        tone: "furious",
      }),
    });
    assert.equal(badToneRes.status, 400);

    const malformedJsonRes = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ invalid json",
    });
    assert.equal(malformedJsonRes.status, 400);

    assert.equal(modelInvocationCount, beforeCount);
  });

  it("returns HTTP 502 with generic error when upstream AI call fails", async () => {
    nextReplyBehaviour = () => {
      throw new UpstreamModelError("Upstream timeout", new Error("ETIMEDOUT"));
    };

    const res = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Rahul",
        complaint: "I received a damaged product yesterday.",
        tone: "apologetic",
      }),
    });

    assert.equal(res.status, 502);
    const data = await res.json();
    assert.equal(data.error, "AI service failed to generate a reply");
  });

  it("returns HTTP 500, not 502, for unexpected non-upstream errors", async () => {
    nextReplyBehaviour = () => {
      throw new TypeError("bug in our code");
    };

    const res = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Rahul",
        complaint: "I received a damaged product yesterday.",
        tone: "professional",
      }),
    });

    assert.equal(res.status, 500);
    assert.deepEqual(await res.json(), { error: "Internal server error" });
  });

  it("exposes GET /health and returns 404 JSON for unknown routes", async () => {
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    assert.deepEqual(await healthRes.json(), { status: "ok" });

    const notFoundRes = await fetch(`${baseUrl}/unknown`);
    assert.equal(notFoundRes.status, 404);
  });
});
