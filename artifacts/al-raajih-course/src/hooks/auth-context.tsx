import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  getGetCurrentUserQueryKey,
  getGetPortalAccessQueryKey,
  useGetCurrentUser,
  useSignOut,
  type CourseUser,
} from "@workspace/api-client-react";

type AuthContextValue = {
  user: CourseUser | undefined;
  isLoading: boolean;
  refresh: () => Promise<CourseUser | null>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [signedOut, setSignedOut] = useState(false);
  const currentUserQuery = useGetCurrentUser({
    query: {
      queryKey: getGetCurrentUserQueryKey(),
      retry: false,
      staleTime: 0,
    },
  });
  const signOutMutation = useSignOut();
  const currentUserId = currentUserQuery.data?.id;

  const refresh = useCallback(async () => {
    await queryClient.removeQueries({ queryKey: getGetPortalAccessQueryKey() });
    await queryClient.removeQueries({ queryKey: ["course-lessons"] });
    const result = await currentUserQuery.refetch();
    const user = result.isSuccess ? result.data ?? null : null;
    if (currentUserId && user && currentUserId !== user.id) {
      const userQueryHash = queryClient.getQueryCache().find({
        queryKey: getGetCurrentUserQueryKey(),
        exact: true,
      })?.queryHash;
      if (userQueryHash) {
        await queryClient.removeQueries({ predicate: (query) => query.queryHash !== userQueryHash });
      }
    }
    setSignedOut(!user);
    return user;
  }, [currentUserId, currentUserQuery.refetch, queryClient]);

  const signOut = useCallback(async () => {
    try {
      await signOutMutation.mutateAsync(undefined);
      setSignedOut(true);
      queryClient.clear();
      setLocation("/sign-in");
    } catch {
      window.alert("We could not sign you out. Check your connection and try again.");
    }
  }, [queryClient, setLocation, signOutMutation.mutateAsync]);

  const value = useMemo<AuthContextValue>(() => ({
    user: signedOut ? undefined : currentUserQuery.data,
    isLoading: signedOut ? false : currentUserQuery.isLoading,
    refresh,
    signOut,
  }), [currentUserQuery.data, currentUserQuery.isLoading, refresh, signOut, signedOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAppAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAppAuth must be used inside AuthProvider.");
  return context;
}