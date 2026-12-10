import {
  InvalidInputError, NotFoundError, StaleGoalError, ModelError,
} from "../domain/errors.js";

const STATUS = [
  [InvalidInputError, 400], [NotFoundError, 404], [StaleGoalError, 409], [ModelError, 502],
];

export function errorHandler(err, req, res, next) {
  const hit = STATUS.find(([type]) => err instanceof type);
  if (hit) return res.status(hit[1]).json({ error: err.message });
  if (err.name === "ValidationError" || err.name === "CastError" || err.status === 400)
    return res.status(400).json({ error: err.message });
  console.error(err.name);
  res.status(500).json({ error: "Server error" });
}
