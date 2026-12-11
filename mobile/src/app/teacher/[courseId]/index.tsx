import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
import { Ambient, Button, Chip, EmptyState, ErrorState, Field, Gap, GlassBar, IconButton, Loading, Notice, Screen, Segmented, Sheet, StatTile, TopBar, Txt, tap } from "@/components/ui";
import { images } from "@/lib/content";
import { CommunityFeed } from "@/features/community";
import { SessionCard } from "@/features/live";
import { emptySessionDraft, SessionForm, validateSession, weeklyStarts, type SessionDraft } from "@/features/live-editor";
import type { Booked } from "@/components/lesson-time";
import { ClassMessages } from "@/features/messages";
import { ResourceLibrary } from "@/features/resources";
import { errorMessage } from "@/lib/api";
import { accentFor, palette, radius, space } from "@/theme";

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
      <View style={{ flexDirection: "row", gap: space.sm }}>
        <StatTile icon="layers" value={lessons.length} label="Lessons" />
        <StatTile icon="eye" value={published} label="Published" color={c.success} />
        <StatTile icon="edit-3" value={lessons.length - published} label="Drafts" color={c.info} />
      </View>
      <Button label="Add a lesson" icon="plus" onPress={() => edit()} />
      {lessons.length > 4 ? <Field label="" icon="search" value={search} onChangeText={setSearch} placeholder="Search lessons and units" /> : null}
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
            <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8 }}>
              <Txt variant="kicker" accent>Unit {unitIndex + 1}</Txt>
              <Txt variant="heading">{unit}</Txt>
            </View>
            <View style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: c.line, overflow: "hidden", backgroundColor: c.surface }}>
              {filtered.filter((l) => l.unit === unit).map((lesson, index) => (
                <Pressable
                  key={lesson.id}
                  onPress={() => { tap(); edit(lesson); }}
                  style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, backgroundColor: pressed ? c.raised : c.surface, borderTopWidth: index ? StyleSheet.hairlineWidth : 0, borderTopColor: c.line }]}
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
    secondMeetingUrl: session.secondMeetingUrl ?? "",
    startsAt: new Date(session.startsAt),
    durationMinutes: String(session.durationMinutes),
    accessDetails: session.accessDetails,
    timeZone: session.timeZone,
    repeatWeeks: 1,
  };
}

function LivePanel({ courseId, autoNew }: { courseId: CourseId; autoNew?: boolean }) {
  const queryClient = useQueryClient();
  const params = { courseId };
  const key = getListTeacherLiveSessionsQueryKey(params);
  const query = useListTeacherLiveSessions(params, { query: { queryKey: key } });
  const create = useCreateLiveSession();
  const update = useUpdateLiveSession();
  const remove = useDeleteLiveSession();
  const [editing, setEditing] = useState<LiveSession | "new" | null>(autoNew ? "new" : null);
  const [draft, setDraft] = useState<SessionDraft>(emptySessionDraft());
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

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
      secondMeetingUrl: draft.secondMeetingUrl.trim(),
      startsAt: draft.startsAt.toISOString(),
      timeZone: draft.timeZone,
      durationMinutes: Number(draft.durationMinutes),
      accessDetails: draft.accessDetails.trim(),
    };
    setSaving(true);
    let made = 0;
    try {
      if (editing === "new") {
        // One timing for the whole class; repeat it weekly if asked.
        for (const start of weeklyStarts(draft)) {
          await create.mutateAsync({ data: { ...data, startsAt: start.toISOString() } });
          made++;
        }
      } else if (editing) await update.mutateAsync({ id: editing.id, data });
      setEditing(null);
    } catch (e) {
      setError(made ? `${made} class${made === 1 ? "" : "es"} saved, then: ${errorMessage(e)}` : errorMessage(e));
    } finally {
      setSaving(false);
      await queryClient.invalidateQueries({ queryKey: key });
    }
  };
  const booked: Booked[] = (query.data ?? [])
    .filter((s) => !(editing && editing !== "new" && s.id === editing.id))
    .map((s) => ({ start: new Date(s.startsAt), minutes: s.durationMinutes, label: s.title }));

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
          footer={<Button label={editing === "new" ? (draft.repeatWeeks > 1 ? `Schedule ${draft.repeatWeeks} classes` : "Schedule") : "Save changes"} loading={saving} onPress={() => void save()} />}
        >
          <SessionForm draft={draft} onChange={setDraft} booked={booked} allowRepeat={editing === "new"} maxMinutes={480} error={error} onDelete={editing === "new" ? undefined : destroy} deleting={remove.isPending} />
        </Sheet>
      ) : null}
    </View>
  );
}

