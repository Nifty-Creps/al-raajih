import { Feather } from "@/components/icon";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import {
  getListClassMessageConversationsQueryKey,
  getListClassMessageConversationsQueryOptions,
  getListClassMessageParticipantsQueryKey,
  getListClassMessageParticipantsQueryOptions,
  createClassMessageConversation,
  createPrivateLessonConversation,
  getListPrivateLessonConversationsQueryKey,
  getListPrivateLessonMessageParticipantsQueryKey,
  getListStudentCoursesQueryKey,
  getListTeacherCoursesQueryKey,
  useCreateClassMessageConversation,
  useCreatePrivateLessonConversation,
  useListClassMessageParticipants,
  useListPrivateLessonConversations,
  useListPrivateLessonMessageParticipants,
  useListStudentCourses,
  useListTeacherCourses,
  type ClassConversation,
  type ClassMessageParticipant,
  type Course,
  type CourseId,
  type PrivateConversation,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Avatar, EmptyState, ListGroup, ListRow, Loading, Notice, Sheet, Txt, tap } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { relativeTime } from "@/lib/format";
import { useAuth } from "@/providers/auth";
import { accentFor, fonts, radius, space } from "@/theme";
import { tr } from "@/lib/i18n";

export type ChatKind = "class" | "private";

export type InboxItem = {
  key: string;
  kind: ChatKind;
  conversation: ClassConversation | PrivateConversation;
  course?: Course;
  sortAt: number;
};

export function openChat(kind: ChatKind, conversation: { id: string; participant: ClassMessageParticipant }, course?: Course) {
  router.push({
    pathname: "/messages/[kind]/[id]",
    params: { kind, id: conversation.id, name: conversation.participant.fullName, role: conversation.participant.role, course: course?.title ?? "", courseId: course?.id ?? "" },
  });
}

