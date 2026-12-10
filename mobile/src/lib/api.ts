import Constants from "expo-constants";
import { Platform } from "react-native";
import {
  setAuthTokenGetter,
  setBaseUrl,
  type CourseUser,
} from "@workspace/api-client-react";
import { secureStore } from "./storage";

const TOKEN_KEY = "al-raajih.session";
const configuredUrl =
  process.env.EXPO_PUBLIC_API_URL ||
  (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl ||
  "";

/**
 * Base URL of the API host (no trailing slash, no /api). The web build is
 * served by the same Vercel site as the API, so on web it is always same-origin.
 */
export const API_URL = Platform.OS === "web" ? "" : configuredUrl.replace(/\/+$/, "");
export const isApiConfigured = Platform.OS === "web" || API_URL.length > 0;

let sessionToken: string | null = null;

setBaseUrl(API_URL || null);
setAuthTokenGetter(() => sessionToken);

export async function loadSessionToken(): Promise<string | null> {
  sessionToken = await secureStore.get(TOKEN_KEY);
  return sessionToken;
}

export async function saveSessionToken(token: string | null): Promise<void> {
  sessionToken = token;
  await secureStore.set(TOKEN_KEY, token);
}

export function getSessionToken() {
  return sessionToken;
}

export function apiUrl(path: string) {
  return `${API_URL}${path}`;
}

export function authHeaders(): Record<string, string> {
  return sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {};
}

/** Turns "HTTP 400 Bad Request: Some message" into "Some message". */
export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (!error) return fallback;
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  if (!message) return fallback;
  if (/network request failed|failed to fetch/i.test(message)) {
    return "We couldn’t reach Al-Raajih. Check your connection and try again.";
  }
  const stripped = message.replace(/^HTTP \d{3}[^:]*:\s*/, "");
  return /^HTTP \d{3}/.test(stripped) ? fallback : stripped;
}

async function readError(response: Response) {
  try {
    const data = (await response.json()) as { error?: string; message?: string };
    return data.error || data.message || `Request failed (${response.status}).`;
  } catch {
    return `Request failed (${response.status}).`;
  }
}

/**
 * Sign-in and email verification create a session. The generated client only
 * returns the body, so these two calls read the session token header themselves.
 */
async function sessionRequest(path: string, body: unknown): Promise<CourseUser> {
  const response = await fetch(apiUrl(path), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-Al-Raajih-Client": "mobile",
    },
    credentials: "include",
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(await readError(response));
  const token = response.headers.get("x-session-token");
  if (token) await saveSessionToken(token);
  return (await response.json()) as CourseUser;
}

export const sessionApi = {
  signIn: (email: string, password: string) => sessionRequest("/api/auth/sign-in", { email, password }),
  verifyEmail: (token: string) => sessionRequest("/api/auth/verify-email", { token }),
};
