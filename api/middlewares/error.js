import { randomUUID } from "crypto";

export function errorHandler(err, _req, res, _next) {
  const id = randomUUID();
  console.error(`[${id}]`, err);
  res.status(500).json({ error: "INTERNAL_ERROR", id });
}
