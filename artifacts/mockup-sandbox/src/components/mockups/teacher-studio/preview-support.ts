import { useState } from "react";

export type SavedLesson = {
  id: number;
  title: string;
  unit: string;
  duration: string;
  url: string;
  status: "Published" | "Draft";
  updated: string;
};

export type LiveSession = {
  id: number;
  title: string;
  details: string;
  meetingUrl: string;
  startsAt: Date;
  timeZone: string;
  durationMinutes: number;
  accessDetails: string;
  teacherName: string;
  createdAt: Date;
};
export type TeacherInvitationReceipt = { email: string };

const mockLessons: SavedLesson[] = [
  { id: 1, title: "The opening of Tuhfatul Atfaal", unit: "Begin here", duration: "12:40", url: "https://youtube.com/watch?v=example", status: "Published", updated: "2026-10-09T12:00:00.000Z" },
  { id: 2, title: "Nūn sākinah: the clear readings", unit: "Nūn sākinah & tanwīn", duration: "18:24", url: "", status: "Draft", updated: "2026-10-07T09:30:00.000Z" },
  { id: 3, title: "Idghām with ghunnah", unit: "Nūn sākinah & tanwīn", duration: "16:10", url: "https://youtube.com/watch?v=example", status: "Published", updated: "2026-10-04T14:20:00.000Z" },
];

const mockSessions: LiveSession[] = [
  {
    id: 1,
    title: "Weekly tajweed class",
    details: "Bring your notes from the nūn sākinah lesson.",
    meetingUrl: "https://meet.google.com/abc-defg-hij",
    startsAt: new Date(Date.now() + 4 * 60 * 60 * 1000),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London",
    durationMinutes: 60,
    accessDetails: "",
    teacherName: "Ustadh Ibrahim",
    createdAt: new Date(),
  },
];

export function useCourseLessons(_teacherMode?: boolean) {
  const [lessons] = useState(mockLessons);
  const request = async <T = unknown>(_path: string, _method?: string, body?: unknown): Promise<T> => body as T;
  return { data: lessons, isLoading: false, error: null as Error | null, request, refetch: async () => ({ data: lessons }) };
}

export function useAppAuth() {
  return { user: { fullName: "Ustadh Ibrahim" }, signOut: async () => undefined };
}

export function useListTeacherLiveSessions(_options?: unknown) {
  const [sessions] = useState(mockSessions);
  return {
    data: sessions,
    isLoading: false,
    error: null as Error | null,
    refetch: async () => ({ data: sessions }),
  };
}

export function getListTeacherLiveSessionsQueryKey() {
  return ["/api/teacher/live-sessions"] as const;
}
