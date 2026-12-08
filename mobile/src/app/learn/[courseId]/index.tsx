import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import {
  getListLessonsQueryKey,
  getListStudentCoursesQueryKey,
  getListUpcomingLiveSessionsQueryKey,
  useListLessons,
  useListStudentCourses,
  useListUpcomingLiveSessions,
  type CourseId,
  type CourseLesson,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, EmptyState, ErrorState, Gap, IconButton, Loading, Screen, Segmented, Txt, tap } from "@/components/ui";
import { CommunityFeed } from "@/features/community";
import { SessionCard } from "@/features/live";
import { ClassMessages } from "@/features/messages";
import { useProgress } from "@/features/progress";
import { ResourceLibrary } from "@/features/resources";
import { errorMessage } from "@/lib/api";
import { images } from "@/lib/content";
import { pad2 } from "@/lib/format";
import { useAuth } from "@/providers/auth";
import { courseAccents, palette, radius, space } from "@/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Tab = "lessons" | "live" | "resources" | "community" | "messages";

const lessonIcon: Record<CourseLesson["type"], React.ComponentProps<typeof Feather>["name"]> = {
  video: "play-circle",
  reading: "book-open",
  resource: "link",
  practice: "edit-3",
  quiz: "help-circle",
};

function LessonUnits({ lessons, completed, onOpen }: { lessons: CourseLesson[]; completed: number[]; onOpen: (lesson: CourseLesson) => void }) {
  const c = useColors();
  const units = useMemo(() => [...new Set(lessons.map((l) => l.unit))], [lessons]);
  return (
    <View style={{ gap: space.xl }}>
      {units.map((unit, unitIndex) => {
        const items = lessons.filter((l) => l.unit === unit);
        return (
          <View key={unit} style={{ gap: space.sm }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Txt variant="kicker" accent>{pad2(unitIndex + 1)} / {unit}</Txt>
              <Txt variant="kicker" faint>{items.length} {items.length === 1 ? "lesson" : "lessons"}</Txt>
            </View>
            <View style={{ borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, overflow: "hidden" }}>
              {items.map((lesson, index) => {
                const done = completed.includes(lesson.id);
                return (
                  <Pressable
                    key={lesson.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${lesson.title}${done ? ", completed" : ""}`}
                    onPress={() => {
                      tap();
                      onOpen(lesson);
                    }}
                    style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, backgroundColor: pressed ? c.sunken : c.raised, borderTopWidth: index ? StyleSheet.hairlineWidth : 0, borderTopColor: c.line }]}
                  >
                    <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: done ? c.accent : c.sunken }}>
                      {done ? <Feather name="check" size={16} color={c.onAccent} /> : <Feather name={lessonIcon[lesson.type]} size={16} color={c.accent} />}
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Txt variant="bodyStrong" numberOfLines={2}>{lesson.title}</Txt>
                      <Txt variant="kicker" faint>{lesson.type}{lesson.duration ? ` · ${lesson.duration}` : ""}</Txt>
                    </View>
                    <Feather name="chevron-right" size={16} color={c.faint} />
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export default function LearnerCourseScreen() {
  const { courseId } = useLocalSearchParams<{ courseId: CourseId }>();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>("lessons");
  const courses = useListStudentCourses({ query: { queryKey: getListStudentCoursesQueryKey() } });
  const course = courses.data?.find((item) => item.id === courseId);
  const params = { courseId };
  const lessons = useListLessons(params, { query: { queryKey: getListLessonsQueryKey(params), enabled: !!course } });
  const live = useListUpcomingLiveSessions(params, { query: { queryKey: getListUpcomingLiveSessionsQueryKey(params), enabled: !!course, refetchInterval: 60_000 } });
  const { completed } = useProgress(user?.id, courseId);
  const accent = courseAccents[courseId] ?? courseAccents["tuhfatul-atfaal"];
  const list = lessons.data ?? [];
  const doneCount = completed.filter((id) => list.some((l) => l.id === id)).length;
  const progress = list.length ? Math.round((doneCount / list.length) * 100) : 0;
  const nextLesson = list.find((l) => !completed.includes(l.id)) ?? list[0];
  const open = (lesson: CourseLesson) => router.push({ pathname: "/learn/[courseId]/[lessonId]", params: { courseId, lessonId: String(lesson.id) } });

  if (courses.isLoading) return <Screen tone="paper"><Loading label="Opening your course…" /></Screen>;
  if (!course) {
    return (
      <Screen tone="paper">
        <Gap size={space.xxl} />
        <EmptyState icon="lock" title="Course access is not available" copy="This course is not assigned to your learner account. Contact the institute if you believe this is a mistake." action={<Button label="Back to my space" onPress={() => router.back()} />} />
      </Screen>
    );
  }

  return (
    <Screen
      tone="paper"
      edges={[]}
      padded={false}
      refreshing={lessons.isRefetching}
      onRefresh={() => {
        void lessons.refetch();
        void live.refetch();
      }}
    >
      <View style={{ height: 300 + insets.top }}>
        <Image source={images.covers[courseId]} style={StyleSheet.absoluteFill} contentFit="cover" />
        <LinearGradient colors={["rgba(14,15,17,0.5)", "rgba(14,15,17,0.2)", "rgba(14,15,17,0.88)"]} style={StyleSheet.absoluteFill} />
        <View style={{ position: "absolute", top: insets.top + space.sm, left: space.lg }}>
          <IconButton name="chevron-left" label="My courses" onPress={() => router.back()} />
        </View>
        <View style={{ position: "absolute", left: space.xl, right: space.xl, bottom: space.xl, gap: 6 }}>
          <Txt variant="kicker" color={palette.brass}>Course learning space</Txt>
          <Txt variant="display" color={palette.ivory}>{course.title}</Txt>
          <Txt variant="small" color={palette.mist}>With {course.instructorName || "Al-Raajih Institute"}</Txt>
        </View>
      </View>

      <View style={{ paddingHorizontal: space.xl, marginTop: -space.lg }}>
        <View style={{ borderRadius: radius.xl, backgroundColor: palette.forest, padding: space.xl, gap: space.md }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Txt variant="kicker" color={palette.brass}>{nextLesson ? (doneCount ? "Continue" : "Begin here") : "Your course begins here"}</Txt>
              <Txt variant="title" color={palette.paper} numberOfLines={2}>{nextLesson ? nextLesson.title : "Lessons are on their way"}</Txt>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Txt variant="display" color={palette.paper}>{progress}%</Txt>
              <Txt variant="kicker" color="rgba(245,241,232,0.6)">{doneCount}/{list.length} done</Txt>
            </View>
          </View>
          <View style={{ height: 4, borderRadius: 2, backgroundColor: "rgba(245,241,232,0.15)" }}>
            <View style={{ width: `${progress}%`, height: 4, borderRadius: 2, backgroundColor: accent.accent }} />
          </View>
          {nextLesson ? <Button label={doneCount ? "Continue lesson" : "Start first lesson"} iconRight="arrow-right" color={palette.paper} textColor={palette.forest} onPress={() => open(nextLesson)} /> : <Txt variant="small" color="rgba(245,241,232,0.7)">Published lessons will appear as your instructor prepares them.</Txt>}
        </View>
      </View>

      <View style={{ paddingHorizontal: space.xl, paddingTop: space.xl, gap: space.xl }}>
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: "lessons", label: "Lessons" },
            { value: "live", label: "Live classes", badge: live.data?.length || undefined },
            { value: "resources", label: "Resources" },
            { value: "community", label: "Discussions" },
            { value: "messages", label: "Messages" },
          ]}
        />
        {tab === "lessons" ? (
          lessons.isLoading ? <Loading label="Loading lessons…" /> : lessons.error ? <ErrorState message={errorMessage(lessons.error)} onRetry={() => void lessons.refetch()} /> : !list.length ? <EmptyState icon="book" title="No lessons yet" copy="Your teacher has not published any lessons yet. Check back for the first course unit." /> : <LessonUnits lessons={list} completed={completed} onOpen={open} />
        ) : tab === "live" ? (
          live.isLoading ? <Loading label="Checking the course schedule…" /> : live.error ? <ErrorState message={errorMessage(live.error)} onRetry={() => void live.refetch()} /> : !live.data?.length ? <EmptyState icon="radio" title="No live classes scheduled" copy={`New sessions will appear here when ${course.instructorName || "your teacher"} shares them.`} /> : <View style={{ gap: space.md }}>{live.data.map((s) => <SessionCard key={s.id} session={s} />)}</View>
        ) : tab === "resources" ? (
          <ResourceLibrary courseId={courseId} mode="student" />
        ) : tab === "community" ? (
          <CommunityFeed courseId={courseId} />
        ) : (
          <ClassMessages courseId={courseId} />
        )}
      </View>
    </Screen>
  );
}
