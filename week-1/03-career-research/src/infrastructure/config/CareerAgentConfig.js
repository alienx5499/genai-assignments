import { ConfigurationError } from "../../domain/errors/DomainErrors.js";

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_TEMPERATURE = 0.2;
const DEFAULT_MAX_OUTPUT_TOKENS = 2000;
const DEFAULT_TAVILY_MAX_RESULTS = 5;
const DEFAULT_PORT = 3003;

/**
 * Parses a positive integer environment variable or returns fallback.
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
 * Parses a temperature value in [0, 2] or returns fallback.
 *
 * @param {string | undefined} rawValue
 * @param {number} fallback
 * @returns {number}
 */
function parseTemperature(rawValue, fallback) {
  if (rawValue === undefined || rawValue.trim() === "") {
    return fallback;
  }

  const parsed = Number(rawValue);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 2) {
    throw new ConfigurationError("GEMINI_TEMPERATURE must be between 0 and 2");
  }

  return parsed;
}

/**
 * Loads and validates Gemini + Tavily credentials and settings without logging secrets.
 *
 * @param {NodeJS.ProcessEnv} [env=process.env]
 * @returns {Readonly<{ geminiApiKey: string, tavilyApiKey: string, model: string, temperature: number, maxOutputTokens: number, tavilyMaxResults: number, port: number }>}
 */
export function loadCareerAgentConfig(env = process.env) {
  const geminiApiKey = typeof env.GEMINI_API_KEY === "string" ? env.GEMINI_API_KEY.trim() : "";
  if (!geminiApiKey) {
    throw new ConfigurationError(
      "Missing GEMINI_API_KEY environment variable. Copy .env.example to .env and configure it.",
    );
  }

  const tavilyApiKey = typeof env.TAVILY_API_KEY === "string" ? env.TAVILY_API_KEY.trim() : "";
  if (!tavilyApiKey) {
    throw new ConfigurationError(
      "Missing TAVILY_API_KEY environment variable. Copy .env.example to .env and configure it.",
    );
  }

  const rawModel = typeof env.GEMINI_MODEL === "string" ? env.GEMINI_MODEL.trim() : "";
  const model = rawModel || DEFAULT_GEMINI_MODEL;

  const temperature = parseTemperature(env.GEMINI_TEMPERATURE, DEFAULT_TEMPERATURE);
  const maxOutputTokens = parsePositiveInteger(
    env.GEMINI_MAX_OUTPUT_TOKENS,
    DEFAULT_MAX_OUTPUT_TOKENS,
    "GEMINI_MAX_OUTPUT_TOKENS",
  );
  const tavilyMaxResults = parsePositiveInteger(
    env.TAVILY_MAX_RESULTS,
    DEFAULT_TAVILY_MAX_RESULTS,
    "TAVILY_MAX_RESULTS",
  );
  const port = parsePositiveInteger(env.PORT, DEFAULT_PORT, "PORT");

  return Object.freeze({
    geminiApiKey,
    tavilyApiKey,
    model,
    temperature,
    maxOutputTokens,
    tavilyMaxResults,
    port,
  });
}
