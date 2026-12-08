import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

// DATABASE_URL, or POSTGRES_URL as set by Vercel's Supabase integration.
const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL (or POSTGRES_URL) must be set. Did you forget to provision a database?",
  );
}

/**
 * Supabase: use the connection pooler URL (port 6543, "Transaction" mode) when
 * the API runs as serverless functions on Vercel. Supabase requires TLS, and
 * its certificates are signed by Supabase's own CA, so we encrypt without
 * checking the chain unless DATABASE_SSL=verify is set.
 */
function poolConfig(connectionString: string): pg.PoolConfig {
  const url = new URL(connectionString);
  const isLocal = ["localhost", "127.0.0.1", "helium"].includes(url.hostname);
  const sslSetting = process.env.DATABASE_SSL ?? (isLocal ? "disable" : "require");
  // Query options like sslmode or Supabase's "supa" marker would be sent to the
  // server as settings; TLS is configured below instead.
  url.search = "";
  return {
    connectionString: url.toString(),
    ssl: sslSetting === "disable" ? false : { rejectUnauthorized: sslSetting === "verify" },
    max: Number(process.env.DATABASE_POOL_MAX || (process.env.VERCEL ? 3 : 10)),
    idleTimeoutMillis: 10_000,
  };
}

export const pool = new Pool(poolConfig(databaseUrl));
export const db = drizzle(pool, { schema });

export * from "./schema";
