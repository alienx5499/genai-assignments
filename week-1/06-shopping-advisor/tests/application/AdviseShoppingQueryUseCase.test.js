import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AdviseShoppingQueryUseCase } from "../../src/application/shopping/AdviseShoppingQueryUseCase.js";
import { UpstreamModelError, ValidationError } from "../../src/domain/errors/DomainErrors.js";

describe("AdviseShoppingQueryUseCase", () => {
  it("rejects an agent without answer()", () => {
    assert.throws(() => new AdviseShoppingQueryUseCase({}), TypeError);
  });

  it("validates before invoking agent and skips agent on bad input", async () => {
    let calls = 0;
    const useCase = new AdviseShoppingQueryUseCase({
      async answer() {
        calls += 1;
        return "ok";
      },
    });

    for (const bad of [null, [], { prompt: "   " }, { prompt: 42 }, { prompt: "x".repeat(2001) }]) {
      await assert.rejects(() => useCase.execute(bad), ValidationError);
    }
    assert.equal(calls, 0);
  });

  it("passes the trimmed prompt to the agent and returns the trimmed answer", async () => {
    const useCase = new AdviseShoppingQueryUseCase({
      async answer(prompt) {
        assert.equal(prompt, "Price of MacBook Air?");
        return "  Final answer.  ";
      },
    });

    const result = await useCase.execute({ prompt: "  Price of MacBook Air?  " });
    assert.deepEqual(result, { response: "Final answer." });
  });

  it("throws UpstreamModelError if agent returns blank output", async () => {
    const useCase = new AdviseShoppingQueryUseCase({
      async answer() {
        return "   ";
      },
    });

    await assert.rejects(
      () => useCase.execute({ prompt: "Price of MacBook Air?" }),
      UpstreamModelError,
    );
  });
});
