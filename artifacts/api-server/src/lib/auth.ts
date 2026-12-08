import {
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import type { Request, Response } from "express";
import { and, eq, gt, isNull } from "drizzle-orm";
import { authSessionsTable, authUsersTable, db } from "@workspace/db";

export const AUTH_SESSION_COOKIE = "alraajih_session";
const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
const SCRYPT_OPTIONS = { N: 16_384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const SCRYPT_KEY_LENGTH = 64;

export type CourseUser = {
  id: string;
  email: string;
  fullName: string;
  role: "student" | "teacher" | "admin";
};

type SessionUser = CourseUser & { courseAccessConfiguredAt: Date | null };

export function isEmailVerificationBypassed(): boolean {
  return process.env.NODE_ENV === "development" && process.env.AUTH_EMAIL_BYPASS === "true";
}

function derivePasswordKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, SCRYPT_KEY_LENGTH, SCRYPT_OPTIONS, (error, key) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(key);
    });
  });
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isEmailInAllowlist(email: string, variableNames: string[]): boolean {
  const normalizedEmail = normalizeEmail(email);
  return variableNames.some((variableName) =>
    (process.env[variableName] ?? "")
      .split(",")
      .map(normalizeEmail)
      .filter(Boolean)
      .includes(normalizedEmail),
  );
}

export function isTeacherEmail(email: string): boolean {
  return isEmailInAllowlist(email, ["TEACHER_EMAILS", "ADDITIONAL_TEACHER_EMAILS"]);
}

export function isAdminEmail(email: string): boolean {
  return isEmailInAllowlist(email, ["ADMIN_EMAILS", "ADDITIONAL_ADMIN_EMAILS"]);
}

export function hashOpaqueToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function makeOpaqueToken(): string {
  return randomBytes(32).toString("base64url");
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = await derivePasswordKey(password, salt);
  return `${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string | undefined): Promise<boolean> {
  if (!storedHash) {
    await derivePasswordKey(password, "account-does-not-exist");
    return false;
  }

  const [salt, encodedKey] = storedHash.split(":");
  if (!salt || !encodedKey || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(encodedKey)) {
    return false;
  }

  const actualKey = await derivePasswordKey(password, salt);
  const expectedKey = Buffer.from(encodedKey, "hex");
  return timingSafeEqual(actualKey, expectedKey);
}

/** Header a native client sends to ask for its session token in the response. */
export const MOBILE_CLIENT_HEADER = "x-al-raajih-client";
/** Response header that carries the session token to native clients. */
export const SESSION_TOKEN_HEADER = "X-Session-Token";

function isMobileClient(request: Request): boolean {
  return request.get(MOBILE_CLIENT_HEADER) === "mobile";
}

/**
 * The session token for this request: the browser's httpOnly cookie, or for the
 * mobile app (which has no cookie jar it controls) an `Authorization: Bearer` header.
 */
function readSessionToken(request: Request): string | undefined {
  const cookieToken = request.cookies?.[AUTH_SESSION_COOKIE];
  if (typeof cookieToken === "string" && cookieToken) return cookieToken;
  const authorization = request.get("authorization");
  const match = authorization?.match(/^Bearer\s+([A-Za-z0-9_-]{43})$/);
  return match?.[1];
}

export async function getAuthenticatedUser(request: Request): Promise<SessionUser | null> {
  const token = readSessionToken(request);
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
    return null;
  }

  const [user] = await db
    .select({
      id: authUsersTable.id,
      email: authUsersTable.email,
      fullName: authUsersTable.fullName,
      role: authUsersTable.role,
      courseAccessConfiguredAt: authUsersTable.courseAccessConfiguredAt,
    })
    .from(authSessionsTable)
    .innerJoin(authUsersTable, eq(authSessionsTable.userId, authUsersTable.id))
    .where(and(
      eq(authSessionsTable.tokenHash, hashOpaqueToken(token)),
      gt(authSessionsTable.expiresAt, new Date()),
      isNull(authUsersTable.deactivatedAt),
    ))
    .limit(1);

  return user ?? null;
}

export async function createSession(userId: string, response: Response, request?: Request): Promise<void> {
  const rawToken = makeOpaqueToken();
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
  await db.insert(authSessionsTable).values({
    tokenHash: hashOpaqueToken(rawToken),
    userId,
    expiresAt,
  });

  response.cookie(AUTH_SESSION_COOKIE, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_LIFETIME_MS,
  });

  if (request && isMobileClient(request)) {
    response.set(SESSION_TOKEN_HEADER, rawToken);
  }
}

export async function revokeSession(request: Request, response: Response): Promise<void> {
  const token = readSessionToken(request);
  if (typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token)) {
    await db.delete(authSessionsTable).where(eq(authSessionsTable.tokenHash, hashOpaqueToken(token)));
  }

  response.clearCookie(AUTH_SESSION_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}