import { ValidationError } from "../errors/DomainErrors.js";

export const MAX_PROMPT_LENGTH = 2000;

/**
 * Validates and normalizes an incoming shopping chat prompt without mutating input.
 *
 * @param {unknown} rawInput
 * @returns {{ ok: true, value: Readonly<{ prompt: string }> } | { ok: false, error: ValidationError }}
 */
export function createShoppingQuery(rawInput) {
  if (!rawInput || typeof rawInput !== "object" || Array.isArray(rawInput)) {
    return {
      ok: false,
      error: new ValidationError("Request body must be a JSON object"),
    };
  }

  if (typeof rawInput.prompt !== "string") {
    return {
      ok: false,
      error: new ValidationError("prompt must be a non-empty string", "prompt"),
    };
  }

  const trimmed = rawInput.prompt.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: new ValidationError("prompt cannot be blank", "prompt"),
    };
  }

  if (trimmed.length > MAX_PROMPT_LENGTH) {
    return {
      ok: false,
      error: new ValidationError(
        `prompt must not exceed ${MAX_PROMPT_LENGTH} characters`,
        "prompt",
      ),
    };
  }

  return {
    ok: true,
    value: Object.freeze({ prompt: trimmed }),
  };
}
