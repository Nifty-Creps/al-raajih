import { Feather } from "@expo/vector-icons";
import { VerseCard } from "@/features/verse";
import { GlancePanel } from "@/features/glance";
import { useQueries } from "@tanstack/react-query";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  getListTeacherCoursesQueryKey,
  getListTeacherLessonsQueryOptions,
  getListTeacherLiveSessionsQueryOptions,
  useCreateTeacherInvitation,
  useListTeacherCourses,
  type Course,
  type LiveSession,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, EmptyState, ErrorState, Field, Gap, IconTile, ListGroup, ListRow, Notice, Screen, Section, Sheet, Skeleton, Tappable, TopBar, Txt } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { images } from "@/lib/content";
import { countdown, formatSessionTime } from "@/lib/format";
import { useAuth } from "@/providers/auth";
import { accentFor, fonts, palette, radius, space } from "@/theme";
import { ConversationList, useInbox } from "./inbox";
import { HomeGreeting } from "./space-header";

type StudioTab = "lessons" | "live" | "resources" | "community" | "messages";
type Action = { tab: StudioTab; action?: "new" };

export function openStudio(courseId: string, tab?: StudioTab, action?: "new") {
  const params: Record<string, string> = { courseId };
  if (tab) params.tab = tab;
  if (action) params.action = action;
  router.push({ pathname: "/teacher/[courseId]", params: params as { courseId: string } });
}

