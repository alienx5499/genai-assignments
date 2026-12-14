import { ProviderError } from "../errors.js";

// Lazy import: tests and non-AI routes never need the SDK or a key.
async function loadChatModel() {
  if (!process.env.GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY");
  const { ChatGoogleGenerativeAI } = await import("@langchain/google-genai");
  return new ChatGoogleGenerativeAI({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.4,
    maxRetries: 2,
    maxOutputTokens: 2000,
  });
}

// Returns invokeText(messages) -> trimmed final text, or throws ProviderError.
// messages are [{ role: "system" | "user" | "assistant", content }].
export function createLlm(loadModel = loadChatModel) {
  let model;
  return async function invokeText(messages) {
    let text;
    try {
      model ??= await loadModel();
      text = (await model.invoke(messages)).text?.trim();
    } catch (cause) {
      throw new ProviderError("AI provider failed", { cause });
    }
    if (!text) throw new ProviderError("AI returned an empty response");
    return text;
  };
}
