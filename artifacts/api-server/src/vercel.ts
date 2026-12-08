import type { IncomingMessage, ServerResponse } from "node:http";
import app from "./app";

/**
 * Entry point when the API runs as a Vercel Function (see scripts/vercel-build.mjs).
 * Every /api/* request is routed here; the original path arrives either as the
 * request URL or in the `__p` query parameter added by the route.
 */
export default function handler(request: IncomingMessage, response: ServerResponse): void {
  const url = new URL(request.url ?? "/", "http://localhost");
  const routedPath = url.searchParams.get("__p");
  url.searchParams.delete("__p");
  if (routedPath !== null && !url.pathname.startsWith("/api/")) {
    url.pathname = `/api/${routedPath.replace(/^\/+/, "")}`;
  }
  request.url = `${url.pathname}${url.search}`;
  app(request as Parameters<typeof app>[0], response as Parameters<typeof app>[1]);
}
