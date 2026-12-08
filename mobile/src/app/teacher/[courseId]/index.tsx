import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, View } from "react-native";
import {
  getListTeacherCoursesQueryKey,
  getListTeacherLessonsQueryKey,
  getListTeacherLiveSessionsQueryKey,
  useCreateLiveSession,
  useDeleteLiveSession,
  useListTeacherCourses,
  useListTeacherLessons,
  useListTeacherLiveSessions,
  useUpdateLesson,
  useUpdateLiveSession,
  type CourseId,
  type LiveSession,
  type TeacherLesson,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, Chip, EmptyState, ErrorState, Field, Gap, Loading, Notice, Screen, Segmented, Sheet, TopBar, Txt, tap } from "@/components/ui";
import { CommunityFeed } from "@/features/community";
import { SessionCard } from "@/features/live";
import { emptySessionDraft, SessionForm, validateSession, type SessionDraft } from "@/features/live-editor";
import { ClassMessages } from "@/features/messages";
import { ResourceLibrary } from "@/features/resources";
import { errorMessage } from "@/lib/api";
import { pad2 } from "@/lib/format";
import { courseAccents, palette, radius, space } from "@/theme";

type Tab = "lessons" | "live" | "resources" | "community" | "messages";

function LessonsPanel({ courseId }: { courseId: CourseId }) {
  const c = useColors();
  const queryClient = useQueryClient();
  const params = { courseId };
  const key = getListTeacherLessonsQueryKey(params);
  const query = useListTeacherLessons(params, { query: { queryKey: key } });
  const update = useUpdateLesson();
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const lessons = query.data ?? [];
  const filtered = lessons.filter((l) => `${l.title} ${l.unit}`.toLowerCase().includes(search.toLowerCase()));
  const units = useMemo(() => [...new Set(filtered.map((l) => l.unit))], [filtered]);
  const published = lessons.filter((l) => l.status === "Published").length;

  const toggle = async (lesson: TeacherLesson) => {
    setError("");
    const { id: _id, updated: _updated, ...data } = lesson;
    try {
      await update.mutateAsync({ id: lesson.id, data: { ...data, status: lesson.status === "Published" ? "Draft" : "Published" } });
      await queryClient.invalidateQueries({ queryKey: key });
    } catch (e) {
      setError(errorMessage(e, "Could not update lesson status."));
    }
  };

  const edit = (lesson?: TeacherLesson) =>
    router.push({ pathname: "/teacher/[courseId]/lesson", params: lesson ? { courseId, id: String(lesson.id) } : { courseId } });

  return (
    <View style={{ gap: space.lg }}>
      <View style={{ flexDirection: "row", gap: space.md }}>
        {[
          ["Lessons", lessons.length],
          ["Live", published],
          ["Drafts", lessons.length - published],
        ].map(([label, value]) => (
          <View key={label} style={{ flex: 1, padding: space.lg, borderRadius: radius.lg, backgroundColor: c.raised, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line }}>
            <Txt variant="title">{value}</Txt>
            <Txt variant="kicker" faint>{label}</Txt>
          </View>
        ))}
      </View>
      <Button label="Add a lesson" icon="plus" onPress={() => edit()} />
      {lessons.length > 4 ? <Field label="Search" value={search} onChangeText={setSearch} placeholder="Search lessons and units" /> : null}
      {error ? <Notice tone="danger">{error}</Notice> : null}
      {query.isLoading ? (
        <Loading label="Loading your lesson library…" />
      ) : query.error ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />
      ) : !filtered.length ? (
        <EmptyState icon="layers" title={search ? "No lessons match" : "Build your first unit"} copy={search ? "Try a different search." : "Add a lesson and name its unit. Organise the course the way you teach it."} />
      ) : (
        units.map((unit, unitIndex) => (
          <View key={unit} style={{ gap: space.sm }}>
            <Txt variant="kicker" accent>{pad2(unitIndex + 1)} / {unit}</Txt>
            <View style={{ borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, overflow: "hidden" }}>
              {filtered.filter((l) => l.unit === unit).map((lesson, index) => (
                <Pressable
                  key={lesson.id}
                  onPress={() => { tap(); edit(lesson); }}
                  style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, backgroundColor: pressed ? c.sunken : c.raised, borderTopWidth: index ? StyleSheet.hairlineWidth : 0, borderTopColor: c.line }]}
                >
                  <View style={{ flex: 1, gap: 4 }}>
                    <Txt variant="bodyStrong" numberOfLines={2}>{lesson.title}</Txt>
                    <View style={{ flexDirection: "row", gap: 6 }}>
                      <Chip label={lesson.type} />
                      <Chip label={lesson.status} tone={lesson.status === "Published" ? "success" : "neutral"} />
                    </View>
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel={lesson.status === "Published" ? "Unpublish" : "Publish"} hitSlop={8} onPress={() => void toggle(lesson)} style={{ padding: 8 }}>
                    <Feather name={lesson.status === "Published" ? "eye" : "eye-off"} size={18} color={lesson.status === "Published" ? c.success : c.faint} />
                  </Pressable>
                  <Feather name="chevron-right" size={16} color={c.faint} />
                </Pressable>
              ))}
            </View>
          </View>
        ))
      )}
    </View>
  );
}

