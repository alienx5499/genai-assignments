import { ValidationError } from "../errors/DomainErrors.js";
import { parseSupportTone } from "./SupportTone.js";

export const MAX_CUSTOMER_NAME_LENGTH = 120;
export const MAX_COMPLAINT_LENGTH = 4000;

/**
 * Validates a required bounded non-empty string field without mutating input.
 *
 * @param {unknown} value - Raw field value.
 * @param {string} fieldName - Field identifier for error reporting.
 * @param {number} maxLength - Maximum permitted trimmed character length.
 * @returns {{ ok: true, value: string } | { ok: false, error: ValidationError }}
 */
function parseRequiredText(value, fieldName, maxLength) {
  if (typeof value !== "string") {
    return {
      ok: false,
      error: new ValidationError(`${fieldName} must be a non-empty string`, fieldName),
    };
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: new ValidationError(`${fieldName} cannot be blank`, fieldName),
    };
  }

  if (trimmed.length > maxLength) {
    return {
      ok: false,
      error: new ValidationError(`${fieldName} must not exceed ${maxLength} characters`, fieldName),
    };
  }

  return { ok: true, value: trimmed };
}

/**
 * Creates an immutable SupportRequest value object or returns a ValidationError.
 *
 * @param {unknown} rawInput - Untrusted request payload.
 * @returns {{ ok: true, value: Readonly<{ customerName: string, complaint: string, tone: string }> } | { ok: false, error: ValidationError }}
 */
export function createSupportRequest(rawInput) {
  if (!rawInput || typeof rawInput !== "object" || Array.isArray(rawInput)) {
    return {
      ok: false,
      error: new ValidationError("Request body must be a JSON object"),
    };
  }

  const nameResult = parseRequiredText(
    rawInput.customerName,
    "customerName",
    MAX_CUSTOMER_NAME_LENGTH,
  );
  if (!nameResult.ok) {
    return nameResult;
  }

  const complaintResult = parseRequiredText(rawInput.complaint, "complaint", MAX_COMPLAINT_LENGTH);
  if (!complaintResult.ok) {
    return complaintResult;
  }

  const toneResult = parseSupportTone(rawInput.tone);
  if (!toneResult.ok) {
    return toneResult;
  }

  return {
    ok: true,
    value: Object.freeze({
      customerName: nameResult.value,
      complaint: complaintResult.value,
      tone: toneResult.value,
    }),
  };
}
