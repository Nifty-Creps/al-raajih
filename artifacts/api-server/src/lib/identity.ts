import type { EmailOtpType } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { authUsersTable, db } from "@workspace/db";
import { verifyPassword } from "./auth";
import { supabaseAdmin, supabaseUserFlow } from "./supabase";
import { logger } from "./logger";

/**
 * Supabase Auth is the source of truth for passwords and email confirmation.
 * Each Supabase user has the same id as its row in auth_users, which keeps the
 * app's profile, role and course access.
 *
 * Accounts created before the move still carry a legacy password hash in
 * auth_users.password_hash. The first time such a user signs in (or asks for
 * a reset), their Supabase account is created with the same id and the legacy
 * hash is cleared, so nobody has to choose a new password.
 */

type LocalUser = typeof authUsersTable.$inferSelect;

export class IdentityExistsError extends Error {
  constructor() {
    super("An account already uses this email.");
  }
}

function isExistsError(error: { code?: string; status?: number; message?: string }): boolean {
  return error.code === "email_exists"
    || error.code === "user_already_exists"
    || error.status === 422 && /already/i.test(error.message ?? "");
}

/** Creates the Supabase account. Returns its id (the id to use for auth_users). */
export async function createIdentity(input: {
  id?: string;
  email: string;
  password?: string;
  fullName?: string;
  confirmed: boolean;
}): Promise<string> {
  const { data, error } = await supabaseAdmin().auth.admin.createUser({
    ...(input.id ? { id: input.id } : {}),
    email: input.email,
    ...(input.password ? { password: input.password } : {}),
    email_confirm: input.confirmed,
    ...(input.fullName ? { user_metadata: { full_name: input.fullName } } : {}),
  });
  if (error || !data.user) {
    if (error && isExistsError(error)) throw new IdentityExistsError();
    throw error ?? new Error("Supabase did not return the new account.");
  }
  return data.user.id;
}

/** Best-effort clean-up when a sign-up could not be finished. */
export async function deleteIdentity(id: string): Promise<void> {
  const { error } = await supabaseAdmin().auth.admin.deleteUser(id);
  if (error && error.status !== 404) logger.warn({ err: error }, "Could not remove an unfinished Supabase account");
}

/** Moves a pre-Supabase account across, keeping its id. */
export async function migrateLegacyIdentity(user: LocalUser, password?: string): Promise<void> {
  try {
    await createIdentity({
      id: user.id,
      email: user.email,
      password,
      fullName: user.fullName,
      confirmed: Boolean(user.emailVerifiedAt),
    });
  } catch (error) {
    if (!(error instanceof IdentityExistsError)) throw error;
    // Already there (e.g. an earlier attempt). Bring the password up to date.
    if (password) await setIdentityPassword(user.id, password);
  }
  await db.update(authUsersTable).set({ passwordHash: null }).where(eq(authUsersTable.id, user.id));
}

export type PasswordCheck = "ok" | "invalid" | "unconfirmed";

export async function checkPassword(user: LocalUser, password: string): Promise<PasswordCheck> {
  if (user.passwordHash) {
    if (!(await verifyPassword(password, user.passwordHash))) return "invalid";
    await migrateLegacyIdentity(user, password);
    return user.emailVerifiedAt ? "ok" : "unconfirmed";
  }

  const { data, error } = await supabaseUserFlow().auth.signInWithPassword({ email: user.email, password });
  if (!error && data.user) return data.user.id === user.id ? "ok" : "invalid";
  if (error?.code === "email_not_confirmed") return "unconfirmed";
  if (error?.code === "invalid_credentials" || error?.status === 400) return "invalid";
  throw error ?? new Error("Supabase sign-in failed.");
}

/** For sign-in with no matching account: spend about the same time as a real check. */
export async function checkPasswordForMissingAccount(password: string): Promise<void> {
  await verifyPassword(password, undefined);
}

/**
 * A one-time token for our own email (confirm address, or reset password).
 * The token is Supabase's hashed token; the app sends it back to us unchanged.
 */
export async function createEmailToken(email: string, purpose: "verify" | "reset"): Promise<string> {
  const { data, error } = await supabaseAdmin().auth.admin.generateLink({
    type: purpose === "reset" ? "recovery" : "magiclink",
    email,
  });
  const token = data?.properties?.hashed_token;
  if (error || !token) throw error ?? new Error("Supabase did not return an email token.");
  return token;
}

const TOKEN_TYPES: Record<"verify" | "reset", EmailOtpType[]> = {
  verify: ["email", "magiclink", "signup"],
  reset: ["recovery"],
};

/** Checks and uses up a token from our email. Returns the user id, or null. */
export async function consumeEmailToken(token: string, purpose: "verify" | "reset"): Promise<string | null> {
  if (!/^[A-Za-z0-9_-]{20,256}$/.test(token)) return null;
  for (const type of TOKEN_TYPES[purpose]) {
    const { data, error } = await supabaseUserFlow().auth.verifyOtp({ token_hash: token, type });
    if (!error && data.user) return data.user.id;
  }
  return null;
}

export async function setIdentityPassword(id: string, password: string): Promise<void> {
  const { error } = await supabaseAdmin().auth.admin.updateUserById(id, { password });
  if (error) throw error;
}
