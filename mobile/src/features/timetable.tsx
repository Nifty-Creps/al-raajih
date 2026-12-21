import { Feather } from "@/components/icon";
import { useQueries } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Linking, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  getGetPrivateLessonHomeQueryKey,
  getListStudentCoursesQueryKey,
  getListTeacherCoursesQueryKey,
  getListTeacherLiveSessionsQueryOptions,
  getListTeacherPrivateLessonsQueryKey,
  getListUpcomingLiveSessionsQueryOptions,
  useGetPrivateLessonHome,
  useListStudentCourses,
  useListTeacherCourses,
  useListTeacherPrivateLessons,
  type Course,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, Glass, Tappable, Txt, tap } from "@/components/ui";
import { countdown, meetingProviderName } from "@/lib/format";
import { useAuth } from "@/providers/auth";
import { accentFor, fonts, radius, space } from "@/theme";
import { locale, t } from "@/lib/i18n";

export type TimetableEvent = {
  key: string;
  title: string;
  start: Date;
  minutes: number;
  kind: "class" | "private";
  courseId?: string;
  where: string;
  who: string;
  color: string;
  meetingUrl: string;
  secondMeetingUrl: string;
};

const PRIVATE_COLOR = "#8FB7EA";

/** Every class and private lesson the signed-in student or teacher has coming up, oldest first. */
export function useTimetable() {
  const { user } = useAuth();
  const role = user?.role;
  const isTeacher = role === "teacher";
  const isStudent = role === "student";

  const studentCourses = useListStudentCourses({ query: { queryKey: getListStudentCoursesQueryKey(), enabled: isStudent } });
  const teacherCourses = useListTeacherCourses({ query: { queryKey: getListTeacherCoursesQueryKey(), enabled: isTeacher } });
  const courses: Course[] = (isTeacher ? teacherCourses.data : studentCourses.data) ?? [];

  const live = useQueries({
    queries: courses.map((course) =>
      isTeacher
        ? { ...getListTeacherLiveSessionsQueryOptions({ courseId: course.id }), refetchInterval: 60_000 }
        : { ...getListUpcomingLiveSessionsQueryOptions({ courseId: course.id }), refetchInterval: 60_000 },
    ),
  });
  const studentPrivate = useGetPrivateLessonHome({ query: { queryKey: getGetPrivateLessonHomeQueryKey(), enabled: isStudent, retry: false } });
  const teacherPrivate = useListTeacherPrivateLessons({ query: { queryKey: getListTeacherPrivateLessonsQueryKey(), enabled: isTeacher, retry: false } });

  const events = useMemo(() => {
    const out: TimetableEvent[] = [];
    live.forEach((q, i) => {
      const course = courses[i];
      for (const s of q.data ?? []) {
        out.push({
          key: `c-${course.id}-${s.id}`,
          title: s.title,
          start: new Date(s.startsAt),
          minutes: s.durationMinutes,
          kind: "class",
          courseId: course.id,
          where: course.title,
          who: isTeacher ? "Your class" : s.teacherName || course.instructorName,
          color: accentFor(course.id).accent,
          meetingUrl: s.meetingUrl,
          secondMeetingUrl: s.secondMeetingUrl ?? "",
        });
      }
    });
    const privates = (isTeacher ? teacherPrivate.data : studentPrivate.data?.sessions) ?? [];
    for (const p of privates) {
      out.push({
        key: `p-${p.id}`,
        title: p.title,
        start: new Date(p.startsAt),
        minutes: p.durationMinutes,
        kind: "private",
        where: "Private lesson",
        who: isTeacher ? p.studentName : p.teacherName,
        color: PRIVATE_COLOR,
        meetingUrl: p.meetingUrl,
        secondMeetingUrl: p.secondMeetingUrl ?? "",
      });
    }
    return out.sort((a, b) => a.start.getTime() - b.start.getTime());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live.map((q) => q.dataUpdatedAt).join(), studentPrivate.dataUpdatedAt, teacherPrivate.dataUpdatedAt, courses.length, isTeacher]);

  const isLoading = (isTeacher ? teacherCourses.isLoading : studentCourses.isLoading) || live.some((q) => q.isLoading);
  const refetch = () => {
    void (isTeacher ? teacherCourses.refetch() : studentCourses.refetch());
    live.forEach((q) => void q.refetch());
    if (isTeacher) void teacherPrivate.refetch();
    else void studentPrivate.refetch();
  };
  return { events, courses, isTeacher, isLoading, refetch, isRefetching: live.some((q) => q.isRefetching) };
}

export const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export function startOfWeek(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const offset = (x.getDay() + 6) % 7; // Monday first
  x.setDate(x.getDate() - offset);
  return x;
}

export function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

