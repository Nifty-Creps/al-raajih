#!/usr/bin/env node
// Builds the whole site for Vercel using the Build Output API:
//   - the Expo web app (mobile/) as static files
//   - the Express API (artifacts/api-server) as one Node.js Vercel Function at /api/*
// Output goes to .vercel/output, which Vercel deploys as-is.
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, ".vercel", "output");
const run = (command, cwd = root) => {
  console.log(`\n$ ${command}  (in ${path.relative(root, cwd) || "."})`);
  execSync(command, { cwd, stdio: "inherit", env: process.env });
};

rmSync(out, { recursive: true, force: true });

// 1. Web app
if (!process.env.SKIP_WEB) {
  run("npx expo export --platform web --output-dir dist", path.join(root, "mobile"));
}
const webDist = path.join(root, "mobile", "dist");
mkdirSync(path.join(out, "static"), { recursive: true });
if (existsSync(webDist)) cpSync(webDist, path.join(out, "static"), { recursive: true });

// 2. API function
run("pnpm --filter @workspace/api-server run build");
const apiDist = path.join(root, "artifacts", "api-server", "dist");
const funcDir = path.join(out, "functions", "api.func");
mkdirSync(funcDir, { recursive: true });
for (const file of readdirSync(apiDist)) {
  if (file.endsWith(".map") || file === "index.mjs") continue;
  cpSync(path.join(apiDist, file), path.join(funcDir, file));
}
writeFileSync(path.join(funcDir, "package.json"), JSON.stringify({ type: "module" }));
writeFileSync(
  path.join(funcDir, ".vc-config.json"),
  JSON.stringify({
    runtime: "nodejs22.x",
    handler: "vercel.mjs",
    launcherType: "Nodejs",
    shouldAddHelpers: false,
    maxDuration: 30,
    environment: { NODE_ENV: "production" },
  }, null, 2),
);

// 3. Routing
writeFileSync(
  path.join(out, "config.json"),
  JSON.stringify({
    version: 3,
    routes: [
      {
        src: "^/_expo/static/(.*)$",
        headers: { "Cache-Control": "public, max-age=31536000, immutable" },
        continue: true,
      },
      { src: "^/api(?:/(.*))?$", dest: "/api?__p=$1" },
      { handle: "filesystem" },
      { src: "^/(.*)$", dest: "/index.html" },
    ],
  }, null, 2),
);

console.log("\nVercel output ready in .vercel/output");
