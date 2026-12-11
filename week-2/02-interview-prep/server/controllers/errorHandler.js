import { InputError, NotFoundError, ProviderError } from "../errors.js";

const STATUS = [
  [InputError, 400],
  [NotFoundError, 404],
  [ProviderError, 502],
];

export function errorHandler(err, req, res, next) {
  const hit = STATUS.find(([Type]) => err instanceof Type);
  if (hit) return res.status(hit[1]).json({ error: err.message });
  if (err.expose) return res.status(err.status).json({ error: err.message }); // body-parser: bad JSON, too large
  console.error("Unhandled error:", err.name);
  res.status(500).json({ error: "Server error" });
}