const fmt = (o: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat(locale(), o).format(d);
export const timeLabel = (d: Date) => fmt({ hour: "numeric", minute: "2-digit" }, d);

export function openEvent(e: TimetableEvent, isTeacher: boolean) {
  tap();
  if (e.kind === "private") return router.push(isTeacher ? "/teacher/private" : "/");
  if (!e.courseId) return;
  if (isTeacher) router.push({ pathname: "/teacher/[courseId]", params: { courseId: e.courseId, tab: "live" } });
  else router.push({ pathname: "/learn/[courseId]", params: { courseId: e.courseId, tab: "live" } });
}

/** Week strip: seven days, the chosen day in a gold pill, today ringed, and a dot per lesson. */
export function WeekStrip({ weekStart, selected, onSelect, events }: { weekStart: Date; selected: Date; onSelect: (d: Date) => void; events: TimetableEvent[] }) {
  const c = useColors();
  const todayKey = dayKey(new Date());
  const byDay = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const e of events) {
      const k = dayKey(e.start);
      m.set(k, [...(m.get(k) ?? []), e.color]);
    }
    return m;
  }, [events]);
  return (
    <View style={{ flexDirection: "row", gap: 4 }}>
      {Array.from({ length: 7 }, (_, i) => {
        const d = addDays(weekStart, i);
        const k = dayKey(d);
        const isSel = k === dayKey(selected);
        const isToday = k === todayKey;
        const dots = (byDay.get(k) ?? []).slice(0, 3);
        return (
          <Tappable key={k} accessibilityLabel={fmt({ weekday: "long", day: "numeric", month: "long" }, d)} onPress={() => onSelect(d)} scaleTo={0.92} style={{ flex: 1, alignItems: "center", paddingVertical: 10, gap: 6, borderRadius: 18, overflow: "hidden", borderWidth: 1, borderColor: isSel ? "rgba(173,191,202,0.5)" : "transparent" }}>
            {isSel ? <LinearGradient colors={["rgba(173,191,202,0.28)", "rgba(173,191,202,0.08)"]} style={StyleSheet.absoluteFill} /> : null}
            <Txt variant="caption" color={isSel ? c.accent : c.faint} style={{ fontSize: 11, letterSpacing: 0.4 }}>{fmt({ weekday: "narrow" }, d)}</Txt>
            <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: isToday && !isSel ? 1 : 0, borderColor: c.accent }}>
              <Txt variant="bodyStrong" color={isSel ? c.text : isToday ? c.accent : c.muted} style={{ fontSize: 16 }}>{d.getDate()}</Txt>
            </View>
            <View style={{ flexDirection: "row", gap: 3, height: 5 }}>
              {dots.map((color, j) => <View key={j} style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: color }} />)}
            </View>
          </Tappable>
        );
      })}
    </View>
  );
}

