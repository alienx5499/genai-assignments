import { ConfigurationError } from "../../domain/errors/DomainErrors.js";

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_TIMEOUT_MS = 15000;
const DEFAULT_PORT = 3001;

/**
 * Parses a positive integer environment value or returns the provided default.
 *
 * @param {string | undefined} rawValue
 * @param {number} fallback
 * @param {string} name
 * @returns {number}
 */
function parsePositiveInteger(rawValue, fallback, name) {
  if (rawValue === undefined || rawValue.trim() === "") {
    return fallback;
  }

  const parsed = Number(rawValue);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new ConfigurationError(`${name} must be a positive integer`);
  }

  return parsed;
}

/**
 * Loads and validates runtime configuration without logging secret values.
 *
 * @param {NodeJS.ProcessEnv} [env=process.env]
 * @returns {Readonly<{ apiKey: string, model: string, timeoutMs: number, port: number }>}
 */
export function loadGeminiConfig(env = process.env) {
  const apiKey = typeof env.GEMINI_API_KEY === "string" ? env.GEMINI_API_KEY.trim() : "";
  if (!apiKey) {
    throw new ConfigurationError(
      "Missing GEMINI_API_KEY environment variable. Copy .env.example to .env and configure it.",
    );
  }

  const rawModel = typeof env.GEMINI_MODEL === "string" ? env.GEMINI_MODEL.trim() : "";
  const model = rawModel || DEFAULT_GEMINI_MODEL;

  const timeoutMs = parsePositiveInteger(
    env.GEMINI_TIMEOUT_MS,
    DEFAULT_TIMEOUT_MS,
    "GEMINI_TIMEOUT_MS",
  );
  const port = parsePositiveInteger(env.PORT, DEFAULT_PORT, "PORT");

  return Object.freeze({ apiKey, model, timeoutMs, port });
}
