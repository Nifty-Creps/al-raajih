import { useCallback, useEffect, useState } from "react";
import { readJson, writeJson } from "@/lib/storage";

/** Lesson completion kept on this device, per learner and course (as on the web app). */
export function useProgress(userId: string | undefined, courseId: string) {
  const key = `al-raajih:progress:${userId ?? "anon"}:${courseId}`;
  const [completed, setCompleted] = useState<number[]>([]);
  useEffect(() => {
    let active = true;
    void readJson<number[]>(key, []).then((value) => active && setCompleted(value));
    return () => {
      active = false;
    };
  }, [key]);
  const toggle = useCallback(
    (lessonId: number) => {
      setCompleted((current) => {
        const next = current.includes(lessonId) ? current.filter((id) => id !== lessonId) : [...current, lessonId];
        void writeJson(key, next);
        return next;
      });
    },
    [key],
  );
  return { completed, toggle };
}

export function useLessonNote(userId: string | undefined, lessonId: number) {
  const key = `al-raajih:note:${userId ?? "anon"}:${lessonId}`;
  const [note, setNote] = useState("");
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    void readJson<string>(key, "").then((value) => {
      setNote(value);
      setLoaded(true);
    });
  }, [key]);
  const save = useCallback((value: string) => {
    setNote(value);
    void writeJson(key, value);
  }, [key]);
  return { note, save, loaded };
}