/** Small "Join" pill: the camera icon says the rest. */
function JoinPill({ url, label, live }: { url: string; label: string; live?: boolean }) {
  const c = useColors();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${label} on ${meetingProviderName(url)}`} hitSlop={6}
      onPress={() => { tap(); void Linking.openURL(url); }}
      style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 6, height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: live ? c.danger : c.text, opacity: pressed ? 0.85 : 1 })}>
      <Feather name="video" size={14} color={c.bg} />
      <Txt variant="caption" color={c.bg} style={{ fontFamily: fonts.bodyBold }}>{label}</Txt>
    </Pressable>
  );
}

/** One lesson on the day's timeline: time on the left, a coloured node on the rail, a glass card. */
export function TimelineItem({ event, isTeacher, last, index, showJoin }: { event: TimetableEvent; isTeacher: boolean; last: boolean; index: number; showJoin?: boolean }) {
  const c = useColors();
  const end = new Date(event.start.getTime() + event.minutes * 60_000);
  const when = countdown(event.start.toISOString(), event.minutes);
  const live = when === "Live now";
  const past = when === "Ended";
  return (
    <Animated.View entering={FadeInDown.duration(350).delay(index * 50)} style={{ flexDirection: "row", gap: space.md, opacity: past ? 0.5 : 1 }}>
      <View style={{ width: 54, alignItems: "flex-end", paddingTop: 16 }}>
        <Txt variant="caption" style={{ fontFamily: fonts.bodyBold }}>{timeLabel(event.start)}</Txt>
        <Txt variant="caption" faint style={{ fontSize: 11 }}>{event.minutes} min</Txt>
      </View>
      <View style={{ alignItems: "center", width: 22 }}>
        <View style={{ marginTop: 14, width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: `${event.color}26`, borderWidth: 1.5, borderColor: live ? c.danger : event.color }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: live ? c.danger : event.color }} />
        </View>
        {!last ? <View style={{ flex: 1, width: 1.5, marginTop: 4, backgroundColor: "rgba(255,255,255,0.10)" }} /> : null}
      </View>
      <View style={{ flex: 1, paddingBottom: last ? 0 : space.md }}>
        <Tappable accessibilityLabel={`${event.title}, ${timeLabel(event.start)}`} onPress={() => openEvent(event, isTeacher)} scaleTo={0.985}>
          <Glass rim={live ? c.danger : undefined} style={{ borderRadius: radius.lg, padding: space.lg, gap: 6 }}>
            <View style={{ position: "absolute", left: 0, top: 14, bottom: 14, width: 3, borderRadius: 2, backgroundColor: event.color }} />
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Feather name={event.kind === "private" ? "user" : "users"} size={12} color={event.color} />
              <Txt variant="caption" color={event.color} numberOfLines={1} style={{ flex: 1, fontFamily: fonts.bodyBold }}>{event.where}</Txt>
              <Txt variant="caption" color={live ? c.danger : c.faint}>{live ? "● Live now" : past ? "Ended" : when}</Txt>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
              <Txt variant="heading" numberOfLines={2} style={{ flex: 1, fontSize: 17, lineHeight: 22 }}>{event.title}</Txt>
              {(live || (showJoin && !past)) && event.meetingUrl ? (
                <View style={{ flexDirection: "row", gap: 6 }}>
                  <JoinPill url={event.meetingUrl} label={event.secondMeetingUrl ? "Join 1" : "Join"} live={live} />
                  {event.secondMeetingUrl ? <JoinPill url={event.secondMeetingUrl} label="Join 2" /> : null}
                </View>
              ) : null}
            </View>
            <Txt variant="small" muted numberOfLines={1}>{timeLabel(event.start)} – {timeLabel(end)} · {event.who}</Txt>
          </Glass>
        </Tappable>
      </View>
    </Animated.View>
  );
}

/** Compact row for the "Coming up" list under the day view. */
export function UpcomingRow({ event, isTeacher, first }: { event: TimetableEvent; isTeacher: boolean; first: boolean }) {
  const c = useColors();
  return (
    <Tappable accessibilityLabel={event.title} onPress={() => openEvent(event, isTeacher)} scaleTo={0.99} style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.md, paddingHorizontal: space.lg, borderTopWidth: first ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.line }}>
      <View style={{ width: 44, alignItems: "center" }}>
        <Txt variant="caption" color={event.color} style={{ fontSize: 11, fontFamily: fonts.bodyBold }}>{fmt({ weekday: "short" }, event.start).toUpperCase()}</Txt>
        <Txt variant="title" style={{ fontSize: 22, lineHeight: 26 }}>{event.start.getDate()}</Txt>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="bodyStrong" numberOfLines={1}>{event.title}</Txt>
        <Txt variant="small" faint numberOfLines={1}>{timeLabel(event.start)} · {event.where}</Txt>
      </View>
      <Feather name="chevron-right" size={16} color={c.faint} />
    </Tappable>
  );
}

/**
 * The timetable on Home: this week's strip, the chosen day's lessons, and the next one after it.
 * Used where there's no course card to lead with (1-to-1 learners and teachers).
 */
export function CalendarGlance() {
  const c = useColors();
  const { events, isTeacher, isLoading } = useTimetable();
  const [selected, setSelected] = useState(() => new Date());
  const weekStart = startOfWeek(selected);
  const dayEvents = events.filter((e) => dayKey(e.start) === dayKey(selected));
  const endOfDay = addDays(new Date(selected.getFullYear(), selected.getMonth(), selected.getDate()), 1).getTime();
  const nextAfter = events.find((e) => e.start.getTime() >= endOfDay);
  const isToday = dayKey(selected) === dayKey(new Date());
  return (
    <View style={{ gap: space.lg }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
        <Txt variant="heading">Your calendar</Txt>
        <Tappable accessibilityLabel="Open the timetable" onPress={() => { tap(); router.push("/timetable"); }} style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
          <Txt variant="caption" muted>{fmt({ month: "long" }, selected)}</Txt>
          <Feather name="chevron-right" size={14} color={c.muted} />
        </Tappable>
      </View>
      <Glass style={{ borderRadius: radius.xl, padding: space.sm }}>
        <WeekStrip weekStart={weekStart} selected={selected} onSelect={(d) => { tap(); setSelected(d); }} events={events} />
      </Glass>
      {isLoading ? null : dayEvents.length ? (
        <View>{dayEvents.map((e, i) => <TimelineItem key={e.key} event={e} isTeacher={isTeacher} last={i === dayEvents.length - 1} index={i} showJoin />)}</View>
      ) : (
        <Txt variant="small" faint center>{isToday ? t("Nothing booked today.") : t("Nothing booked on {day}.", { day: fmt({ weekday: "long" }, selected) })}</Txt>
      )}
      {!isLoading && nextAfter ? (
        <Glass style={{ borderRadius: radius.lg, overflow: "hidden" }}>
          <UpcomingRow event={nextAfter} isTeacher={isTeacher} first />
        </Glass>
      ) : null}
    </View>
  );
}
