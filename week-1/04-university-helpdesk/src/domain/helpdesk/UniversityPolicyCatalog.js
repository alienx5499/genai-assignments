/**
 * Fictional university policies dataset.
 */
const UNIVERSITY_INFORMATION = Object.freeze([
  Object.freeze({
    topic: "attendance",
    information: "Students must maintain a minimum attendance of 75%.",
  }),
  Object.freeze({
    topic: "examination",
    information: "End-term examinations begin on December 15.",
  }),
  Object.freeze({
    topic: "fees",
    information: "The semester fee payment deadline is December 5.",
  }),
  Object.freeze({
    topic: "library",
    information: "The library is open from 8 AM to 10 PM.",
  }),
  Object.freeze({
    topic: "assignments",
    information: "Late submissions carry a penalty of 10% per day.",
  }),
  Object.freeze({
    topic: "scholarship",
    information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship.",
  }),
]);

/**
 * Pre-indexed O(1) lookup map from canonical topic -> policy record.
 */
const TOPIC_INDEX = new Map(UNIVERSITY_INFORMATION.map((entry) => [entry.topic, entry]));

/**
 * O(1) alias map normalizing common singular/plural/synonym variations.
 */
const TOPIC_ALIAS_MAP = new Map([
  ["exam", "examination"],
  ["exams", "examination"],
  ["examinations", "examination"],
  ["fee", "fees"],
  ["assignment", "assignments"],
  ["scholarships", "scholarship"],
]);

/**
 * Precomputed immutable list of available canonical topics.
 */
export const AVAILABLE_TOPICS = Object.freeze(UNIVERSITY_INFORMATION.map((entry) => entry.topic));

/**
 * Resolves a university topic using O(1) exact/alias indexing first,
 * falling back to bounded substring scan only when needed.
 *
 * @param {string} rawTopic
 * @returns {Readonly<{ found: true, topic: string, information: string } | { found: false, requestedTopic: string, availableTopics: readonly string[], message: string }>}
 */
export function lookupUniversityInformation(rawTopic) {
  if (typeof rawTopic !== "string" || !rawTopic.trim()) {
    return Object.freeze({
      found: false,
      requestedTopic: "",
      availableTopics: AVAILABLE_TOPICS,
      message: "Topic must be a non-empty string.",
    });
  }

  const normalized = rawTopic.trim().toLowerCase();
  const canonical = TOPIC_ALIAS_MAP.get(normalized) ?? normalized;

  const directMatch = TOPIC_INDEX.get(canonical);
  if (directMatch) {
    return Object.freeze({
      found: true,
      topic: directMatch.topic,
      information: directMatch.information,
    });
  }

  for (const [topicKey, entry] of TOPIC_INDEX.entries()) {
    // One-way match: "library hours" finds library, but fragments like "dance" must not find attendance.
    if (normalized.includes(topicKey)) {
      return Object.freeze({
        found: true,
        topic: entry.topic,
        information: entry.information,
      });
    }
  }

  return Object.freeze({
    found: false,
    requestedTopic: rawTopic.trim(),
    availableTopics: AVAILABLE_TOPICS,
    message: `No university policy found for topic "${rawTopic.trim()}".`,
  });
}
