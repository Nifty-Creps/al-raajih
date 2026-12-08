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
import { Ambient, Button, EmptyState, GlassBar, Glass, ErrorState, Gap, IconButton, Loading, ProgressBar, Screen, Segmented, Skeleton, Txt, tap } from "@/components/ui";
import { CommunityFeed } from "@/features/community";
import { lessonIcon, useCourseProgress } from "@/features/course-progress";
import { SessionCard } from "@/features/live";
import { ClassMessages } from "@/features/messages";
import { ResourceLibrary } from "@/features/resources";
import { errorMessage } from "@/lib/api";
import { images } from "@/lib/content";
import { accentFor, palette, radius, space } from "@/theme";

type Tab = "lessons" | "live" | "resources" | "community" | "messages";


/** Lessons as a vertical path: completed nodes in the course colour, the next lesson glowing. */
function LessonPath({ lessons, completed, nextId, accent, onOpen }: { lessons: CourseLesson[]; completed: number[]; nextId?: number; accent: string; onOpen: (lesson: CourseLesson) => void }) {
  const c = useColors();
  const units = useMemo(() => [...new Set(lessons.map((l) => l.unit))], [lessons]);
  let position = 0;
  return (
    <View style={{ gap: space.xl }}>
      {units.map((unit, unitIndex) => {
        const items = lessons.filter((l) => l.unit === unit);
        const unitDone = items.filter((l) => completed.includes(l.id)).length;
        return (
          <View key={unit} style={{ gap: space.sm }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
              <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8 }}>
                <Txt variant="kicker" color={accent}>Unit {unitIndex + 1}</Txt>
                <Txt variant="heading">{unit}</Txt>
              </View>
              <Txt variant="caption" faint>{unitDone}/{items.length}</Txt>
            </View>
            {items.map((lesson, index) => {
              position += 1;
              const done = completed.includes(lesson.id);
              const isNext = lesson.id === nextId;
              const last = index === items.length - 1;
              return (
                <Pressable
                  key={lesson.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${lesson.title}${done ? ", completed" : isNext ? ", up next" : ""}`}
                  onPress={() => {
                    tap();
                    onOpen(lesson);
                  }}
                  style={({ pressed }) => [{ flexDirection: "row", gap: space.md, opacity: pressed ? 0.75 : 1 }]}
                >
                  <View style={{ width: 36, alignItems: "center" }}>
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 18,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: done ? accent : isNext ? `${accent}26` : c.raised,
                        borderWidth: isNext ? 1.5 : 1,
                        borderColor: done ? accent : isNext ? accent : c.line,
                      }}
                    >
                      {done ? <Feather name="check" size={17} color={palette.ink} /> : <Feather name={lessonIcon[lesson.type]} size={15} color={isNext ? accent : c.muted} />}
                    </View>
                    {!last ? <View style={{ flex: 1, width: 2, marginVertical: 4, borderRadius: 1, backgroundColor: done ? `${accent}88` : c.line, minHeight: 18 }} /> : null}
                  </View>
                  <View
                    style={{
                      flex: 1,
                      marginBottom: last ? 0 : space.sm,
                      padding: space.md,
                      paddingHorizontal: space.lg,
                      borderRadius: radius.md,
                      backgroundColor: isNext ? `${accent}12` : c.surface,
                      borderWidth: 1,
                      borderColor: isNext ? `${accent}55` : c.line,
                      gap: 3,
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Txt variant="caption" faint>Lesson {position}</Txt>
                      <Txt variant="caption" faint>·</Txt>
                      <Txt variant="caption" faint style={{ textTransform: "capitalize" }}>{lesson.type}{lesson.duration ? ` · ${lesson.duration}` : ""}</Txt>
                      {isNext ? <Txt variant="caption" color={accent} style={{ marginLeft: "auto", fontFamily: "FamiljenGrotesk_600SemiBold" }}>Up next</Txt> : null}
                    </View>
                    <Txt variant="bodyStrong" numberOfLines={2} color={done ? c.muted : c.text}>{lesson.title}</Txt>
                  </View>
                </Pressable>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

export default function LearnerCourseScreen() {
  const { courseId, tab: initialTab } = useLocalSearchParams<{ courseId: CourseId; tab?: Tab }>();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>(initialTab ?? "lessons");
  const courses = useListStudentCourses({ query: { queryKey: getListStudentCoursesQueryKey() } });
  const course = courses.data?.find((item) => item.id === courseId);
  const params = { courseId };
  const progress = useCourseProgress(courseId, !!course);
  const live = useListUpcomingLiveSessions(params, { query: { queryKey: getListUpcomingLiveSessionsQueryKey(params), enabled: !!course, refetchInterval: 60_000 } });
  const accent = accentFor(courseId);
  const list = progress.lessons;
  const nextLesson = progress.next ?? list[0];
  const open = (lesson: CourseLesson) => router.push({ pathname: "/learn/[courseId]/[lessonId]", params: { courseId, lessonId: String(lesson.id) } });

  if (courses.isLoading) return <Screen><Loading label="Opening your course…" /></Screen>;
  if (!course) {
    return (
      <Screen>
        <Gap size={space.xxl} />
        <EmptyState icon="lock" title="Course access is not available" copy="This course is not assigned to your learner account. Contact the institute if you believe this is a mistake." action={<Button label="Go back" kind="soft" compact onPress={() => router.back()} />} />
      </Screen>
    );
  }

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
        {/* 0 — hero */}
        <View style={{ height: 330 + insets.top }}>
          <Image source={images.covers[courseId]} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
          <LinearGradient colors={["rgba(7,9,13,0.45)", "rgba(7,9,13,0.15)", "rgba(7,10,18,0.7)", "rgba(7,10,18,0.96)"]} locations={[0, 0.3, 0.75, 1]} style={StyleSheet.absoluteFill} />
          {c.scheme === "light" ? null : <LinearGradient pointerEvents="none" colors={["rgba(7,10,18,0.96)", "rgba(7,10,18,0)"]} style={{ position: "absolute", left: 0, right: 0, bottom: -140, height: 140 }} />}
          <View style={{ position: "absolute", top: insets.top + space.sm, left: space.lg, right: space.lg, flexDirection: "row", justifyContent: "space-between" }}>
            <IconButton name="chevron-left" label="Back" solid onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
            <IconButton name="message-circle" label="Message your teacher" solid onPress={() => setTab("messages")} />
          </View>
          <View style={{ position: "absolute", left: space.xl, right: space.xl, bottom: space.lg, gap: 6 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: accent.accent }} />
              <Txt variant="kicker" color={accent.accent}>Your course</Txt>
            </View>
            <Txt variant="hero" color={palette.ivory} style={{ fontSize: 38, lineHeight: 42 }}>{course.title}</Txt>
            <Txt variant="small" color={palette.mist}>With {course.instructorName || "Al-Raajih Institute"}</Txt>
          </View>
        </View>

        {/* 1 — progress */}
        <Animated.View entering={FadeInDown.duration(400)} style={{ paddingHorizontal: space.xl, paddingBottom: space.lg }}>
          <Glass rim={accent.deep} style={{ borderRadius: radius.xl, padding: space.xl, gap: space.lg }}>
            <LinearGradient colors={[accent.glow, "transparent"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
            <View style={{ flexDirection: "row", alignItems: "flex-end", gap: space.lg }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Txt variant="kicker" color={accent.accent}>{progress.finished ? "Course complete" : progress.done ? "Continue" : "Begin here"}</Txt>
                <Txt variant="heading" numberOfLines={2} style={{ fontSize: 18, lineHeight: 24 }}>{nextLesson ? nextLesson.title : "Lessons are on their way"}</Txt>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Txt variant="display" style={{ fontSize: 34 }}>{progress.percent}<Txt variant="title" muted>%</Txt></Txt>
                <Txt variant="caption" faint>{progress.done}/{progress.total} done</Txt>
              </View>
            </View>
            <ProgressBar value={progress.percent} color={accent.accent} />
            {nextLesson ? (
              <Button label={progress.finished ? "Review from the start" : progress.done ? "Continue lesson" : "Start first lesson"} iconRight="arrow-right" onPress={() => open(nextLesson)} />
            ) : (
              <Txt variant="small" muted>Published lessons appear here as your teacher prepares them.</Txt>
            )}
          </Glass>
        </Animated.View>

        {/* 2 — sticky tabs */}
        <GlassBar style={{ paddingTop: space.sm, paddingBottom: space.md, paddingHorizontal: space.xl }}>
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: "lessons", label: "Lessons", icon: "layers" },
              { value: "live", label: "Live", icon: "radio", badge: live.data?.length || undefined },
              { value: "resources", label: "Files", icon: "folder" },
              { value: "community", label: "Discussions", icon: "users" },
              { value: "messages", label: "Messages", icon: "message-circle" },
            ]}
          />
        </GlassBar>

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
              <LessonPath lessons={list} completed={progress.completed} nextId={progress.next?.id} accent={accent.accent} onOpen={open} />
            )
          ) : tab === "live" ? (
            live.isLoading ? (
              <Loading label="Checking the schedule…" />
            ) : live.error ? (
              <ErrorState message={errorMessage(live.error)} onRetry={() => void live.refetch()} />
            ) : !live.data?.length ? (
              <EmptyState icon="radio" title="No live classes scheduled" copy={`New sessions appear here when ${course.instructorName || "your teacher"} shares them.`} />
            ) : (
              <View style={{ gap: space.md }}>{live.data.map((s) => <SessionCard key={s.id} session={s} />)}</View>
            )
          ) : tab === "resources" ? (
            <ResourceLibrary courseId={courseId} mode="student" />
          ) : tab === "community" ? (
            <CommunityFeed courseId={courseId} />
          ) : (
            <ClassMessages courseId={courseId} course={course} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}
