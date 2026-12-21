import { Feather } from "@/components/icon";
import { VerseCard } from "@/features/verse";
import { useQueries } from "@tanstack/react-query";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect } from "react";
import { Dimensions, Linking, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  getGetPrivateLessonHomeQueryKey,
  getListStudentCoursesQueryKey,
  getListUpcomingLiveSessionsQueryOptions,
  useGetPrivateLessonHome,
  useListStudentCourses,
  type Course,
  type LiveSession,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, Card, EmptyState, ErrorState, Gap, IconTile, ProgressBar, Screen, Section, Skeleton, Tappable, Txt } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { images } from "@/lib/content";
import { countdown, formatSessionTime, meetingProviderName } from "@/lib/format";
import { accentFor, palette, radius, space } from "@/theme";
import { useCourseProgress } from "./course-progress";
import { JoinButtons } from "./live";
import { PrivateMessages } from "./messages";
import { HomeGreeting } from "./space-header";
import { HifzTodayCard } from "./hifz";
import { useHifz } from "./hifz-store";
import { HomeworkCard, useOpenHomework } from "./homework";
import { planNudges, useNudgeTaps } from "./hifz-nudges";
import { CalendarGlance } from "./timetable";
import { useInboxSummary } from "./inbox";
import { WidgetHint } from "./widget-hint";
import { t, tr } from "@/lib/i18n";

const { width } = Dimensions.get("window");

type LearnTab = "lessons" | "live" | "resources" | "community" | "messages";

export function openCourse(courseId: string, tab?: LearnTab) {
  router.push({ pathname: "/learn/[courseId]", params: tab ? { courseId, tab } : { courseId } });
}

