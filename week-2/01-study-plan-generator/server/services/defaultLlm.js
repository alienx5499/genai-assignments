// Loads the real Gemini model on first use so tests and boot need no GEMINI_API_KEY.
export const defaultLlm = {
  async invoke(messages) {
    const { llm } = await import("./llm.service.js");
    return llm.invoke(messages);
  },
};
