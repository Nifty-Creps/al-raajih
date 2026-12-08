import type React from "react";
import type { Feather } from "@expo/vector-icons";
import { getListLessonsQueryKey, useListLessons, type CourseId, type CourseLesson } from "@workspace/api-client-react";
import { useAuth } from "@/providers/auth";
import { useProgress } from "./progress";

/** Published lessons for a course plus this learner's on-device progress through them. */
export function useCourseProgress(courseId: CourseId, enabled = true) {
  const { user } = useAuth();
  const params = { courseId };
  const lessons = useListLessons(params, { query: { queryKey: getListLessonsQueryKey(params), enabled } });
  const { completed, toggle } = useProgress(user?.id, courseId);
  const list = lessons.data ?? [];
  const done = list.filter((l) => completed.includes(l.id)).length;
  const next = list.find((l) => !completed.includes(l.id));
  return {
    query: lessons,
    lessons: list,
    completed,
    toggle,
    done,
    total: list.length,
    percent: list.length ? Math.round((done / list.length) * 100) : 0,
    next,
    finished: list.length > 0 && done === list.length,
  };
}

export const lessonIcon: Record<CourseLesson["type"], React.ComponentProps<typeof Feather>["name"]> = {
  video: "play",
  reading: "book-open",
  resource: "link",
  practice: "edit-3",
  quiz: "help-circle",
};

