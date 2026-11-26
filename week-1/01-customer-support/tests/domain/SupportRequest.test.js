import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createSupportRequest,
  MAX_COMPLAINT_LENGTH,
  MAX_CUSTOMER_NAME_LENGTH,
} from "../../src/domain/support/SupportRequest.js";
import { SUPPORT_TONES } from "../../src/domain/support/SupportTone.js";

describe("createSupportRequest (Pure Domain Validation)", () => {
  it("creates an immutable normalized SupportRequest for valid input", () => {
    const raw = {
      customerName: "  Rahul  ",
      complaint: "  I received a damaged product yesterday. ",
      tone: " Professional ",
    };
    const snapshot = { ...raw };

    const result = createSupportRequest(raw);

    assert.equal(result.ok, true);
    assert.deepEqual(result.value, {
      customerName: "Rahul",
      complaint: "I received a damaged product yesterday.",
      tone: SUPPORT_TONES.PROFESSIONAL,
    });
    assert.equal(Object.isFrozen(result.value), true);
    assert.deepEqual(raw, snapshot, "must not mutate caller input");
  });

  it("accepts all supported tones: professional, friendly, apologetic", () => {
    for (const tone of ["professional", "friendly", "apologetic"]) {
      const result = createSupportRequest({
        customerName: "Ananya",
        complaint: "Where is my refund?",
        tone,
      });
      assert.equal(result.ok, true);
      assert.equal(result.value.tone, tone);
    }
  });

  it("rejects non-object and array payloads", () => {
    for (const badPayload of [null, undefined, "text", 123, []]) {
      const result = createSupportRequest(badPayload);
      assert.equal(result.ok, false);
      assert.equal(result.error.code, "VALIDATION_ERROR");
    }
  });

  it("rejects blank, missing, or non-string customerName and complaint", () => {
    const invalidCases = [
      { customerName: "", complaint: "Damaged item", tone: "professional" },
      { customerName: "   ", complaint: "Damaged item", tone: "professional" },
      { customerName: 42, complaint: "Damaged item", tone: "professional" },
      { customerName: "Rahul", complaint: "", tone: "professional" },
      { customerName: "Rahul", complaint: "   ", tone: "professional" },
      { customerName: "Rahul", complaint: null, tone: "professional" },
    ];

    for (const payload of invalidCases) {
      const result = createSupportRequest(payload);
      assert.equal(result.ok, false);
      assert.equal(result.error.code, "VALIDATION_ERROR");
    }
  });

  it("rejects unsupported or missing tones", () => {
    for (const tone of ["", "   ", "angry", "casual", 123, undefined]) {
      const result = createSupportRequest({
        customerName: "Rahul",
        complaint: "Order arrived late",
        tone,
      });
      assert.equal(result.ok, false);
      assert.equal(result.error.field, "tone");
    }
  });

  it("rejects inputs exceeding bounded length limits", () => {
    const tooLongName = createSupportRequest({
      customerName: "a".repeat(MAX_CUSTOMER_NAME_LENGTH + 1),
      complaint: "Valid complaint",
      tone: "friendly",
    });
    assert.equal(tooLongName.ok, false);
    assert.equal(tooLongName.error.field, "customerName");

    const tooLongComplaint = createSupportRequest({
      customerName: "Rahul",
      complaint: "a".repeat(MAX_COMPLAINT_LENGTH + 1),
      tone: "friendly",
    });
    assert.equal(tooLongComplaint.ok, false);
    assert.equal(tooLongComplaint.error.field, "complaint");
  });
});
