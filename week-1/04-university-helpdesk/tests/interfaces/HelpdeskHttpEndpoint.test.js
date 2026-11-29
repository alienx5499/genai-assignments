import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { AnswerHelpdeskQueryUseCase } from "../../src/application/helpdesk/AnswerHelpdeskQueryUseCase.js";
import { UpstreamModelError } from "../../src/domain/errors/DomainErrors.js";
import { createApp } from "../../src/interfaces/http/createApp.js";
import { HelpdeskController } from "../../src/interfaces/http/HelpdeskController.js";

describe("POST /helpdesk/chat HTTP integration", () => {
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
    const useCase = new AnswerHelpdeskQueryUseCase(stubAgent);
    const controller = new HelpdeskController(useCase, { error() {} });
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

  it("returns HTTP 200 with response field for valid helpdesk queries", async () => {
    nextReply = () => "Your attendance of 70% is below the required 75% minimum.";

    const res = await fetch(`${baseUrl}/helpdesk/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "What happens if my attendance is 70%?" }),
    });

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      response: "Your attendance of 70% is below the required 75% minimum.",
    });
  });

  it("returns HTTP 400 without calling agent on blank prompt or bad JSON", async () => {
    const beforeCount = callCount;

    const blankRes = await fetch(`${baseUrl}/helpdesk/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "   " }),
    });
    assert.equal(blankRes.status, 400);

    const badJsonRes = await fetch(`${baseUrl}/helpdesk/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ invalid",
    });
    assert.equal(badJsonRes.status, 400);

    assert.equal(callCount, beforeCount);
  });

  it("returns HTTP 502 on upstream agent error", async () => {
    nextReply = () => {
      throw new UpstreamModelError("Upstream error");
    };

    const res = await fetch(`${baseUrl}/helpdesk/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "When must I pay fees?" }),
    });

    assert.equal(res.status, 502);
  });

  it("returns HTTP 500, not 502, for unexpected non-upstream errors", async () => {
    nextReply = () => {
      throw new TypeError("bug in our code");
    };

    const res = await fetch(`${baseUrl}/helpdesk/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "When must I pay fees?" }),
    });

    assert.equal(res.status, 500);
    assert.deepEqual(await res.json(), { error: "Internal server error" });
  });
});
