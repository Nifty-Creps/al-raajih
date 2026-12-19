import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  getListStudentCoursesQueryKey,
  getListUpcomingLiveSessionsQueryKey,
  useListStudentCourses,
  useListUpcomingLiveSessions,
  type CourseId,
  type CourseLesson,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Ambient, Avatar, Button, EmptyState, ErrorState, Gap, IconButton, Loading, ProgressBar, Screen, Skeleton, Tappable, Txt, tap } from "@/components/ui";
import { CommunityFeed } from "@/features/community";
import { openChat, useInbox } from "@/features/inbox";
import { lessonIcon, useCourseProgress } from "@/features/course-progress";
import { JoinButtons, SessionCard } from "@/features/live";
import { ResourceLibrary } from "@/features/resources";
import { errorMessage } from "@/lib/api";
import { images, publicCourses } from "@/lib/content";
import { countdown, formatSessionTime } from "@/lib/format";
import { accentFor, fonts, palette, radius, space } from "@/theme";

type Tab = "lessons" | "live" | "resources" | "community";

const TABS: { value: Tab; label: string }[] = [
  { value: "lessons", label: "Lessons" },
  { value: "live", label: "Live" },
  { value: "resources", label: "Files" },
  { value: "community", label: "Discussion" },
];

const pad2 = (n: number) => String(n).padStart(2, "0");
const kindLabel = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);


/**
 * Lessons grouped into unit cards. Each card has a mono unit number, a Playfair title and a hairline
 * progress rule; rows are numbered, finished ones ticked, and the next one lit in the course colour.
 */
