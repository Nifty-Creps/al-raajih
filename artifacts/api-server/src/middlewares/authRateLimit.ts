import type { RequestHandler } from "express";

type WindowEntry = { count: number; resetAt: number };

const attempts = new Map<string, WindowEntry>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;

export const authRateLimit: RequestHandler = (request, response, next) => {
  const now = Date.now();
  const address = request.ip ?? request.socket.remoteAddress ?? "unknown";
  const key = `${address}:${request.path}`;
  let entry = attempts.get(key);

  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + WINDOW_MS };
    attempts.set(key, entry);
  }

  if (entry.count >= MAX_ATTEMPTS) {
    response.setHeader("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
    response.status(429).json({ error: "Too many requests. Please wait and try again." });
    return;
  }

  entry.count += 1;
  if (attempts.size > 10_000) {
    for (const [oldKey, oldEntry] of attempts) {
      if (oldEntry.resetAt <= now) attempts.delete(oldKey);
    }
  }
  next();
};