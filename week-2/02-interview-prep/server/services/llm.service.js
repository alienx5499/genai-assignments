import { ProviderError } from "../errors.js";

// Lazy import: tests and non-AI routes never need the SDK or a key.
async function loadChatModel() {
  if (!process.env.GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY");
  const { ChatGoogleGenerativeAI } = await import("@langchain/google-genai");
  return new ChatGoogleGenerativeAI({
    model: "gemini-3.5-flash-lite",
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.4,
    maxRetries: 2,
    maxOutputTokens: 2000,
  });
}

// Returns invokeText(system, user) -> trimmed final text, or throws ProviderError.
export function createLlm(loadModel = loadChatModel) {
  let model;
  return async function invokeText(system, user) {
    let text;
    try {
      model ??= await loadModel();
      const result = await model.invoke([
        { role: "system", content: system },
        { role: "user", content: user },
      ]);
      text = result.text?.trim();
    } catch (cause) {
      throw new ProviderError("AI provider failed", { cause });
    }
    if (!text) throw new ProviderError("AI returned an empty response");
    return text;
  };
}