export function TeachingCourseCard({ course }: { course: Course }) {
  const c = useColors();
  const accent = accentFor(course.id);
  return (
    <Tappable accessibilityLabel={`Open ${course.title} studio`} onPress={() => openStudio(course.id)} scaleTo={0.985} style={{ borderRadius: radius.lg, overflow: "hidden", backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
      <View style={{ height: 120 }}>
        <Image source={images.covers[course.id]} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        <LinearGradient colors={["rgba(14,17,23,0.1)", "rgba(14,17,23,0.96)"]} style={StyleSheet.absoluteFill} />
        <View style={{ position: "absolute", left: space.lg, right: space.lg, bottom: space.md, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
          <View style={{ flex: 1 }}>
            <Txt variant="kicker" color={accent.accent}>Teaching</Txt>
            <Txt variant="title" color={palette.ivory} numberOfLines={1}>{course.title}</Txt>
          </View>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(246,242,233,0.95)", alignItems: "center", justifyContent: "center" }}>
            <Feather name="arrow-up-right" size={17} color={palette.ink} />
          </View>
        </View>
      </View>
      <View style={{ flexDirection: "row", padding: space.md, gap: space.sm }}>
        {([
          ["layers", "Lessons", "lessons"],
          ["radio", "Live", "live"],
          ["folder", "Files", "resources"],
          ["users", "Posts", "community"],
        ] as const).map(([icon, label, tab]) => (
          <Tappable key={tab} accessibilityLabel={`${course.title} ${label}`} onPress={() => openStudio(course.id, tab)} style={{ flex: 1, alignItems: "center", gap: 4, paddingVertical: space.sm, borderRadius: radius.md, backgroundColor: c.raised }}>
            <Feather name={icon} size={16} color={accent.accent} />
            <Txt variant="caption" muted>{label}</Txt>
          </Tappable>
        ))}
      </View>
    </Tappable>
  );
}

function CoursePicker({ courses, action, onClose }: { courses: Course[]; action: Action; onClose: () => void }) {
  return (
    <Sheet visible onClose={onClose} kicker="Choose a class" title="Which course?">
      <ListGroup>
        {courses.map((course, i) => (
          <ListRow
            key={course.id}
            first={i === 0}
            leading={<View style={{ width: 10, height: 36, borderRadius: 5, backgroundColor: accentFor(course.id).accent }} />}
            title={course.title}
            subtitle={course.description}
            onPress={() => {
              onClose();
              openStudio(course.id, action.tab, action.action);
            }}
          />
        ))}
      </ListGroup>
    </Sheet>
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
      <Field label="Email address" icon="mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      {error ? <Notice tone="danger">{error}</Notice> : null}
      {done ? <Notice tone="success">{done}</Notice> : null}
    </Sheet>
  );
}


function useTeacherOverview(courses: Course[]) {
  const live = useQueries({ queries: courses.map((course) => ({ ...getListTeacherLiveSessionsQueryOptions({ courseId: course.id }), refetchInterval: 60_000 })) });
  const lessons = useQueries({ queries: courses.map((course) => getListTeacherLessonsQueryOptions({ courseId: course.id })) });
  const now = Date.now();
  const upcoming: { session: LiveSession; course: Course }[] = [];
  live.forEach((q, i) => {
    for (const session of q.data ?? []) {
      if (Date.parse(session.startsAt) + session.durationMinutes * 60_000 > now) upcoming.push({ session, course: courses[i] });
    }
  });
  upcoming.sort((a, b) => Date.parse(a.session.startsAt) - Date.parse(b.session.startsAt));
  const drafts = lessons.reduce((sum, q) => sum + (q.data ?? []).filter((l) => l.status !== "Published").length, 0);
  const published = lessons.reduce((sum, q) => sum + (q.data ?? []).filter((l) => l.status === "Published").length, 0);
  return { upcoming, drafts, published };
}

export function TeacherHome({ standalone = false }: { standalone?: boolean }) {
  const c = useColors();
  const { user } = useAuth();
  const courses = useListTeacherCourses({ query: { queryKey: getListTeacherCoursesQueryKey() } });
  const list = courses.data ?? [];
  const inbox = useInbox();
  const overview = useTeacherOverview(list);
  const [inviting, setInviting] = useState(false);
  const [picking, setPicking] = useState<Action | null>(null);
  const next = overview.upcoming[0];

  const act = (action: Action) => {
    if (list.length === 1) openStudio(list[0].id, action.tab, action.action);
    else if (list.length > 1) setPicking(action);
  };

  return (
    <Screen
      tabs={!standalone}
      glow
      header={standalone ? <TopBar title="Teacher studio" transparent /> : undefined}
      refreshing={courses.isRefetching}
      onRefresh={() => {
        void courses.refetch();
        inbox.refetch();
      }}
    >
      {standalone ? null : <HomeGreeting subtitle="Teacher studio" />}
      <Gap size={space.xl} />

      <Animated.View entering={FadeInDown.duration(400)}>
        <GlancePanel
          stats={[
            { icon: "message-circle", color: c.accent, value: inbox.unread, label: "Unread", hint: inbox.unread ? "Reply now" : "All caught up", onPress: () => router.navigate("/inbox") },
            { icon: "radio", color: "#F28B7D", value: overview.upcoming.length, label: "Live classes", hint: next ? countdown(next.session.startsAt, next.session.durationMinutes) : "None scheduled", onPress: () => router.push("/timetable") },
            { icon: "edit-3", color: c.info, value: overview.drafts, label: "Drafts", hint: overview.drafts ? "Ready to publish" : "Nothing pending", onPress: list[0] ? () => (list.length === 1 ? openStudio(list[0].id, "lessons") : router.navigate("/courses")) : undefined },
          ]}
          focus={
            inbox.unread
              ? { text: `${inbox.unread} ${inbox.unread === 1 ? "learner is" : "learners are"} waiting for your reply`, icon: "corner-down-right", onPress: () => router.navigate("/inbox") }
              : next
                ? { text: `Next class: ${next.session.title} · ${countdown(next.session.startsAt, next.session.durationMinutes).toLowerCase()}`, icon: "radio", onPress: () => openStudio(next.course.id, "live") }
                : overview.drafts && list[0]
                  ? { text: `${overview.drafts} ${overview.drafts === 1 ? "lesson is" : "lessons are"} ready to finish and publish`, icon: "edit-3", onPress: () => openStudio(list[0].id, "lessons") }
                  : null
          }
        />
      </Animated.View>

      {next ? (
        <Animated.View entering={FadeInDown.duration(400).delay(60)} style={{ marginTop: space.xl }}>
          <Section title="Next class" action="Timetable" onAction={() => router.push("/timetable")}>
            <Tappable accessibilityLabel={`Next class: ${next.session.title}`} onPress={() => openStudio(next.course.id, "live")} scaleTo={0.985} style={{ borderRadius: radius.lg, overflow: "hidden", borderWidth: 1, borderColor: c.line }}>
              <LinearGradient colors={[accentFor(next.course.id).glow, "rgba(14,17,23,0.2)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              <View style={{ padding: space.lg, gap: space.sm, backgroundColor: "rgba(14,17,23,0.55)" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.success }} />
                  <Txt variant="caption" color={c.success} style={{ fontFamily: "FamiljenGrotesk_600SemiBold" }}>{countdown(next.session.startsAt, next.session.durationMinutes)}</Txt>
                </View>
                <Txt variant="title">{next.session.title}</Txt>
                <Txt variant="small" muted>{formatSessionTime(next.session.startsAt, next.session.timeZone).full} · {next.course.title}</Txt>
              </View>
            </Tappable>
          </Section>
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.duration(400).delay(120)} style={{ marginTop: space.xl }}>
        <Section title="Quick actions">
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
            {([
              ["plus", "Add a lesson", { tab: "lessons", action: "new" }, c.accent],
              ["calendar", "Schedule a class", { tab: "live", action: "new" }, "#F28B7D"],
              ["volume-2", "Post an update", { tab: "community", action: "new" }, c.success],
              ["upload", "Share a file", { tab: "resources" }, c.info],
            ] as const).map(([icon, label, action, color]) => (
              <Tappable key={label} accessibilityLabel={label} onPress={() => act(action as Action)} style={{ width: "48.7%", flexDirection: "row", alignItems: "center", gap: space.md, padding: space.md, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
                <IconTile name={icon} color={color} size={38} />
                <Txt variant="bodyStrong" style={{ flex: 1, fontSize: 14.5 }}>{label}</Txt>
              </Tappable>
            ))}
          </View>
        </Section>
      </Animated.View>

      {inbox.items.length ? (
        <Animated.View entering={FadeInDown.duration(400).delay(160)} style={{ marginTop: space.xl }}>
          <Section title="Recent messages" action="Inbox" onAction={() => router.navigate("/inbox")}>
            <ConversationList items={inbox.items.slice(0, 3)} />
          </Section>
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.duration(400).delay(200)} style={{ marginTop: space.xl }}>
        <Section title="Your classes" action={list.length > 2 ? "All" : undefined} onAction={() => router.navigate("/courses")}>
          {courses.isLoading ? (
            <Skeleton height={180} />
          ) : courses.error ? (
            <ErrorState message={errorMessage(courses.error)} onRetry={() => void courses.refetch()} />
          ) : list.length ? (
            <View style={{ gap: space.md }}>{list.map((course) => <TeachingCourseCard key={course.id} course={course} />)}</View>
          ) : (
            <EmptyState icon="book" title="No teaching courses assigned" copy="Please contact an institute administrator to have teaching access assigned to your account." />
          )}
        </Section>
      </Animated.View>

      <Gap size={space.xl} />
      <ListGroup>
        <ListRow first icon="user-check" iconColor={c.info} title="Private lessons" subtitle="One-to-one sessions and private learners" onPress={() => router.push("/teacher/private")} />
        {user?.role !== "student" ? <ListRow icon="user-plus" iconColor={c.success} title="Invite a teacher" subtitle="Add a colleague to the teaching team" onPress={() => setInviting(true)} /> : null}
      </ListGroup>

      <Gap size={space.xl} />
      <VerseCard compact />

      {inviting ? <InviteSheet onClose={() => setInviting(false)} /> : null}
      {picking ? <CoursePicker courses={list} action={picking} onClose={() => setPicking(null)} /> : null}
    </Screen>
  );
}