function toDraft(session: LiveSession): SessionDraft {
  return {
    title: session.title,
    details: session.details,
    meetingUrl: session.meetingUrl,
    startsAt: new Date(session.startsAt),
    durationMinutes: String(session.durationMinutes),
    accessDetails: session.accessDetails,
    timeZone: session.timeZone,
  };
}

function LivePanel({ courseId }: { courseId: CourseId }) {
  const queryClient = useQueryClient();
  const params = { courseId };
  const key = getListTeacherLiveSessionsQueryKey(params);
  const query = useListTeacherLiveSessions(params, { query: { queryKey: key } });
  const create = useCreateLiveSession();
  const update = useUpdateLiveSession();
  const remove = useDeleteLiveSession();
  const [editing, setEditing] = useState<LiveSession | "new" | null>(null);
  const [draft, setDraft] = useState<SessionDraft>(emptySessionDraft());
  const [error, setError] = useState("");

  const open = (session: LiveSession | "new") => {
    setError("");
    setDraft(session === "new" ? emptySessionDraft() : toDraft(session));
    setEditing(session);
  };

  const save = async () => {
    const problem = validateSession(draft);
    if (problem) return setError(problem);
    const data = {
      courseId,
      title: draft.title.trim(),
      details: draft.details.trim(),
      meetingUrl: draft.meetingUrl.trim(),
      startsAt: draft.startsAt.toISOString(),
      timeZone: draft.timeZone,
      durationMinutes: Number(draft.durationMinutes),
      accessDetails: draft.accessDetails.trim(),
    };
    try {
      if (editing === "new") await create.mutateAsync({ data });
      else if (editing) await update.mutateAsync({ id: editing.id, data });
      await queryClient.invalidateQueries({ queryKey: key });
      setEditing(null);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const destroy = () => {
    if (!editing || editing === "new") return;
    const run = async () => {
      try {
        await remove.mutateAsync({ id: editing.id });
        await queryClient.invalidateQueries({ queryKey: key });
        setEditing(null);
      } catch (e) {
        setError(errorMessage(e));
      }
    };
    if (Platform.OS === "web") return void run();
    Alert.alert("Delete this live class?", "Learners will no longer see it.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => void run() },
    ]);
  };

  return (
    <View style={{ gap: space.lg }}>
      <Button label="Schedule a live class" icon="plus" onPress={() => open("new")} />
      {query.isLoading ? (
        <Loading label="Loading the schedule…" />
      ) : query.error ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />
      ) : !query.data?.length ? (
        <EmptyState icon="radio" title="No live classes yet" copy="Schedule a Google Meet or Zoom class and learners will see it in their course." />
      ) : (
        query.data.map((session) => (
          <SessionCard key={session.id} session={session} perspective="teacher" actions={<Button compact kind="ghost" icon="edit-2" label="Edit" onPress={() => open(session)} />} />
        ))
      )}
      {editing ? (
        <Sheet
          visible
          onClose={() => setEditing(null)}
          kicker="Live teaching"
          title={editing === "new" ? "Schedule a class" : "Edit live class"}
          footer={<Button label={editing === "new" ? "Schedule" : "Save changes"} loading={create.isPending || update.isPending} onPress={() => void save()} />}
        >
          <SessionForm draft={draft} onChange={setDraft} error={error} onDelete={editing === "new" ? undefined : destroy} deleting={remove.isPending} />
        </Sheet>
      ) : null}
    </View>
  );
}

export default function TeacherCourseScreen() {
  const { courseId } = useLocalSearchParams<{ courseId: CourseId }>();
  const courses = useListTeacherCourses({ query: { queryKey: getListTeacherCoursesQueryKey() } });
  const course = courses.data?.find((item) => item.id === courseId);
  const [tab, setTab] = useState<Tab>("lessons");
  const accent = courseAccents[courseId];

  return (
    <Screen tone="paper" header={<TopBar title="Teacher workspace" />}>
      {courses.isLoading ? (
        <Loading />
      ) : !course ? (
        <>
          <Gap size={space.xl} />
          <EmptyState icon="lock" title="Teaching access is unavailable" copy="This course has not been assigned to your teaching account. Contact an institute administrator." />
        </>
      ) : (
        <>
          <View style={{ paddingTop: space.xl, gap: space.sm }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: accent?.accent ?? palette.olive }} />
              <Txt variant="kicker" faint>Teacher workspace</Txt>
            </View>
            <Txt variant="display">{course.title}</Txt>
            <Txt muted variant="small">{course.description}</Txt>
          </View>
          <Gap size={space.xl} />
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: "lessons", label: "Lessons" },
              { value: "live", label: "Live classes" },
              { value: "resources", label: "Resources" },
              { value: "community", label: "Discussions" },
              { value: "messages", label: "Messages" },
            ]}
          />
          <Gap size={space.xl} />
          {tab === "lessons" ? <LessonsPanel courseId={courseId} /> : tab === "live" ? <LivePanel courseId={courseId} /> : tab === "resources" ? <ResourceLibrary courseId={courseId} mode="teacher" /> : tab === "community" ? <CommunityFeed courseId={courseId} canPost /> : <ClassMessages courseId={courseId} />}
        </>
      )}
    </Screen>
  );
}
