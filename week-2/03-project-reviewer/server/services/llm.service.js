import { UpstreamError } from "../errors.js";

const toText = (content) =>
  typeof content === "string" ? content : (content ?? []).map((p) => p?.text ?? "").join("");

// Port used by services: generateText({ system, user }) -> trimmed non-empty string.
export function createLlm(model) {
  return {
    async generateText({ system, user }) {
      let res;
      try {
        res = await model.invoke([["system", system], ["human", user]]);
      } catch (err) {
        console.error("Model call failed:", err.name);
        throw new UpstreamError("The model call failed");
      }
      const out = toText(res?.content).trim();
      if (!out) throw new UpstreamError("The model returned an empty response");
      return out;
    },
  };
}
