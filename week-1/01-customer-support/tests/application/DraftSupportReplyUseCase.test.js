import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DraftSupportReplyUseCase } from "../../src/application/support/DraftSupportReplyUseCase.js";
import { UpstreamModelError, ValidationError } from "../../src/domain/errors/DomainErrors.js";

describe("DraftSupportReplyUseCase", () => {
  it("never calls the model when input validation fails", async () => {
    let calls = 0;
    const useCase = new DraftSupportReplyUseCase({
      async generateReply() {
        calls += 1;
        return "Should not happen";
      },
    });

    await assert.rejects(
      () =>
        useCase.execute({
          customerName: "Rahul",
          complaint: "   ",
          tone: "professional",
        }),
      ValidationError,
    );
    assert.equal(calls, 0);
  });

  it("builds prompt and returns trimmed reply on success", async () => {
    let capturedPrompt = null;
    const useCase = new DraftSupportReplyUseCase({
      async generateReply(prompt) {
        capturedPrompt = prompt;
        return "  Dear Rahul, damaged products are eligible for replacement after verification.  ";
      },
    });

    const result = await useCase.execute({
      customerName: "Rahul",
      complaint: "I received a damaged product yesterday.",
      tone: "friendly",
    });

    assert.deepEqual(result, {
      response: "Dear Rahul, damaged products are eligible for replacement after verification.",
    });
    assert.ok(capturedPrompt.systemInstruction.includes("Requested tone: friendly"));
    assert.ok(capturedPrompt.userPrompt.includes("I received a damaged product yesterday."));
  });

  it("throws UpstreamModelError if the generator returns blank text", async () => {
    const useCase = new DraftSupportReplyUseCase({
      async generateReply() {
        return "   ";
      },
    });

    await assert.rejects(
      () =>
        useCase.execute({
          customerName: "Rahul",
          complaint: "Need a refund update",
          tone: "apologetic",
        }),
      UpstreamModelError,
    );
  });
});
