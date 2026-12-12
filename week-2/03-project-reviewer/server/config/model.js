import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

// Built on first use so the app and tests start without GEMINI_API_KEY.
export function createGeminiModel() {
  let model;
  return {
    invoke(messages) {
      if (!process.env.GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY");
      model ??= new ChatGoogleGenerativeAI({
        model: "gemini-3.5-flash-lite",
        apiKey: process.env.GEMINI_API_KEY,
        temperature: 0.3,
        maxRetries: 2,
        maxOutputTokens: 2000,
      });
      return model.invoke(messages);
    },
  };
}
