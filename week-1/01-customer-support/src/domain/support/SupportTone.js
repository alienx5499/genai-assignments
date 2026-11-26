import { ValidationError } from "../errors/DomainErrors.js";

/**
 * Supported response tones for customer support replies.
 */
export const SUPPORT_TONES = Object.freeze({
  PROFESSIONAL: "professional",
  FRIENDLY: "friendly",
  APOLOGETIC: "apologetic",
});

/**
 * O(1) lookup set for validating tone values.
 */
const ALLOWED_TONE_SET = new Set(Object.values(SUPPORT_TONES));

/**
 * O(1) lookup map providing tone-specific writing guidance.
 */
const TONE_GUIDANCE_MAP = new Map([
  [SUPPORT_TONES.PROFESSIONAL, "Use a calm, respectful, clear, and business-appropriate tone."],
  [
    SUPPORT_TONES.FRIENDLY,
    "Use a warm, approachable, and encouraging tone while staying clear and accurate.",
  ],
  [
    SUPPORT_TONES.APOLOGETIC,
    "Lead with sincere empathy and an apology for the inconvenience, then clearly explain the policy.",
  ],
]);

/**
 * Parses and validates a raw tone value into a canonical SupportTone string.
 *
 * @param {unknown} rawTone - Input tone value from the caller.
 * @returns {{ ok: true, value: string } | { ok: false, error: ValidationError }}
 */
export function parseSupportTone(rawTone) {
  if (typeof rawTone !== "string") {
    return {
      ok: false,
      error: new ValidationError(
        "tone must be a non-empty string (professional, friendly, or apologetic)",
        "tone",
      ),
    };
  }

  const normalized = rawTone.trim().toLowerCase();
  if (!normalized || !ALLOWED_TONE_SET.has(normalized)) {
    return {
      ok: false,
      error: new ValidationError("tone must be one of: professional, friendly, apologetic", "tone"),
    };
  }

  return { ok: true, value: normalized };
}

/**
 * Returns the writing guidance for an already validated canonical tone.
 *
 * @param {string} tone - Validated canonical tone.
 * @returns {string}
 */
export function getToneGuidance(tone) {
  const guidance = TONE_GUIDANCE_MAP.get(tone);
  if (!guidance) {
    throw new ValidationError(`Unsupported tone: ${tone}`, "tone");
  }
  return guidance;
}
