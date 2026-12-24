import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getCurrentUser,
  getGetCurrentUserQueryKey,
  signOut as apiSignOut,
  type CourseUser,
} from "@workspace/api-client-react";
import { loadSessionToken, saveSessionToken, sessionApi } from "@/lib/api";
import { ACCOUNTS_HERE } from "@/lib/surface";

type AuthState = {
  user: CourseUser | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<CourseUser>;
  verifyEmail: (token: string) => Promise<CourseUser>;
  signOut: () => Promise<void>;
  refresh: () => Promise<CourseUser | null>;
};

const AuthContext = createContext<AuthState | null>(null);

/** Guards against a misconfigured server address answering with an HTML page. */
function isCourseUser(value: unknown): value is CourseUser {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === "string" && typeof v.email === "string" && typeof v.fullName === "string" && typeof v.role === "string";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<CourseUser | null>(null);
  const [isLoading, setIsLoading] = useState(ACCOUNTS_HERE);

  const refresh = useCallback(async () => {
    try {
      const result: unknown = await getCurrentUser();
      const current = isCourseUser(result) ? result : null;
      setUser(current);
      queryClient.setQueryData(getGetCurrentUserQueryKey(), current);
      return current;
    } catch {
      setUser(null);
      return null;
    }
  }, [queryClient]);

  useEffect(() => {
    // The website has no accounts (they live in the app), so it never restores a session.
    if (!ACCOUNTS_HERE) return;
    let active = true;
    (async () => {
      await loadSessionToken();
      if (active) await refresh();
      if (active) setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refresh]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      queryClient.clear();
      const signedIn = await sessionApi.signIn(email, password);
      const confirmed = await refresh();
      if (!confirmed) throw new Error("Your sign-in succeeded, but we could not confirm the session. Please try again.");
      return signedIn;
    },
    [queryClient, refresh],
  );

  const verifyEmail = useCallback(
    async (token: string) => {
      queryClient.clear();
      const verified = await sessionApi.verifyEmail(token);
      await refresh();
      return verified;
    },
    [queryClient, refresh],
  );

  const signOut = useCallback(async () => {
    try {
      await apiSignOut();
    } catch {
      /* the local session is cleared either way */
    }
    await saveSessionToken(null);
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  const value = useMemo(
    () => ({ user, isLoading, signIn, verifyEmail, signOut, refresh }),
    [user, isLoading, signIn, verifyEmail, signOut, refresh],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
