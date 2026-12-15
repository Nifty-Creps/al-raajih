import { useEffect, useRef } from "react";
import { AppState, Platform } from "react-native";
import NextClassWidget from "@/widgets/next-class";
import type { NextClassProps, WidgetClass, WidgetDay } from "@/widgets/next-class.types";
import { useAuth } from "@/providers/auth";
import { useTimetable, type TimetableEvent } from "./timetable";

const HOUR = 60 * 60 * 1000;
const fmt = (o: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat(undefined, o).format(d);

function toWidgetClass(e: TimetableEvent, isTeacher: boolean): WidgetClass {
  const start = e.start.getTime();
  const who = e.kind === "private" ? (e.who ? `With ${e.who}` : "Private lesson") : isTeacher ? e.where : e.who ? `With ${e.who}` : e.where;
  return {
    key: e.key,
    title: e.title || (e.kind === "private" ? "1-to-1 lesson" : e.where),
    who,
    start,
    end: start + e.minutes * 60_000,
    weekday: fmt({ weekday: "short" }, e.start).toUpperCase(),
    day: fmt({ day: "numeric" }, e.start),
    dayLabel: fmt({ weekday: "short", day: "numeric", month: "short" }, e.start),
    time: fmt({ hour: "numeric", minute: "2-digit" }, e.start),
    endTime: fmt({ hour: "numeric", minute: "2-digit" }, new Date(start + e.minutes * 60_000)),
    color: e.color,
    joinLink: `alraajih://join?class=${encodeURIComponent(e.key)}`,
  };
}

/** Today and the next 13 days, each marked when a class falls on it. */
function upcomingDays(events: TimetableEvent[]): WidgetDay[] {
  const now = new Date();
  const out: WidgetDay[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const start = d.getTime();
    const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
    const weekday = fmt({ weekday: "short" }, d).toUpperCase();
    out.push({
      start,
      letter: weekday.charAt(0),
      weekday,
      day: fmt({ day: "numeric" }, d),
      month: fmt({ month: "long" }, d),
      has: events.some((e) => e.start.getTime() >= start && e.start.getTime() < end),
    });
  }
  return out;
}

/**
 * The moments a widget's look changes (an hour before a class, its start, its end), so iOS can
 * redraw it on time even while the app is closed, plus each midnight for the date and week strip.
 * Android redraws only when we push a snapshot.
 */
function timeline(props: NextClassProps) {
  const now = Date.now();
  const moments = new Set<number>([now]);
  for (const d of props.days.slice(1, 8)) moments.add(d.start);
  for (const i of props.items) {
    for (const t of [i.start - HOUR, i.start, i.end]) if (t > now) moments.add(t);
  }
  return [...moments].sort((a, b) => a - b).slice(0, 24).map((t) => ({ date: new Date(t), props }));
}

function push(props: NextClassProps) {
  try {
    if (Platform.OS === "ios") NextClassWidget.updateTimeline(timeline(props));
    else NextClassWidget.updateSnapshot(props);
  } catch {
    // A missing widget extension (Expo Go, or an older build) must never break the app.
  }
}

function SignedInSync() {
  const { user } = useAuth();
  const { events, isTeacher, isLoading, refetch } = useTimetable();
  const role = user?.role === "teacher" ? "teacher" : user?.role === "student" ? "student" : "";
  const refetchRef = useRef(refetch);
  useEffect(() => {
    refetchRef.current = refetch;
  });

  // Keep the widget current whenever the timetable changes.
  const signature = events.map((e) => `${e.key}:${e.start.getTime()}:${e.minutes}:${e.title}`).join("|");
  useEffect(() => {
    if (isLoading) return;
    const now = Date.now();
    const items = events
      .filter((e) => e.start.getTime() + e.minutes * 60_000 > now)
      .slice(0, 6)
      .map((e) => toWidgetClass(e, isTeacher));
    push({ state: role ? "ready" : "staff", role, items, days: upcomingDays(events) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, isLoading, role]);

  // Coming back to the app refreshes the timetable, and so the widget.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") refetchRef.current();
    });
    return () => sub.remove();
  }, []);
  return null;
}

/** Feeds the "Next class" Home Screen widget from the signed-in user's timetable. Native only. */
export function WidgetSync() {
  const { user, isLoading } = useAuth();
  useEffect(() => {
    if (!isLoading && !user) push({ state: "signedOut", role: "", items: [], days: [] });
  }, [isLoading, user]);
  if (Platform.OS === "web" || !user) return null;
  return <SignedInSync key={user.id} />;
}
