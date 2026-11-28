import { ValidationError } from "../errors/DomainErrors.js";

const MAX_FIELD_LENGTH = 150;
const MAX_SKILLS_COUNT = 50;
const MAX_SKILL_LENGTH = 80;
export const DEFAULT_WEEKS_AVAILABLE = 4;
export const MAX_WEEKS_AVAILABLE = 52;

/**
 * Validates a required bounded non-empty string field without mutating input.
 *
 * @param {unknown} value
 * @param {string} fieldName
 * @param {number} maxLength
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
 * Validates currentSkills as an array of non-empty strings (empty array allowed)
 * and deduplicates entries in O(n) while preserving order.
 *
 * @param {unknown} rawSkills
 * @returns {{ ok: true, value: readonly string[] } | { ok: false, error: ValidationError }}
 */
function parseCurrentSkills(rawSkills) {
  if (!Array.isArray(rawSkills)) {
    return {
      ok: false,
      error: new ValidationError("currentSkills must be an array of strings", "currentSkills"),
    };
  }

  if (rawSkills.length > MAX_SKILLS_COUNT) {
    return {
      ok: false,
      error: new ValidationError(
        `currentSkills must not exceed ${MAX_SKILLS_COUNT} items`,
        "currentSkills",
      ),
    };
  }

  const seenLower = new Set();
  const normalized = [];

  for (const item of rawSkills) {
    if (typeof item !== "string") {
      return {
        ok: false,
        error: new ValidationError("Each entry in currentSkills must be a string", "currentSkills"),
      };
    }

    const trimmed = item.trim();
    if (!trimmed) {
      return {
        ok: false,
        error: new ValidationError("currentSkills entries cannot be blank", "currentSkills"),
      };
    }

    if (trimmed.length > MAX_SKILL_LENGTH) {
      return {
        ok: false,
        error: new ValidationError(
          `Each skill must not exceed ${MAX_SKILL_LENGTH} characters`,
          "currentSkills",
        ),
      };
    }

    const key = trimmed.toLowerCase();
    if (!seenLower.has(key)) {
      seenLower.add(key);
      normalized.push(trimmed);
    }
  }

  return { ok: true, value: Object.freeze(normalized) };
}

/**
 * Validates optional weeksAvailable bonus parameter (1..52), defaulting to 4.
 *
 * @param {unknown} rawWeeks
 * @returns {{ ok: true, value: number } | { ok: false, error: ValidationError }}
 */
function parseWeeksAvailable(rawWeeks) {
  if (rawWeeks === undefined) {
    return { ok: true, value: DEFAULT_WEEKS_AVAILABLE };
  }

  if (!Number.isInteger(rawWeeks) || rawWeeks < 1 || rawWeeks > MAX_WEEKS_AVAILABLE) {
    return {
      ok: false,
      error: new ValidationError(
        `weeksAvailable must be an integer between 1 and ${MAX_WEEKS_AVAILABLE}`,
        "weeksAvailable",
      ),
    };
  }

  return { ok: true, value: rawWeeks };
}

/**
 * Creates an immutable CareerProfile value object or returns a ValidationError.
 *
 * @param {unknown} rawInput
 * @returns {{ ok: true, value: Readonly<{ targetRole: string, currentSkills: readonly string[], experienceLevel: string, location: string, weeksAvailable: number }> } | { ok: false, error: ValidationError }}
 */
export function createCareerProfile(rawInput) {
  if (!rawInput || typeof rawInput !== "object" || Array.isArray(rawInput)) {
    return {
      ok: false,
      error: new ValidationError("Request body must be a JSON object"),
    };
  }

  const roleResult = parseRequiredText(rawInput.targetRole, "targetRole", MAX_FIELD_LENGTH);
  if (!roleResult.ok) {
    return roleResult;
  }

  const skillsResult = parseCurrentSkills(rawInput.currentSkills);
  if (!skillsResult.ok) {
    return skillsResult;
  }

  const levelResult = parseRequiredText(
    rawInput.experienceLevel,
    "experienceLevel",
    MAX_FIELD_LENGTH,
  );
  if (!levelResult.ok) {
    return levelResult;
  }

  const locationResult = parseRequiredText(rawInput.location, "location", MAX_FIELD_LENGTH);
  if (!locationResult.ok) {
    return locationResult;
  }

  const weeksResult = parseWeeksAvailable(rawInput.weeksAvailable);
  if (!weeksResult.ok) {
    return weeksResult;
  }

  return {
    ok: true,
    value: Object.freeze({
      targetRole: roleResult.value,
      currentSkills: skillsResult.value,
      experienceLevel: levelResult.value,
      location: locationResult.value,
      weeksAvailable: weeksResult.value,
    }),
  };
}
