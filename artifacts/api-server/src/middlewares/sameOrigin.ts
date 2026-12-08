import type { RequestHandler } from "express";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export const sameOriginForMutations: RequestHandler = (request, response, next) => {
  if (!MUTATING_METHODS.has(request.method)) {
    next();
    return;
  }

  const origin = request.get("origin");
  if (!origin) {
    next();
    return;
  }

  try {
    const parsed = new URL(origin);
    const forwardedHost = request.get("x-forwarded-host")?.split(",")[0]?.trim();
    const requestHost = forwardedHost ?? request.get("host");
    if (
      !requestHost ||
      (parsed.protocol !== "https:" && parsed.protocol !== "http:") ||
      parsed.host.toLowerCase() !== requestHost.toLowerCase()
    ) {
      response.status(403).json({ error: "This request did not come from this course site." });
      return;
    }
  } catch {
    response.status(403).json({ error: "This request did not come from this course site." });
    return;
  }

  next();
};