export default function TeacherCourseScreen() {
  const { courseId, tab: initialTab, action } = useLocalSearchParams<{ courseId: CourseId; tab?: Tab; action?: "new" }>();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const courses = useListTeacherCourses({ query: { queryKey: getListTeacherCoursesQueryKey() } });
  const course = courses.data?.find((item) => item.id === courseId);
  const [tab, setTab] = useState<Tab>(initialTab ?? "lessons");
  const accent = accentFor(courseId);
  const autoNew = action === "new";

  useEffect(() => {
    if (autoNew && (initialTab ?? "lessons") === "lessons") router.push({ pathname: "/teacher/[courseId]/lesson", params: { courseId } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (courses.isLoading) return <Screen header={<TopBar title="Teacher studio" />}><Loading /></Screen>;
  if (!course) {
    return (
      <Screen header={<TopBar title="Teacher studio" />}>
        <Gap size={space.xl} />
        <EmptyState icon="lock" title="Teaching access is unavailable" copy="This course has not been assigned to your teaching account. Contact an institute administrator." />
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Ambient />
      <StatusBar style="light" />
      <ScrollView stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + space.xxxl }} keyboardShouldPersistTaps="handled">
        <View style={{ height: 230 + insets.top }}>
          <Image source={images.covers[courseId]} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
          <LinearGradient colors={["rgba(7,9,13,0.5)", "rgba(7,10,18,0.45)", "rgba(7,10,18,0.96)"]} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
          {c.scheme === "light" ? null : <LinearGradient pointerEvents="none" colors={["rgba(7,10,18,0.96)", "rgba(7,10,18,0)"]} style={{ position: "absolute", left: 0, right: 0, bottom: -140, height: 140 }} />}
          <View style={{ position: "absolute", top: insets.top + space.sm, left: space.lg }}>
            <IconButton name="chevron-left" label="Back" solid onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
          </View>
          <View style={{ position: "absolute", left: space.xl, right: space.xl, bottom: space.lg, gap: 4 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: accent.accent }} />
              <Txt variant="kicker" color={accent.accent}>Teacher studio</Txt>
            </View>
            <Txt variant="display" color={palette.ivory}>{course.title}</Txt>
            <Txt variant="small" color={palette.mist} numberOfLines={1}>{course.description}</Txt>
          </View>
        </View>
        <GlassBar style={{ paddingVertical: space.md, paddingHorizontal: space.xl }}>
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: "lessons", label: "Lessons", icon: "layers" },
              { value: "live", label: "Live", icon: "radio" },
              { value: "resources", label: "Files", icon: "folder" },
              { value: "community", label: "Discussions", icon: "users" },
              { value: "messages", label: "Messages", icon: "message-circle" },
            ]}
          />
        </GlassBar>
        <View style={{ paddingHorizontal: space.xl, paddingTop: space.xl }}>
          {tab === "lessons" ? (
            <LessonsPanel courseId={courseId} />
          ) : tab === "live" ? (
            <LivePanel courseId={courseId} autoNew={autoNew && initialTab === "live"} />
          ) : tab === "resources" ? (
            <ResourceLibrary courseId={courseId} mode="teacher" />
          ) : tab === "community" ? (
            <CommunityFeed courseId={courseId} canPost autoCompose={autoNew && initialTab === "community"} />
          ) : (
            <ClassMessages courseId={courseId} course={course} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}
