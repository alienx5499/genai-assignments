import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { lookupUniversityInformation } from "../../domain/helpdesk/UniversityPolicyCatalog.js";

/**
 * Creates the get_university_information LangChain tool backed by the domain catalog.
 * Logs every tool invocation for auditability without mutating domain state.
 *
 * @param {{ info?: (...args: unknown[]) => void }} [logger=console]
 */
export function createUniversityInfoTool(logger = console) {
  return tool(
    async ({ topic }) => {
      logger.info?.(`[Tool: get_university_information] requested topic="${topic}"`);
      const result = lookupUniversityInformation(topic);
      return JSON.stringify(result);
    },
    {
      name: "get_university_information",
      description:
        "Retrieve official university policy or deadline for a topic such as attendance, examination, fees, library, assignments, or scholarship.",
      schema: z.object({
        topic: z
          .string()
          .trim()
          .min(1)
          .describe(
            "University policy topic to look up (e.g. attendance, examination, fees, library, assignments, scholarship).",
          ),
      }),
    },
  );
}
