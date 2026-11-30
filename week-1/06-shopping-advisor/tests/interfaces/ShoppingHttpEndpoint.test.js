import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { AdviseShoppingQueryUseCase } from "../../src/application/shopping/AdviseShoppingQueryUseCase.js";
import { UpstreamModelError } from "../../src/domain/errors/DomainErrors.js";
import { createApp } from "../../src/interfaces/http/createApp.js";
import { ShoppingController } from "../../src/interfaces/http/ShoppingController.js";

describe("POST /shopping/chat HTTP integration", () => {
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
    const useCase = new AdviseShoppingQueryUseCase(stubAgent);
    const controller = new ShoppingController(useCase, { error() {} });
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

  it("returns HTTP 200 with response field for valid shopping queries", async () => {
    nextReply = () =>
      "The ASUS Vivobook costs INR 55,000, has 16GB RAM and is in stock. The Dell Inspiron is out of stock.";

    const res = await fetch(`${baseUrl}/shopping/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt:
          "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?",
      }),
    });

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      response:
        "The ASUS Vivobook costs INR 55,000, has 16GB RAM and is in stock. The Dell Inspiron is out of stock.",
    });
  });

  it("returns HTTP 400 without calling agent on blank prompt or bad JSON", async () => {
    const beforeCalls = callCount;

    const blankRes = await fetch(`${baseUrl}/shopping/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "   " }),
    });
    assert.equal(blankRes.status, 400);

    const badJsonRes = await fetch(`${baseUrl}/shopping/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ bad json",
    });
    assert.equal(badJsonRes.status, 400);

    assert.equal(callCount, beforeCalls);
  });

  it("returns HTTP 502 on upstream agent error", async () => {
    nextReply = () => {
      throw new UpstreamModelError("Upstream failure");
    };

    const res = await fetch(`${baseUrl}/shopping/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "Compare ASUS Vivobook online" }),
    });

    assert.equal(res.status, 502);
  });

  it("returns HTTP 500, not 502, for unexpected non-upstream errors", async () => {
    nextReply = () => {
      throw new TypeError("bug in our code");
    };

    const res = await fetch(`${baseUrl}/shopping/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "Compare ASUS Vivobook online" }),
    });

    assert.equal(res.status, 500);
    assert.deepEqual(await res.json(), { error: "Internal server error" });
  });
});
