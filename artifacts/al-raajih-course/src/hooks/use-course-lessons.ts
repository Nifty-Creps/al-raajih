import { useQuery } from "@tanstack/react-query";
import type { CourseLesson } from "@workspace/api-client-react";
import { useAppAuth } from "@/hooks/auth-context";

export type SavedLesson = CourseLesson;
export function useCourseLessons(teacher = false) {
  const { user } = useAppAuth();
  async function request<T = unknown>(path: string, method = "GET", body?: unknown): Promise<T> {
    const response = await fetch(`${import.meta.env.BASE_URL}api/${path}`, {
      method,
      credentials: "same-origin",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(error?.error || "Unable to save course changes. Please try again.");
    }
    return response.status === 204 ? null as T : response.json() as Promise<T>;
  }
  const query = useQuery<SavedLesson[]>({
    queryKey: ["course-lessons", user?.id, teacher],
    queryFn: () => request<SavedLesson[]>(teacher ? "teacher/lessons" : "lessons"),
    enabled: !!user, refetchInterval: 30000, staleTime: 0,
  });
  return { ...query, request };
}