function LessonUnits({ lessons, completed, nextId, accent, onOpen }: { lessons: CourseLesson[]; completed: number[]; nextId?: number; accent: string; onOpen: (lesson: CourseLesson) => void }) {
  const c = useColors();
  const units = useMemo(() => [...new Set(lessons.map((l) => l.unit))], [lessons]);
  let position = 0;
  return (
    <View style={{ gap: space.lg }}>
      {units.map((unit, unitIndex) => {
        const items = lessons.filter((l) => l.unit === unit);
        const unitDone = items.filter((l) => completed.includes(l.id)).length;
        return (
          <Animated.View key={unit} entering={FadeInDown.duration(380).delay(unitIndex * 60)} style={{ borderRadius: radius.xl, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, overflow: "hidden" }}>
            <View style={{ paddingHorizontal: space.xl, paddingTop: space.xl, paddingBottom: space.lg, gap: 10 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Txt variant="caption" color={c.faint} style={{ fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 1.4 }}>UNIT {pad2(unitIndex + 1)}</Txt>
                <Txt variant="caption" color={unitDone === items.length ? accent : c.faint} style={{ fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 1 }}>{unitDone}/{items.length}</Txt>
              </View>
              <Txt variant="title" style={{ fontSize: 24, lineHeight: 30 }}>{unit}</Txt>
              <View style={{ height: 2, borderRadius: 1, backgroundColor: c.line, overflow: "hidden" }}>
                <View style={{ width: `${items.length ? (unitDone / items.length) * 100 : 0}%`, height: 2, backgroundColor: accent }} />
              </View>
            </View>
            {items.map((lesson) => {
              position += 1;
              const done = completed.includes(lesson.id);
              const isNext = lesson.id === nextId;
              return (
                <Pressable
                  key={lesson.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Lesson ${position}: ${lesson.title}${done ? ", completed" : isNext ? ", up next" : ""}`}
                  onPress={() => { tap(); onOpen(lesson); }}
                  style={({ pressed }) => [
                    { flexDirection: "row", alignItems: "center", gap: space.lg, paddingHorizontal: space.xl, paddingVertical: 15, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line },
                    isNext && { backgroundColor: `${accent}14` },
                    pressed && { backgroundColor: c.raised },
                  ]}
                >
                  {isNext ? <View style={{ position: "absolute", left: 0, top: 10, bottom: 10, width: 3, borderRadius: 2, backgroundColor: accent }} /> : null}
                  <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: done ? accent : "transparent", borderWidth: done ? 0 : 1, borderColor: isNext ? accent : c.lineStrong }}>
                    {done ? <Feather name="check" size={16} color={palette.ink} /> : <Txt variant="caption" color={isNext ? accent : c.muted} style={{ fontFamily: fonts.monoMedium, fontSize: 11 }}>{pad2(position)}</Txt>}
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Txt variant="bodyStrong" numberOfLines={2} color={done ? c.muted : c.text} style={{ fontSize: 15.5 }}>{lesson.title}</Txt>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Feather name={lessonIcon[lesson.type]} size={11} color={c.faint} />
                      <Txt variant="caption" faint>{kindLabel(lesson.type)}{lesson.duration ? ` · ${lesson.duration}` : ""}</Txt>
                      {isNext ? <Txt variant="caption" color={accent} style={{ fontFamily: fonts.bodyBold }}>· Up next</Txt> : null}
                    </View>
                  </View>
                  <Feather name={isNext ? "play-circle" : "chevron-right"} size={isNext ? 22 : 16} color={isNext ? accent : c.faint} />
                </Pressable>
              );
            })}
          </Animated.View>
        );
      })}
    </View>
  );
}

/** Text tabs with a slate underline under the current one; sticks under the hero while scrolling. */
function UnderlineTabs({ value, onChange, liveCount, accent }: { value: Tab; onChange: (t: Tab) => void; liveCount?: number; accent: string }) {
  const c = useColors();
  return (
    <View style={{ backgroundColor: c.bg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line, paddingHorizontal: space.xl }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.xl }}>
        {TABS.map((t) => {
          const on = t.value === value;
          return (
            <Pressable key={t.value} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { tap(); onChange(t.value); }} style={{ paddingTop: 16, paddingBottom: 14, flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Txt variant="bodyStrong" color={on ? c.text : c.faint} style={{ fontSize: 15, fontFamily: on ? fonts.bodyBold : fonts.bodyMedium }}>{t.label}</Txt>
              {t.value === "live" && liveCount ? (
                <View style={{ minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5, alignItems: "center", justifyContent: "center", backgroundColor: accent }}>
                  <Txt variant="caption" color={palette.ink} style={{ fontSize: 10.5, fontFamily: fonts.bodyBold }}>{liveCount}</Txt>
                </View>
              ) : null}
              {on ? <View style={{ position: "absolute", left: 0, right: 0, bottom: -StyleSheet.hairlineWidth, height: 2, borderRadius: 1, backgroundColor: c.text }} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default function LearnerCourseScreen() {
  const { courseId, tab: initialTab } = useLocalSearchParams<{ courseId: CourseId; tab?: Tab | "messages" }>();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>(initialTab && initialTab !== "messages" ? initialTab : "lessons");
  const courses = useListStudentCourses({ query: { queryKey: getListStudentCoursesQueryKey() } });
  const course = courses.data?.find((item) => item.id === courseId);
  const params = { courseId };
  const progress = useCourseProgress(courseId, !!course);
  const live = useListUpcomingLiveSessions(params, { query: { queryKey: getListUpcomingLiveSessionsQueryKey(params), enabled: !!course, refetchInterval: 60_000 } });
  const accent = accentFor(courseId);
  const list = progress.lessons;
  const nextLesson = progress.next ?? list[0];
  const nextPosition = nextLesson ? list.findIndex((l) => l.id === nextLesson.id) + 1 : 0;
  const nextLive = live.data?.[0];
  const arabic = publicCourses.find((p) => p.id === courseId)?.arabic;
  const inbox = useInbox();
  const chat = inbox.items.find((item) => item.kind === "class" && item.course?.id === courseId);
  // The assigned teacher if there is one, else the course's named instructor.
  const teacher = chat?.conversation.participant.fullName || course?.instructorName || "Al-Raajih Institute";
  const open = (lesson: CourseLesson) => router.push({ pathname: "/learn/[courseId]/[lessonId]", params: { courseId, lessonId: String(lesson.id) } });
  // Class messages live in Messages now (one place for every conversation): open the teacher's chat.
  const message = () => {
    tap();
    if (chat) openChat("class", chat.conversation, chat.course);
    else router.navigate("/inbox");
  };

  if (courses.isLoading) return <Screen><Loading label="Opening your course…" /></Screen>;
  if (!course) {
    return (
      <Screen>
        <Gap size={space.xxl} />
        <EmptyState icon="lock" title="Course access is not available" copy="This course is not assigned to your learner account. Contact the institute if you believe this is a mistake." action={<Button label="Go back" kind="soft" compact onPress={() => router.back()} />} />
      </Screen>
    );
  }

  const fade = c.scheme === "light" ? ["rgba(0,0,0,0.35)", "rgba(0,0,0,0.05)", "rgba(20,22,24,0.55)", "rgba(20,22,24,0.92)"] as const : ["rgba(7,9,13,0.45)", "rgba(7,9,13,0.1)", "rgba(7,10,18,0.7)", "rgba(7,10,18,0.97)"] as const;
  const liveNow = nextLive ? countdown(nextLive.startsAt, nextLive.durationMinutes) : "";

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Ambient />
      <StatusBar style="light" />
      <ScrollView
        stickyHeaderIndices={[2]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + space.xxxl }}
        refreshControl={<RefreshControl tintColor={c.accent} refreshing={progress.query.isRefetching} onRefresh={() => { void progress.query.refetch(); void live.refetch(); }} />}
      >
        {/* 0 — hero: photo, Arabic title inked large, English title, teacher */}
        <View style={{ height: 440 + insets.top, backgroundColor: palette.ink }}>
          <Image source={images.covers[courseId]} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
          <LinearGradient colors={fade} locations={[0, 0.3, 0.7, 1]} style={StyleSheet.absoluteFill} />
          <View style={{ position: "absolute", top: insets.top + space.sm, left: space.lg, right: space.lg, flexDirection: "row", justifyContent: "space-between" }}>
            <IconButton name="chevron-left" label="Back" solid onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
            <IconButton name="message-circle" label="Message your teacher" solid onPress={message} />
          </View>
          <View style={{ position: "absolute", left: space.xl, right: space.xl, bottom: 64, gap: 10 }}>
            <Txt variant="caption" color={palette.mist} style={{ fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 1.6 }}>YOUR COURSE · {list.length} LESSONS</Txt>
            {arabic ? <Txt color={palette.ivory} style={{ fontFamily: fonts.arabic, fontSize: 40, lineHeight: 64, writingDirection: "rtl", textAlign: "left" }}>{arabic}</Txt> : null}
            <Txt variant="hero" color={palette.ivory} style={{ fontSize: 40, lineHeight: 44 }}>{course.title}</Txt>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 }}>
              <Avatar name={teacher} size={28} />
              <Txt variant="small" color={palette.mist}>With {teacher}</Txt>
            </View>
          </View>
        </View>

        {/* 1 — continue card rides over the hero's foot; next live class below it */}
        <View style={{ paddingHorizontal: space.xl, marginTop: -44, gap: space.md, paddingBottom: space.xl }}>
          <Animated.View entering={FadeInDown.duration(420)} style={{ borderRadius: radius.xl, backgroundColor: c.solid, borderWidth: 1, borderColor: c.line, padding: space.xl, gap: space.lg, shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 8 }}>
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: space.lg }}>
              <View style={{ flex: 1, gap: 6 }}>
                <Txt variant="caption" color={accent.deep} style={{ fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 1.4 }}>
                  {progress.finished ? "COURSE COMPLETE" : nextLesson ? `${progress.done ? "CONTINUE" : "BEGIN"} · LESSON ${pad2(nextPosition)}` : "BEGIN HERE"}
                </Txt>
                <Txt variant="title" numberOfLines={2} style={{ fontSize: 21, lineHeight: 27 }}>{nextLesson ? nextLesson.title : "Lessons are on their way"}</Txt>
                {nextLesson ? <Txt variant="small" faint>{kindLabel(nextLesson.type)}{nextLesson.duration ? ` · ${nextLesson.duration}` : ""} · {nextLesson.unit}</Txt> : null}
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Txt variant="display" style={{ fontSize: 36, lineHeight: 40 }}>{progress.percent}<Txt variant="heading" muted>%</Txt></Txt>
                <Txt variant="caption" faint>{progress.done} of {progress.total}</Txt>
              </View>
            </View>
            <ProgressBar value={progress.percent} color={accent.accent} height={4} />
            {nextLesson ? (
              <Button label={progress.finished ? "Review from the start" : progress.done ? "Continue lesson" : "Start first lesson"} icon="play" onPress={() => open(nextLesson)} />
            ) : (
              <Txt variant="small" muted>{teacher} will publish the first unit here.</Txt>
            )}
          </Animated.View>

          {nextLive ? (
            <Animated.View entering={FadeInDown.duration(420).delay(80)}>
              <Tappable accessibilityLabel={`Next live class: ${nextLive.title}`} onPress={() => { tap(); setTab("live"); }} scaleTo={0.99} style={{ flexDirection: "row", alignItems: "center", gap: space.lg, padding: space.lg, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: liveNow === "Live now" ? c.danger : c.line }}>
                <View style={{ width: 48, height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: accent.soft }}>
                  <Txt variant="caption" color={accent.deep} style={{ fontFamily: fonts.monoMedium, fontSize: 9.5, letterSpacing: 1 }}>{new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(new Date(nextLive.startsAt)).toUpperCase()}</Txt>
                  <Txt variant="title" style={{ fontSize: 20, lineHeight: 24 }}>{new Date(nextLive.startsAt).getDate()}</Txt>
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: liveNow === "Live now" ? c.danger : c.success }} />
                    <Txt variant="caption" color={liveNow === "Live now" ? c.danger : c.success} style={{ fontFamily: fonts.bodyBold }}>{liveNow}</Txt>
                  </View>
                  <Txt variant="bodyStrong" numberOfLines={1}>{nextLive.title}</Txt>
                  <Txt variant="caption" faint numberOfLines={1}>{formatSessionTime(nextLive.startsAt, nextLive.timeZone).full}</Txt>
                </View>
                {liveNow === "Live now" ? <JoinButtons compact url={nextLive.meetingUrl} second={nextLive.secondMeetingUrl} /> : <Feather name="chevron-right" size={16} color={c.faint} />}
              </Tappable>
            </Animated.View>
          ) : null}
        </View>

        {/* 2 — sticky tabs */}
        <UnderlineTabs value={tab} onChange={setTab} liveCount={live.data?.length} accent={accent.accent} />

        {/* 3 — content */}
        <View style={{ paddingHorizontal: space.xl, paddingTop: space.xl }}>
          {tab === "lessons" ? (
            progress.query.isLoading ? (
              <View style={{ gap: space.sm }}><Skeleton height={64} /><Skeleton height={64} /><Skeleton height={64} /></View>
            ) : progress.query.error ? (
              <ErrorState message={errorMessage(progress.query.error)} onRetry={() => void progress.query.refetch()} />
            ) : !list.length ? (
              <EmptyState icon="book" title="No lessons yet" copy="Your teacher hasn’t published any lessons yet. Check back for the first unit." />
            ) : (
              <LessonUnits lessons={list} completed={progress.completed} nextId={progress.next?.id} accent={accent.accent} onOpen={open} />
            )
          ) : tab === "live" ? (
            live.isLoading ? (
              <Loading label="Checking the schedule…" />
            ) : live.error ? (
              <ErrorState message={errorMessage(live.error)} onRetry={() => void live.refetch()} />
            ) : !live.data?.length ? (
              <EmptyState icon="radio" title="No live classes scheduled" copy={`New sessions appear here when ${teacher} shares them.`} />
            ) : (
              <View style={{ gap: space.md }}>{live.data.map((s) => <SessionCard key={s.id} session={s} />)}</View>
            )
          ) : tab === "resources" ? (
            <ResourceLibrary courseId={courseId} mode="student" />
          ) : (
            <CommunityFeed courseId={courseId} />
          )}

          {/* Your teacher, one tap from a message */}
          <Gap size={space.xxl} />
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: c.line }}>
            <Avatar name={teacher} size={44} />
            <View style={{ flex: 1 }}>
              <Txt variant="caption" faint style={{ fontFamily: fonts.monoMedium, fontSize: 9.5, letterSpacing: 1.2 }}>YOUR TEACHER</Txt>
              <Txt variant="bodyStrong">{teacher}</Txt>
            </View>
            <Button label="Message" kind="soft" compact icon="message-circle" onPress={message} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
