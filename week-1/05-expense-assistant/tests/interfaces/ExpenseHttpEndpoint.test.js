import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { AnswerExpenseQueryUseCase } from "../../src/application/expenses/AnswerExpenseQueryUseCase.js";
import { UpstreamModelError } from "../../src/domain/errors/DomainErrors.js";
import { createApp } from "../../src/interfaces/http/createApp.js";
import { ExpenseController } from "../../src/interfaces/http/ExpenseController.js";

describe("POST /expenses/chat HTTP integration", () => {
  let server;
  let baseUrl;
  let nextReply;
  let callCount = 0;

  before(async () => {
    const stubAgent = {
      async answer(prompt) {
        callCount += 1;
        return nextReply(prompt);
      },
    };
    const useCase = new AnswerExpenseQueryUseCase(stubAgent);
    const controller = new ExpenseController(useCase, { error() {} });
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

  it("returns HTTP 200 with response field for valid expense queries", async () => {
    nextReply = () => "You have spent INR 13,500, leaving INR 6,500 from INR 20,000.";

    const res = await fetch(`${baseUrl}/expenses/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: "Where am I spending the most money and how much budget is left?",
      }),
    });

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      response: "You have spent INR 13,500, leaving INR 6,500 from INR 20,000.",
    });
  });

  it("returns HTTP 400 without calling agent on invalid prompt or bad JSON", async () => {
    const beforeCalls = callCount;

    const blankRes = await fetch(`${baseUrl}/expenses/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "" }),
    });
    assert.equal(blankRes.status, 400);

    const badJsonRes = await fetch(`${baseUrl}/expenses/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{",
    });
    assert.equal(badJsonRes.status, 400);

    assert.equal(callCount, beforeCalls);
  });

  it("returns HTTP 502 on upstream agent error", async () => {
    nextReply = () => {
      throw new UpstreamModelError("Upstream failure");
    };

    const res = await fetch(`${baseUrl}/expenses/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "How much did I spend?" }),
    });

    assert.equal(res.status, 502);
  });

  it("returns HTTP 500, not 502, for unexpected non-upstream errors", async () => {
    nextReply = () => {
      throw new TypeError("bug in our code");
    };

    const res = await fetch(`${baseUrl}/expenses/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "How much did I spend?" }),
    });

    assert.equal(res.status, 500);
    assert.deepEqual(await res.json(), { error: "Internal server error" });
  });
});