/** Every conversation the signed-in learner or teacher has, across all their courses and private lessons, newest first. */
export function useInbox() {
  const { user } = useAuth();
  const role = user?.role;
  const isStudent = role === "student";
  const isTeacher = role === "teacher";
  const studentCourses = useListStudentCourses({ query: { queryKey: getListStudentCoursesQueryKey(), enabled: isStudent } });
  const teacherCourses = useListTeacherCourses({ query: { queryKey: getListTeacherCoursesQueryKey(), enabled: isTeacher } });
  const courses = useMemo(() => (isStudent ? studentCourses.data : isTeacher ? teacherCourses.data : undefined) ?? [], [isStudent, isTeacher, studentCourses.data, teacherCourses.data]);
  const classQueries = useQueries({
    queries: courses.map((course) => ({ ...getListClassMessageConversationsQueryOptions({ courseId: course.id }), refetchInterval: 20_000 })),
  });
  const privateQuery = useListPrivateLessonConversations({
    query: { queryKey: getListPrivateLessonConversationsQueryKey(), enabled: isStudent || isTeacher, retry: false, refetchInterval: 30_000 },
  });

  const items = useMemo(() => {
    const list: InboxItem[] = [];
    classQueries.forEach((q, i) => {
      for (const conversation of q.data ?? []) {
        list.push({ key: `class-${conversation.id}`, kind: "class", conversation, course: courses[i], sortAt: conversation.latestMessage ? Date.parse(conversation.latestMessage.createdAt) : 0 });
      }
    });
    for (const conversation of privateQuery.data ?? []) {
      list.push({ key: `private-${conversation.id}`, kind: "private", conversation, sortAt: conversation.latestMessage ? Date.parse(conversation.latestMessage.createdAt) : 0 });
    }
    return list.sort((a, b) => b.sortAt - a.sortAt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classQueries.map((q) => q.dataUpdatedAt).join(), privateQuery.dataUpdatedAt, courses]);

  useAssignedTeacherChats({
    enabled: isStudent,
    courses,
    classLoaded: !(isStudent ? studentCourses.isLoading : false) && classQueries.every((q) => q.isSuccess),
    privateLoaded: privateQuery.isSuccess || privateQuery.isError,
    items,
  });

  const unread = items.reduce((sum, item) => sum + item.conversation.unreadCount, 0);
  const coursesLoading = isStudent ? studentCourses.isLoading : isTeacher ? teacherCourses.isLoading : false;
  const firstError = (isStudent ? studentCourses.error : teacherCourses.error) ?? classQueries.find((q) => q.error)?.error ?? null;
  return {
    items,
    unread,
    courses,
    hasPrivate: (privateQuery.data?.length ?? 0) > 0,
    isLoading: coursesLoading || classQueries.some((q) => q.isLoading),
    isRefetching: classQueries.some((q) => q.isRefetching) || privateQuery.isRefetching,
    error: firstError,
    refetch: () => {
      void (isStudent ? studentCourses.refetch() : teacherCourses.refetch());
      classQueries.forEach((q) => void q.refetch());
      void privateQuery.refetch();
    },
  };
}

/**
 * A learner never has to pick a teacher: every teacher they're assigned to (per course, and their
 * private teacher) gets a conversation made for them, so Messages always lists them ready to write to.
 * Creating is idempotent on the server, and each pair is only tried once per app session.
 */
function useAssignedTeacherChats({ enabled, courses, classLoaded, privateLoaded, items }: { enabled: boolean; courses: Course[]; classLoaded: boolean; privateLoaded: boolean; items: InboxItem[] }) {
  const queryClient = useQueryClient();
  const tried = useRef(new Set<string>());
  const teachers = useQueries({
    queries: courses.map((course) => ({ ...getListClassMessageParticipantsQueryOptions({ courseId: course.id }), enabled, staleTime: 5 * 60_000 })),
  });
  const privateTeacher = useListPrivateLessonMessageParticipants({
    query: { queryKey: getListPrivateLessonMessageParticipantsQueryKey(), enabled, retry: false, staleTime: 5 * 60_000 },
  });
  const teachersKey = teachers.map((q) => q.dataUpdatedAt).join();

  useEffect(() => {
    if (!enabled || !classLoaded) return;
    const have = new Set(items.map((item) => `${item.kind}:${item.course?.id ?? ""}:${item.conversation.participant.id}`));
    teachers.forEach((q, i) => {
      const course = courses[i];
      if (!course) return;
      for (const teacher of q.data ?? []) {
        const key = `class:${course.id}:${teacher.id}`;
        if (have.has(key) || tried.current.has(key)) continue;
        tried.current.add(key);
        void createClassMessageConversation({ courseId: course.id, participantId: teacher.id })
          .then(() => queryClient.invalidateQueries({ queryKey: getListClassMessageConversationsQueryKey({ courseId: course.id }) }))
          .catch(() => undefined);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, classLoaded, teachersKey, items]);

  useEffect(() => {
    if (!enabled || !privateLoaded) return;
    for (const teacher of privateTeacher.data ?? []) {
      const key = `private::${teacher.id}`;
      if (items.some((item) => item.kind === "private" && item.conversation.participant.id === teacher.id) || tried.current.has(key)) continue;
      tried.current.add(key);
      void createPrivateLessonConversation({})
        .then(() => queryClient.invalidateQueries({ queryKey: getListPrivateLessonConversationsQueryKey() }))
        .catch(() => undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, privateLoaded, privateTeacher.dataUpdatedAt, items]);
}

/**
 * Whether the signed-in learner or teacher has any course. Without one, the courses page and
 * every link to it are left out (private-only learners and teachers don't need it).
 * `undefined` while loading.
 */
export function useHasCourses(): boolean | undefined {
  const { user } = useAuth();
  const isStudent = user?.role === "student";
  const isTeacher = user?.role === "teacher";
  const studentCourses = useListStudentCourses({ query: { queryKey: getListStudentCoursesQueryKey(), enabled: isStudent } });
  const teacherCourses = useListTeacherCourses({ query: { queryKey: getListTeacherCoursesQueryKey(), enabled: isTeacher } });
  if (!isStudent && !isTeacher) return true;
  const q = isStudent ? studentCourses : teacherCourses;
  if (q.isLoading) return undefined;
  if (q.error) return true;
  return (q.data?.length ?? 0) > 0;
}

export function useInboxSummary() {
  const { unread } = useInbox();
  return { unread };
}

function roleLabel(role: string) {
  return role === "teacher" ? "Teacher" : role === "student" ? "Learner" : "Institute";
}

export function ConversationRow({ item, first, showCourse = true }: { item: InboxItem; first?: boolean; showCourse?: boolean }) {
  const c = useColors();
  const { user } = useAuth();
  const { conversation, course, kind } = item;
  const latest = conversation.latestMessage;
  const unread = conversation.unreadCount > 0;
  const accent = course ? accentFor(course.id).accent : c.info;
  const mine = latest?.senderId === user?.id;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Conversation with ${conversation.participant.fullName}${unread ? `, ${conversation.unreadCount} unread` : ""}`}
      onPress={() => {
        tap();
        openChat(kind, conversation, course);
      }}
      style={({ pressed }) => [{ flexDirection: "row", gap: space.md, alignItems: "center", paddingVertical: 12, paddingHorizontal: space.sm, borderRadius: radius.lg }, pressed && { backgroundColor: c.raised }]}
    >
      <View>
        <Avatar name={conversation.participant.fullName} size={54} />
        <View style={{ position: "absolute", right: -2, bottom: -2, width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: c.solid, borderWidth: 2, borderColor: c.solid }}>
          <View style={{ width: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center", backgroundColor: `${accent}33` }}>
            <Feather name={kind === "private" ? "user" : "book-open"} size={10} color={accent} />
          </View>
        </View>
      </View>
      <View style={{ flex: 1, gap: 2, paddingVertical: 2 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
          <Txt variant="bodyStrong" numberOfLines={1} style={{ flex: 1, fontSize: 16, fontFamily: unread ? fonts.bodyBold : fonts.bodyMedium }}>{conversation.participant.fullName}</Txt>
          {latest ? <Txt variant="caption" color={unread ? c.accent : c.faint} style={unread ? { fontFamily: fonts.bodyBold } : undefined}>{relativeTime(latest.createdAt)}</Txt> : null}
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
          <Txt variant="small" color={unread ? c.text : c.muted} numberOfLines={1} style={{ flex: 1, fontFamily: unread ? fonts.bodyMedium : undefined }}>
            {latest ? `${mine ? `${tr("You:")} ` : ""}${latest.body}` : tr(`Say salaam to your ${conversation.participant.role === "teacher" ? "teacher" : conversation.participant.role === "student" ? "learner" : "institute"}`)}
          </Txt>
          {unread ? (
            <View style={{ minWidth: 20, height: 20, borderRadius: 10, backgroundColor: c.accent, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 }}>
              <Txt variant="caption" color={c.onAccent} style={{ fontFamily: fonts.bodyBold, fontSize: 11 }}>{conversation.unreadCount}</Txt>
            </View>
          ) : null}
        </View>
        {showCourse ? (
          <Txt variant="caption" faint numberOfLines={1} style={{ fontSize: 11.5 }}>
            {kind === "private" ? "Private lessons" : course?.title ?? "Course"} · {roleLabel(conversation.participant.role)}
          </Txt>
        ) : null}
      </View>
    </Pressable>
  );
}

export function ConversationList({ items, showCourse }: { items: InboxItem[]; showCourse?: boolean }) {
  return (
    <View>
      {items.map((item) => (
        <ConversationRow key={item.key} item={item} showCourse={showCourse} />
      ))}
    </View>
  );
}

const TITLES = new Set(["ustadh", "ustadha", "ustaz", "shaykh", "sheikh", "shaikh", "dr", "dr.", "qari", "hafiz", "hafidh"]);

/** First name without honorifics, e.g. "Ustadha Khadijah" becomes "Khadijah". */
export function shortName(full: string) {
  const parts = full.split(/\s+/).filter(Boolean);
  return parts.find((p) => !TITLES.has(p.toLowerCase())) ?? parts[0] ?? "";
}

/** Messenger-style rail of the people you talk to most, for one-tap access. */
export function PeopleRail({ items }: { items: InboxItem[] }) {
  const c = useColors();
  const people = useMemo(() => {
    const seen = new Set<string>();
    const out: InboxItem[] = [];
    for (const item of items) {
      const pid = item.conversation.participant.id;
      if (seen.has(pid)) continue;
      seen.add(pid);
      out.push(item);
    }
    return out.slice(0, 12);
  }, [items]);
  if (people.length < 2) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.xl }} contentContainerStyle={{ paddingHorizontal: space.xl, gap: space.lg }}>
      {people.map((item) => {
        const accent = item.course ? accentFor(item.course.id).accent : c.info;
        const unread = item.conversation.unreadCount > 0;
        return (
          <Pressable key={item.key} accessibilityRole="button" accessibilityLabel={`Message ${item.conversation.participant.fullName}`} onPress={() => { tap(); openChat(item.kind, item.conversation, item.course); }} style={{ alignItems: "center", gap: 6, width: 64 }}>
            <View style={{ padding: 2.5, borderRadius: 34, borderWidth: 2, borderColor: unread ? c.accent : `${accent}66` }}>
              <Avatar name={item.conversation.participant.fullName} size={54} />
            </View>
            {unread ? <View style={{ position: "absolute", top: 2, right: 4, width: 14, height: 14, borderRadius: 7, backgroundColor: c.accent, borderWidth: 2, borderColor: c.solid }} /> : null}
            <Txt variant="caption" numberOfLines={1} color={unread ? c.text : c.muted} style={{ fontSize: 11.5 }}>{shortName(item.conversation.participant.fullName)}</Txt>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/* ------------------------------------------------------------------ Compose */

function ParticipantRows({ participants, onPick, busy }: { participants: ClassMessageParticipant[]; onPick: (p: ClassMessageParticipant) => void; busy: boolean }) {
  if (!participants.length) return <EmptyState icon="users" title="No one to message yet" copy="People appear here once they’re assigned to this course." />;
  return (
    <ListGroup style={{ opacity: busy ? 0.6 : 1 }}>
      {participants.map((p, i) => (
        <ListRow key={p.id} first={i === 0} leading={<Avatar name={p.fullName} size={40} />} title={p.fullName} subtitle={roleLabel(p.role)} trailing={<Feather name="send" size={16} color="#ADBFCA" />} chevron={false} onPress={() => !busy && onPick(p)} />
      ))}
    </ListGroup>
  );
}

function CourseParticipants({ course, onDone }: { course: Course; onDone: () => void }) {
  const params = { courseId: course.id };
  const participants = useListClassMessageParticipants(params, { query: { queryKey: getListClassMessageParticipantsQueryKey(params) } });
  const create = useCreateClassMessageConversation();
  const [error, setError] = useState("");
  if (participants.isLoading) return <Loading label="Finding people in this course…" />;
  return (
    <View style={{ gap: space.md }}>
      {error ? <Notice tone="danger">{error}</Notice> : null}
      <ParticipantRows
        participants={participants.data ?? []}
        busy={create.isPending}
        onPick={async (p) => {
          setError("");
          try {
            const conversation = await create.mutateAsync({ data: { courseId: course.id, participantId: p.id } });
            onDone();
            openChat("class", conversation, course);
          } catch (e) {
            setError(errorMessage(e));
          }
        }}
      />
    </View>
  );
}

function PrivateParticipants({ teacher, onDone }: { teacher: boolean; onDone: () => void }) {
  const participants = useListPrivateLessonMessageParticipants({ query: { queryKey: getListPrivateLessonMessageParticipantsQueryKey(), enabled: teacher } });
  const create = useCreatePrivateLessonConversation();
  const [error, setError] = useState("");
  const start = async (participantId?: string) => {
    setError("");
    try {
      const conversation = await create.mutateAsync({ data: participantId ? { participantId } : {} });
      onDone();
      openChat("private", conversation);
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  if (!teacher) {
    return (
      <View style={{ gap: space.md }}>
        {error ? <Notice tone="danger">{error}</Notice> : null}
        <ListGroup>
          <ListRow first icon="user-check" iconColor="#8FB7EA" title="Your private teacher" subtitle="Message about your one-to-one lessons" onPress={() => void start()} />
        </ListGroup>
      </View>
    );
  }
  if (participants.isLoading) return <Loading />;
  return (
    <View style={{ gap: space.md }}>
      {error ? <Notice tone="danger">{error}</Notice> : null}
      <ParticipantRows participants={participants.data ?? []} busy={create.isPending} onPick={(p) => void start(p.id)} />
    </View>
  );
}

/** "New message" sheet: pick a course (or private lessons), then a person. */
export function ComposeSheet({ courses, includePrivate, initialCourseId, onClose }: { courses: Course[]; includePrivate: boolean; initialCourseId?: CourseId; onClose: () => void }) {
  const c = useColors();
  const { user } = useAuth();
  const [target, setTarget] = useState<string | null>(initialCourseId ?? (courses.length === 1 && !includePrivate ? courses[0].id : !courses.length && includePrivate ? "private" : null));
  const course = courses.find((item) => item.id === target);
  return (
    <Sheet visible onClose={onClose} kicker="New message" title={target ? "Who would you like to message?" : "Which class is this about?"}>
      {!target ? (
        <View style={{ gap: space.sm }}>
          {courses.map((item) => {
            const accent = accentFor(item.id);
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                onPress={() => { tap(); setTarget(item.id); }}
                style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: pressed ? c.raised : c.surface, borderWidth: 1, borderColor: c.line }]}
              >
                <View style={{ width: 10, height: 40, borderRadius: 5, backgroundColor: accent.accent }} />
                <View style={{ flex: 1 }}>
                  <Txt variant="heading">{item.title}</Txt>
                  <Txt variant="small" muted>{item.instructorName || "Al-Raajih Institute"}</Txt>
                </View>
                <Feather name="chevron-right" size={18} color={c.faint} />
              </Pressable>
            );
          })}
          {includePrivate ? (
            <Pressable accessibilityRole="button" onPress={() => { tap(); setTarget("private"); }} style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: pressed ? c.raised : c.surface, borderWidth: 1, borderColor: c.line }]}>
              <View style={{ width: 10, height: 40, borderRadius: 5, backgroundColor: c.info }} />
              <View style={{ flex: 1 }}>
                <Txt variant="heading">Private lessons</Txt>
                <Txt variant="small" muted>One-to-one sessions</Txt>
              </View>
              <Feather name="chevron-right" size={18} color={c.faint} />
            </Pressable>
          ) : null}
          {!courses.length && !includePrivate ? <EmptyState icon="inbox" title="No classes yet" copy="Messaging opens once you’re assigned to a course." /> : null}
        </View>
      ) : (
        <View style={{ gap: space.md }}>
          {courses.length > 1 || includePrivate ? (
            <Pressable accessibilityRole="button" onPress={() => setTarget(null)} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Feather name="chevron-left" size={16} color={c.accent} />
              <Txt variant="caption" accent>{course ? course.title : "Private lessons"}</Txt>
            </Pressable>
          ) : null}
          {course ? <CourseParticipants course={course} onDone={onClose} /> : <PrivateParticipants teacher={user?.role === "teacher"} onDone={onClose} />}
        </View>
      )}
    </Sheet>
  );
}
