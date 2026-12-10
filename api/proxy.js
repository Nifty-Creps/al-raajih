/**
 * Forwards the web app's /api calls (rewritten to /api/proxy in vercel.json) to the live API on Replit.
 *
 * The API refuses POST/PUT/PATCH/DELETE whose Origin is another site ("This request did
 * not come from this course site."), and al-raajih.vercel.app is another site to it. So
 * this function makes the same check here, against this deployment's own host, and then
 * passes the request on without the browser's Origin header. Cross-site requests are
 * still refused.
 */
export const config = { runtime: "edge" };

const UPSTREAM = "https://al-raajih.replit.app";
const SAFE = new Set(["GET", "HEAD", "OPTIONS"]);

export default async function handler(request) {
  const url = new URL(request.url);
  // vercel.json rewrites /api/<path> here as /api/proxy?__path=<path>.
  const path = url.searchParams.get("__path") ?? "";
  url.searchParams.delete("__path");
  const mutating = !SAFE.has(request.method);
  const origin = request.headers.get("origin");

  if (mutating && origin) {
    let sameSite = false;
    try {
      sameSite = new URL(origin).host.toLowerCase() === url.host.toLowerCase();
    } catch {
      sameSite = false;
    }
    if (!sameSite) {
      return Response.json({ error: "This request did not come from this course site." }, { status: 403 });
    }
  }

  const headers = new Headers(request.headers);
  for (const name of ["origin", "host", "x-forwarded-host", "x-forwarded-proto", "x-forwarded-for", "x-real-ip"]) headers.delete(name);

  const upstream = await fetch(`${UPSTREAM}/api/${path}${url.search}`, {
    method: request.method,
    headers,
    body: mutating ? request.body : undefined,
    redirect: "manual",
    duplex: "half",
  });

  const out = new Headers(upstream.headers);
  out.delete("content-encoding");
  out.delete("content-length");
  return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: out });
}
