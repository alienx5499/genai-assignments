import { InvalidInputError, StaleGoalError } from "./errors.js";

export const MAX_DAYS = 30;
export const MAX_DRAFT_CHARS = 50000;
const DAY_MS = 24 * 60 * 60 * 1000;
const utcDay = (d) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());

export function assertObjectId(id) {
  if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id))
    throw new InvalidInputError("A valid goal ID is required");
}

// Today and the deadline both count, so a deadline of today is 1 day.
export function inclusiveDays(today, deadline) {
  return Math.round((utcDay(deadline) - utcDay(today)) / DAY_MS) + 1;
}

export const totalHours = (days, hoursPerDay) =>
  Math.round(days * hoursPerDay * 100) / 100;

export function planWindow(goal, today) {
  const days = inclusiveDays(today, goal.deadline);
  if (days < 1) throw new InvalidInputError("Study goal deadline has already passed");
  if (days > MAX_DAYS)
    throw new InvalidInputError(`AI plans support up to ${MAX_DAYS} days`);
  return { days, availableHours: totalHours(days, goal.hoursPerDay) };
}

export const goalVersionOf = (goal) => goal.updatedAt.toISOString();

export function assertFresh(suppliedVersion, goal) {
  if (typeof suppliedVersion !== "string" || !suppliedVersion)
    throw new InvalidInputError("goalVersion is required");
  if (suppliedVersion !== goalVersionOf(goal))
    throw new StaleGoalError("Goal changed since the preview, preview again");
}

export function assertDraft(text) {
  if (typeof text !== "string" || !text.trim())
    throw new InvalidInputError("generatedPlan must not be blank");
  if (text.length > MAX_DRAFT_CHARS)
    throw new InvalidInputError(`generatedPlan is over ${MAX_DRAFT_CHARS} characters`);
}
