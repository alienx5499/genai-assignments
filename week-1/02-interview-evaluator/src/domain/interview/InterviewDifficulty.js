/**
 * O(1) lookup map calibrating expectations for common difficulty levels.
 */
const DIFFICULTY_CALIBRATION_MAP = new Map([
  [
    "beginner",
    "Focus on core definitions, basic intuition, and fundamental correctness without expecting production edge cases.",
  ],
  [
    "intermediate",
    "Expect accurate terminology, clear mechanics, common edge cases, and practical usage.",
  ],
  [
    "advanced",
    "Expect deep conceptual accuracy, trade-offs, edge cases, and architectural or runtime implications.",
  ],
]);

/**
 * Returns calibration guidance for the normalized difficulty label.
 *
 * @param {string} difficulty - Non-empty difficulty string.
 * @returns {string}
 */
export function getDifficultyCalibration(difficulty) {
  const normalized = difficulty.trim().toLowerCase();
  return (
    DIFFICULTY_CALIBRATION_MAP.get(normalized) ??
    "Calibrate depth and expectations to the stated difficulty level."
  );
}
