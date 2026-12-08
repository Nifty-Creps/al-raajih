import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import {
  getGetPrivateLessonHomeQueryKey,
  getListStudentCoursesQueryKey,
  useGetPrivateLessonHome,
  useListStudentCourses,
  type Course,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, EmptyState, ErrorState, Gap, Kicker, Loading, Screen, Txt, tap } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { images } from "@/lib/content";
import { pad2 } from "@/lib/format";
import { useAuth } from "@/providers/auth";
import { courseAccents, radius, space } from "@/theme";
import { SessionCard } from "./live";
import { PrivateMessages } from "./messages";
import { useProgress } from "./progress";
import { SignOutFooter, SpaceHeader } from "./space-header";

function LearnerCourseCard({ course, index }: { course: Course; index: number }) {
  const c = useColors();
  const { user } = useAuth();
  const { completed } = useProgress(user?.id, course.id);
  const accent = courseAccents[course.id];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${course.title}`}
      onPress={() => {
        tap();
        router.push({ pathname: "/learn/[courseId]", params: { courseId: course.id } });
      }}
      style={({ pressed }) => [{ borderRadius: radius.xl, backgroundColor: c.raised, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, overflow: "hidden" }, pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] }]}
    >
      <Image source={images.covers[course.id]} style={{ height: 150 }} contentFit="cover" />
      <View style={{ padding: space.xl, gap: space.sm }}>
        <View style={{ flexDirection: "row", gap: space.md }}>
          <Txt variant="kicker" accent>{pad2(index + 1)}</Txt>
          <Txt variant="kicker" faint>Assigned course</Txt>
        </View>
        <Txt variant="title">{course.title}</Txt>
        <Txt variant="small" muted numberOfLines={2}>{course.description}</Txt>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: space.sm }}>
          <View>
            <Txt variant="kicker" faint>Instructor</Txt>
            <Txt variant="bodyStrong">{course.instructorName || "Al-Raajih Institute"}</Txt>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Txt variant="kicker" color={accent?.deep ?? c.accent}>{completed.length ? `${completed.length} done` : "Open"}</Txt>
            <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: c.text, alignItems: "center", justifyContent: "center" }}>
              <Feather name="arrow-up-right" size={17} color={c.bg} />
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export function StudentHome() {
  const courses = useListStudentCourses({ query: { queryKey: getListStudentCoursesQueryKey() } });
  const list = courses.data ?? [];
  const privateHome = useGetPrivateLessonHome({
    query: { queryKey: getGetPrivateLessonHomeQueryKey(), enabled: !courses.isLoading && !courses.error && list.length === 0, retry: false },
  });
  const isPrivate = !!privateHome.data?.isPrivateOnly && list.length === 0;

  return (
    <Screen
      tone="paper"
      contentStyle={{ paddingBottom: 140 }}
      refreshing={courses.isRefetching}
      onRefresh={() => {
        void courses.refetch();
        void privateHome.refetch();
      }}
    >
      {isPrivate ? (
        <SpaceHeader area="Private study" lead="Your private" em="lessons." copy={privateHome.data?.teacher ? `With ${privateHome.data.teacher.fullName}.` : "Your one-to-one sessions with your teacher."} />
      ) : (
        <SpaceHeader area="Learning space" lead={"Your learning\n"} em="space." copy="Continue with a course assigned to you by the institute. Your lessons and course community are gathered here." />
      )}
      <Gap size={space.xl} />
      {courses.isLoading ? (
        <Loading label="Opening your study space…" />
      ) : courses.error ? (
        <ErrorState message={errorMessage(courses.error)} onRetry={() => void courses.refetch()} />
      ) : list.length ? (
        <View style={{ gap: space.lg }}>
          <Kicker index={pad2(list.length)}>{list.length === 1 ? "Course assigned" : "Courses assigned"}</Kicker>
          {list.map((course, index) => <LearnerCourseCard key={course.id} course={course} index={index} />)}
        </View>
      ) : privateHome.isLoading ? (
        <Loading label="Checking the access assigned to your account…" />
      ) : isPrivate && privateHome.data ? (
        <View style={{ gap: space.lg }}>
          <Kicker index="01">Upcoming sessions</Kicker>
          {privateHome.data.sessions.length ? privateHome.data.sessions.map((s) => <SessionCard key={s.id} session={s} />) : <EmptyState icon="calendar" title="No sessions scheduled" copy="Your teacher will add your next private lesson here." />}
          <Gap size={space.md} />
          <Kicker index="02">Messages</Kicker>
          <PrivateMessages canChoose={false} />
        </View>
      ) : (
        <EmptyState
          icon="book"
          title="Your study space is ready."
          copy="No courses have been assigned to this account yet. Course access is assigned by institute staff after payment has been verified."
          action={<Button label="Explore institute courses" kind="secondary" compact onPress={() => router.navigate("/courses")} />}
        />
      )}
      <SignOutFooter />
    </Screen>
  );
}