/** The big "pick up where you left off" card. */
function ContinueCard({ course }: { course: Course }) {
  const c = useColors();
  const progress = useCourseProgress(course.id);
  const accent = accentFor(course.id);
  const lesson = progress.next ?? progress.lessons[0];
  const label = progress.finished ? "Course complete" : progress.done ? "Up next" : "Start here";
  return (
    <Tappable
      accessibilityLabel={`Continue ${course.title}`}
      scaleTo={0.985}
      onPress={() => (lesson ? router.push({ pathname: "/learn/[courseId]/[lessonId]", params: { courseId: course.id, lessonId: String(lesson.id) } }) : openCourse(course.id))}
      style={{ borderRadius: radius.xl, overflow: "hidden", height: 300, borderWidth: 1, borderColor: c.line }}
    >
      <Image source={images.covers[course.id]} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
      <LinearGradient colors={["rgba(7,9,13,0.15)", "rgba(7,9,13,0.55)", "rgba(7,9,13,0.97)"]} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
      <View style={{ position: "absolute", top: space.lg, left: space.lg, right: space.lg, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(7,9,13,0.6)", paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill }}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: accent.accent }} />
          <Txt variant="caption" color={palette.ivory}>{course.title}</Txt>
        </View>
        <Txt variant="caption" color={palette.ivory} style={{ fontFamily: "FamiljenGrotesk_600SemiBold" }}>{progress.percent}%</Txt>
      </View>
      <View style={{ position: "absolute", left: space.xl, right: space.xl, bottom: space.xl, gap: space.md }}>
        <View style={{ gap: 4 }}>
          <Txt variant="kicker" color={accent.accent}>{label}</Txt>
          <Txt variant="title" color={palette.ivory} numberOfLines={2} style={{ fontSize: 26, lineHeight: 31 }}>
            {lesson ? lesson.title : "Your first lessons are on their way"}
          </Txt>
          <Txt variant="small" color={palette.mist}>
            {progress.total ? `${t("{n} of {total} lessons", { n: progress.done, total: progress.total })} · ${course.instructorName || tr("Al-Raajih")}` : t("With {name}", { name: course.instructorName || tr("Al-Raajih Institute") })}
          </Txt>
        </View>
        <ProgressBar value={progress.percent} color={accent.accent} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
          <View style={{ flex: 1 }}>
            <Button label={progress.finished ? "Review course" : progress.done ? "Continue lesson" : "Start learning"} iconRight="arrow-right" onPress={() => (lesson ? router.push({ pathname: "/learn/[courseId]/[lessonId]", params: { courseId: course.id, lessonId: String(lesson.id) } }) : openCourse(course.id))} />
          </View>
        </View>
      </View>
    </Tappable>
  );
}

/** Compact course tile for the horizontal "Your courses" rail. */
export function CourseTile({ course, wide }: { course: Course; wide?: boolean }) {
  const c = useColors();
  const progress = useCourseProgress(course.id);
  const accent = accentFor(course.id);
  const w = wide ? undefined : Math.min(width * 0.62, 260);
  return (
    <Tappable accessibilityLabel={`Open ${course.title}`} onPress={() => openCourse(course.id)} scaleTo={0.98} style={{ width: w, borderRadius: radius.lg, overflow: "hidden", backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
      <View style={{ height: wide ? 150 : 110 }}>
        <Image source={images.covers[course.id]} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        <LinearGradient colors={["transparent", "rgba(14,17,23,0.95)"]} style={StyleSheet.absoluteFill} />
        <View style={{ position: "absolute", left: space.lg, bottom: space.md, right: space.lg }}>
          <Txt variant="title" color={palette.ivory} numberOfLines={1}>{course.title}</Txt>
        </View>
      </View>
      <View style={{ padding: space.lg, gap: space.md }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Txt variant="caption" muted numberOfLines={1} style={{ flex: 1 }}>{course.instructorName || "Al-Raajih Institute"}</Txt>
          <Txt variant="caption" color={accent.accent} style={{ fontFamily: "FamiljenGrotesk_600SemiBold" }}>{progress.total ? `${progress.done}/${progress.total}` : "New"}</Txt>
        </View>
        <ProgressBar value={progress.percent} color={accent.accent} height={4} />
        {wide && progress.next ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Feather name="play-circle" size={15} color={accent.accent} />
            <Txt variant="small" numberOfLines={1} style={{ flex: 1 }}>Next: {progress.next.title}</Txt>
          </View>
        ) : null}
      </View>
    </Tappable>
  );
}

function useNextLive(courses: Course[]) {
  const results = useQueries({
    queries: courses.map((course) => ({ ...getListUpcomingLiveSessionsQueryOptions({ courseId: course.id }), refetchInterval: 60_000 })),
  });
  let best: { session: LiveSession; course: Course } | null = null;
  results.forEach((r, i) => {
    for (const session of r.data ?? []) {
      if (!best || Date.parse(session.startsAt) < Date.parse(best.session.startsAt)) best = { session, course: courses[i] };
    }
  });
  return best as { session: LiveSession; course: Course } | null;
}

function NextLiveCard({ session, course }: { session: LiveSession; course: Course }) {
  const c = useColors();
  const time = formatSessionTime(session.startsAt, session.timeZone);
  const when = countdown(session.startsAt, session.durationMinutes);
  const live = when === "Live now";
  return (
    <Card highlight={live ? c.danger : undefined} onPress={() => openCourse(course.id, "live")} accessibilityLabel={`Live class: ${session.title}`}>
      <View style={{ flexDirection: "row", gap: space.lg, alignItems: "center" }}>
        <View style={{ width: 58, height: 64, borderRadius: radius.md, backgroundColor: live ? `${c.danger}1F` : c.accentSoft, alignItems: "center", justifyContent: "center" }}>
          <Txt variant="caption" color={live ? c.danger : c.accent}>{time.weekday}</Txt>
          <Txt variant="title" style={{ fontSize: 24, lineHeight: 28 }}>{time.day}</Txt>
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: live ? c.danger : c.success }} />
            <Txt variant="caption" color={live ? c.danger : c.success} style={{ fontFamily: "FamiljenGrotesk_600SemiBold" }}>{when}</Txt>
          </View>
          <Txt variant="heading" numberOfLines={1}>{session.title}</Txt>
          <Txt variant="small" muted numberOfLines={1}>{time.time} · {course.title}</Txt>
        </View>
      </View>
      {live ? <JoinButtons url={session.meetingUrl} second={session.secondMeetingUrl} style={{ marginTop: space.lg }} /> : null}
    </Card>
  );
}

function QuickActions({ courseId }: { courseId: string }) {
  const c = useColors();
  const actions: { icon: React.ComponentProps<typeof Feather>["name"]; label: string; tab: LearnTab; color: string }[] = [
    { icon: "layers", label: "Lessons", tab: "lessons", color: c.accent },
    { icon: "radio", label: "Live", tab: "live", color: "#F28B7D" },
    { icon: "folder", label: "Resources", tab: "resources", color: c.info },
    { icon: "users", label: "Discuss", tab: "community", color: c.success },
  ];
  return (
    <View style={{ flexDirection: "row", gap: space.md }}>
      {actions.map((a) => (
        <Tappable key={a.tab} accessibilityLabel={a.label} onPress={() => openCourse(courseId, a.tab)} style={{ flex: 1, alignItems: "center", gap: 8, paddingVertical: space.lg, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
          <IconTile name={a.icon} color={a.color} size={40} />
          <Txt variant="caption">{a.label}</Txt>
        </Tappable>
      ))}
    </View>
  );
}

/**
 * The study slot on Home adapts (jef): Qur'an learners see their hifz journey, Arabic learners
 * see homework from their teacher. 1-to-1 learners see homework when a teacher has set some,
 * otherwise the hifz journey. A Qur'an learner without a plan is taken through the short
 * onboarding once; daily hifz reminders are kept planned from here.
 */
function StudySlot({ kind }: { kind: "quran" | "arabic" | "private" }) {
  const homework = useOpenHomework();
  const h = useHifz();
  const showHomework = kind === "arabic" || (kind === "private" && !!homework?.length);
  const quran = !showHomework;
  const offer = quran && h.ready && !h.profile && !h.offered && homework !== undefined;
  useEffect(() => {
    if (!offer) return;
    const t = setTimeout(() => {
      h.markOffered();
      router.push("/hifz-start");
    }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offer]);
  const doneToday = !!(h.today.sabaq && h.today.sabqi && h.today.manzil);
  useEffect(() => {
    if (!h.ready) return;
    void planNudges({ remind: quran ? h.profile?.remind : "off", lesson: h.plan.sabaq, streak: h.streak, doneToday });
  }, [h.ready, quran, h.profile?.remind, h.plan.sabaq, h.streak, doneToday]);
  useNudgeTaps((url) => router.push(url as "/hifz"));
  if (showHomework) return homework?.length ? <HomeworkCard items={homework} /> : null;
  return <HifzTodayCard />;
}

function time(session: LiveSession) {
  const w = formatSessionTime(session.startsAt, session.timeZone).weekday;
  return w.charAt(0) + w.slice(1).toLowerCase();
}

export function StudentHome() {
  const courses = useListStudentCourses({ query: { queryKey: getListStudentCoursesQueryKey() } });
  const list = courses.data ?? [];
  const privateHome = useGetPrivateLessonHome({
    query: { queryKey: getGetPrivateLessonHomeQueryKey(), enabled: !courses.isLoading && !courses.error && list.length === 0, retry: false },
  });
  const isPrivate = !!privateHome.data?.isPrivateOnly && list.length === 0;
  const nextLive = useNextLive(list);
  const primary = list[0];

  return (
    <Screen
      tabs
      glow
      refreshing={courses.isRefetching}
      onRefresh={() => {
        void courses.refetch();
        void privateHome.refetch();
      }}
    >
      <View style={{ paddingHorizontal: 4, paddingTop: space.sm }}>
        <HomeGreeting subtitle={isPrivate ? "Your private lessons" : list.length ? "Ready for today’s study?" : "Welcome to Al-Raajih"} />
        <Gap size={36} />
        {courses.isLoading ? (
          <View style={{ gap: space.md }}>
            <Skeleton height={300} />
            <Skeleton height={96} />
          </View>
        ) : courses.error ? (
          <ErrorState message={errorMessage(courses.error)} onRetry={() => void courses.refetch()} />
        ) : primary ? (
          <View style={{ gap: 40 }}>
            <Animated.View entering={FadeInDown.duration(450).delay(40)}>
              <ContinueCard course={primary} />
            </Animated.View>
            {nextLive ? (
              <Animated.View entering={FadeInDown.duration(450).delay(80)}>
                <Section style={{ gap: space.lg }} title="Next live class" action="Timetable" onAction={() => router.push("/timetable")}>
                  <NextLiveCard session={nextLive.session} course={nextLive.course} />
                </Section>
              </Animated.View>
            ) : null}
            <Animated.View entering={FadeInDown.duration(450).delay(90)}>
              <StudySlot kind={list.some((course) => course.id !== "bayna-yadayk") ? "quran" : "arabic"} />
            </Animated.View>
            <Animated.View entering={FadeInDown.duration(450).delay(140)}>
              <Section style={{ gap: space.lg }} title={list.length > 1 ? `Jump into ${primary.title}` : "Jump back in"}>
                <QuickActions courseId={primary.id} />
              </Section>
            </Animated.View>
            {list.length > 1 ? (
              <Animated.View entering={FadeInDown.duration(450).delay(200)}>
                <Section style={{ gap: space.lg }} title="Your courses" action="See all" onAction={() => router.navigate("/courses")}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.xl }} contentContainerStyle={{ gap: space.md, paddingHorizontal: space.xl }}>
                    {list.map((course) => <CourseTile key={course.id} course={course} />)}
                  </ScrollView>
                </Section>
              </Animated.View>
            ) : null}
            <Animated.View entering={FadeInDown.duration(450).delay(240)}>
              <VerseCard />
            </Animated.View>
            <WidgetHint />
          </View>
        ) : privateHome.isLoading ? (
          <Skeleton height={200} />
        ) : isPrivate && privateHome.data ? (
          <View style={{ gap: 40 }}>
            <StudySlot kind="private" />
            {/* The calendar replaces the separate sessions list, so lessons show once. */}
            <CalendarGlance />
            <VerseCard />
            <Section style={{ gap: space.lg }} title="Messages">
              <PrivateMessages canChoose={false} />
            </Section>
            <WidgetHint />
          </View>
        ) : (
          <EmptyState
            icon="book"
            title="Your study space is ready"
            copy="No courses have been assigned to this account yet. Course access is assigned by institute staff after payment has been verified."
            action={<Button label="Contact the institute" kind="soft" compact onPress={() => router.navigate("/contact")} />}
          />
        )}
      </View>
    </Screen>
  );
}
