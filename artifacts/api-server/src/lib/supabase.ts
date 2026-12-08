import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase handles sign-in (passwords, email confirmation, password resets) and
 * file storage. The API still keeps its own session cookie / bearer token, so
 * the web app and the mobile app talk to the same /api/auth routes as before.
 *
 * Env:
 *   SUPABASE_URL          https://<project-ref>.supabase.co
 *   SUPABASE_SECRET_KEY   the project's secret (service_role) key — server only
 *   SUPABASE_STORAGE_BUCKET  private bucket for course files (default "course-files")
 */

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} must be set to use Supabase.`);
  return value;
}

function secretKey(): string {
  return process.env.SUPABASE_SECRET_KEY?.trim() || requireEnv("SUPABASE_SERVICE_ROLE_KEY");
}

const clientOptions = {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
} as const;

let adminClient: SupabaseClient | null = null;

/** Service client for admin auth calls and storage. Never signs in as a user. */
export function supabaseAdmin(): SupabaseClient {
  adminClient ??= createClient(requireEnv("SUPABASE_URL"), secretKey(), clientOptions);
  return adminClient;
}

/**
 * A throwaway client for calls that create a user session (password sign-in,
 * one-time token checks), so a user's token never leaks into the shared client.
 */
export function supabaseUserFlow(): SupabaseClient {
  return createClient(requireEnv("SUPABASE_URL"), secretKey(), clientOptions);
}

export function storageBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET?.trim() || "course-files";
}
