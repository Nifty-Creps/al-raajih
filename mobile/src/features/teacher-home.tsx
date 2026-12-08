import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import {
  getListTeacherCoursesQueryKey,
  useCreateTeacherInvitation,
  useListTeacherCourses,
  type Course,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, Card, EmptyState, ErrorState, Field, Gap, Kicker, Loading, Notice, Screen, Sheet, TopBar, Txt, tap } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { images } from "@/lib/content";
import { pad2 } from "@/lib/format";
import { useAuth } from "@/providers/auth";
import { radius, space } from "@/theme";
import { SignOutFooter, SpaceHeader } from "./space-header";

function TeachingCourse({ course, index }: { course: Course; index: number }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        tap();
        router.push({ pathname: "/teacher/[courseId]", params: { courseId: course.id } });
      }}
      style={({ pressed }) => [{ flexDirection: "row", borderRadius: radius.lg, backgroundColor: c.raised, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, overflow: "hidden" }, pressed && { opacity: 0.88 }]}
    >
      <Image source={images.covers[course.id]} style={{ width: 96 }} contentFit="cover" />
      <View style={{ flex: 1, padding: space.lg, gap: 4 }}>
        <Txt variant="kicker" accent>{pad2(index + 1)} · Teaching course</Txt>
        <Txt variant="title">{course.title}</Txt>
        <Txt variant="small" muted numberOfLines={2}>{course.description}</Txt>
      </View>
      <View style={{ justifyContent: "center", paddingRight: space.lg }}>
        <Feather name="chevron-right" size={18} color={c.faint} />
      </View>
    </Pressable>
  );
}

function InviteSheet({ onClose }: { onClose: () => void }) {
  const invite = useCreateTeacherInvitation();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  return (
    <Sheet
      visible
      onClose={onClose}
      kicker="Teaching team"
      title="Invite a teacher"
      footer={
        <Button
          label="Send invitation"
          icon="send"
          loading={invite.isPending}
          onPress={async () => {
            setError("");
            try {
              const r = await invite.mutateAsync({ data: { email: email.trim() } });
              setDone(r.message);
              setEmail("");
            } catch (e) {
              setError(errorMessage(e));
            }
          }}
        />
      }
    >
      <Txt muted>They’ll receive an email to create a teacher account.</Txt>
      <Field label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      {error ? <Notice tone="danger">{error}</Notice> : null}
      {done ? <Notice tone="success">{done}</Notice> : null}
    </Sheet>
  );
}

export function TeacherHome({ standalone = false }: { standalone?: boolean }) {
  const { user } = useAuth();
  const courses = useListTeacherCourses({ query: { queryKey: getListTeacherCoursesQueryKey() } });
  const [inviting, setInviting] = useState(false);
  return (
    <Screen
      tone="paper"
      header={standalone ? <TopBar title="Teacher studio" /> : undefined}
      contentStyle={{ paddingBottom: 140 }}
      refreshing={courses.isRefetching}
      onRefresh={() => void courses.refetch()}
    >
      <SpaceHeader area="Teacher studio" lead="Teach with" em="clarity." copy="Manage lessons, live classes, resources and discussions for the courses assigned to you." />
      <Gap size={space.xl} />
      <Kicker index={pad2(courses.data?.length ?? 0)}>Teaching courses</Kicker>
      <Gap size={space.md} />
      {courses.isLoading ? (
        <Loading label="Loading your courses…" />
      ) : courses.error ? (
        <ErrorState message={errorMessage(courses.error)} onRetry={() => void courses.refetch()} />
      ) : courses.data?.length ? (
        <View style={{ gap: space.md }}>{courses.data.map((course, i) => <TeachingCourse key={course.id} course={course} index={i} />)}</View>
      ) : (
        <EmptyState icon="book" title="No teaching courses assigned" copy="Please contact an institute administrator to have teaching access assigned to your account." />
      )}
      <Gap size={space.xl} />
      <Card onPress={() => router.push("/teacher/private")} raised>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(95,110,52,0.4)" }}>
            <Feather name="user-check" size={18} color="#5F6E34" />
          </View>
          <View style={{ flex: 1 }}>
            <Txt variant="heading">Private lessons</Txt>
            <Txt variant="small" muted>Schedule one-to-one sessions and message private learners.</Txt>
          </View>
          <Feather name="chevron-right" size={18} />
        </View>
      </Card>
      {user?.role !== "student" ? <Button label="Invite a teacher" icon="user-plus" kind="ghost" onPress={() => setInviting(true)} style={{ marginTop: space.lg }} /> : null}
      {standalone ? null : <SignOutFooter />}
      {inviting ? <InviteSheet onClose={() => setInviting(false)} /> : null}
    </Screen>
  );
}
