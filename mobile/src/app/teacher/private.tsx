import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Alert, Platform, Pressable, Text, View } from "react-native";
import {
  getListTeacherPrivateLessonsQueryKey,
  getListTeacherPrivateStudentsQueryKey,
  useCreateTeacherPrivateLesson,
  useDeleteTeacherPrivateLesson,
  useListTeacherPrivateLessons,
  useListTeacherPrivateStudents,
  useUpdateTeacherPrivateLesson,
  type PrivateLesson,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Avatar, Button, EmptyState, ErrorState, Gap, Headline, Loading, Notice, Screen, Segmented, Sheet, tap, TopBar, Txt } from "@/components/ui";
import { SessionCard } from "@/features/live";
import { emptySessionDraft, SessionForm, validateSession, weeklyStarts, type SessionDraft } from "@/features/live-editor";
import type { Booked } from "@/components/lesson-time";
import { PrivateMessages } from "@/features/messages";
import { errorMessage } from "@/lib/api";
import { fonts, radius, space } from "@/theme";

const PRIVATE_TITLE = "1-to-1 lesson";

function LearnerChip({ name, active, onPress }: { name: string; active: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={() => {
        tap();
        onPress();
      }}
      style={{ flexDirection: "row", alignItems: "center", gap: 8, height: 44, paddingLeft: 4, paddingRight: 14, borderRadius: radius.pill, backgroundColor: active ? c.gradient[0] : c.surface, borderWidth: 1, borderColor: active ? c.gradient[0] : c.line }}
    >
      <Avatar name={name} size={34} />
      <Text style={{ fontFamily: active ? fonts.bodyBold : fonts.bodyMedium, fontSize: 15, color: active ? c.onAccent : c.text }}>{name}</Text>
    </Pressable>
  );
}

export default function TeacherPrivateScreen() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"sessions" | "messages">("sessions");
  const key = getListTeacherPrivateLessonsQueryKey();
  const sessions = useListTeacherPrivateLessons({ query: { queryKey: key } });
  const students = useListTeacherPrivateStudents({ query: { queryKey: getListTeacherPrivateStudentsQueryKey() } });
  const create = useCreateTeacherPrivateLesson();
  const update = useUpdateTeacherPrivateLesson();
  const remove = useDeleteTeacherPrivateLesson();
  const [editing, setEditing] = useState<PrivateLesson | "new" | null>(null);
  const [draft, setDraft] = useState<SessionDraft>(emptySessionDraft());
  /** One learner when editing; one or more when scheduling (e.g. siblings taught together). */
  const [studentIds, setStudentIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [prefilled, setPrefilled] = useState(false);

  /** A new lesson starts from this learner's last one: same weekday and time next week, same length and links. */
  const draftFor = (learnerId: string | null): { draft: SessionDraft; fromLast: boolean } => {
    const base = emptySessionDraft();
    const last = [...(sessions.data ?? [])].filter((s) => s.studentId === learnerId).sort((a, b) => b.startsAt.localeCompare(a.startsAt))[0];
    if (!last) return { draft: { ...base, title: PRIVATE_TITLE }, fromLast: false };
    const start = new Date(last.startsAt);
    start.setDate(start.getDate() + 7);
    while (start.getTime() < Date.now()) start.setDate(start.getDate() + 7);
    return {
      draft: { ...base, title: PRIVATE_TITLE, startsAt: start, durationMinutes: String(last.durationMinutes), meetingUrl: last.meetingUrl, secondMeetingUrl: last.secondMeetingUrl ?? "" },
      fromLast: true,
    };
  };

  const chooseLearner = (learnerId: string) => {
    setError("");
    if (editing !== "new") return setStudentIds([learnerId]);
    const next = studentIds.includes(learnerId) ? studentIds.filter((id) => id !== learnerId) : [...studentIds, learnerId];
    setStudentIds(next);
    // The first learner picked brings their usual slot with them.
    if (studentIds.length === 0 && next.length === 1) {
      const filled = draftFor(learnerId);
      setDraft({ ...filled.draft, repeatWeeks: draft.repeatWeeks });
      setPrefilled(filled.fromLast);
    }
  };

  const open = (session: PrivateLesson | "new") => {
    setError("");
    if (session === "new") {
      const learner = students.data?.length === 1 ? students.data[0].id : null;
      const next = draftFor(learner);
      setDraft(next.draft);
      setPrefilled(next.fromLast);
      setStudentIds(learner ? [learner] : []);
    } else {
      setDraft({ title: session.title, details: session.details, meetingUrl: session.meetingUrl, secondMeetingUrl: session.secondMeetingUrl ?? "", startsAt: new Date(session.startsAt), durationMinutes: String(session.durationMinutes), accessDetails: "", timeZone: session.timeZone, repeatWeeks: 1 });
      setStudentIds([session.studentId]);
      setPrefilled(false);
    }
    setEditing(session);
  };

  const save = async () => {
    if (!studentIds.length) return setError("Choose a learner.");
    const problem = validateSession(draft, { titleOptional: true });
    if (problem) return setError(problem);
    const base = { title: draft.title.trim() || PRIVATE_TITLE, details: draft.details.trim(), meetingUrl: draft.meetingUrl.trim(), secondMeetingUrl: draft.secondMeetingUrl.trim(), timeZone: draft.timeZone, durationMinutes: Number(draft.durationMinutes) };
    setSaving(true);
    let made = 0;
    try {
      if (editing === "new") {
        for (const start of weeklyStarts(draft)) {
          for (const studentId of studentIds) {
            await create.mutateAsync({ data: { ...base, studentId, startsAt: start.toISOString() } });
            made++;
          }
        }
      } else if (editing) {
        await update.mutateAsync({ id: editing.id, data: { ...base, studentId: studentIds[0], startsAt: draft.startsAt.toISOString() } });
      }
      setEditing(null);
    } catch (e) {
      setError(made ? `${made} lesson${made === 1 ? "" : "s"} saved, then: ${errorMessage(e)}` : errorMessage(e));
    } finally {
      setSaving(false);
      await queryClient.invalidateQueries({ queryKey: key });
    }
  };

  const booked: Booked[] = (sessions.data ?? [])
    .filter((s) => !(editing && editing !== "new" && s.id === editing.id))
    .map((s) => ({ start: new Date(s.startsAt), minutes: s.durationMinutes, label: s.studentName }));
  const count = editing === "new" ? Math.max(1, studentIds.length) * Math.max(1, draft.repeatWeeks) : 1;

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
    Alert.alert("Delete this session?", "The learner will no longer see it.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => void run() },
    ]);
  };

  return (
    <Screen tone="paper" header={<TopBar title="Private lessons" />} refreshing={sessions.isRefetching} onRefresh={() => void sessions.refetch()}>
      <View style={{ paddingTop: space.xl, gap: space.sm }}>
        <Headline lead="One-to-one" em="teaching." variant="display" />
        <Txt muted>Schedule sessions with the learners assigned to you, and keep in touch between lessons.</Txt>
      </View>
      <Gap size={space.xl} />
      <Segmented scroll={false} value={tab} onChange={setTab} options={[{ value: "sessions", label: "Sessions" }, { value: "messages", label: "Messages" }]} />
      <Gap size={space.xl} />
      {tab === "messages" ? (
        <PrivateMessages canChoose />
      ) : (
        <View style={{ gap: space.lg }}>
          <Button label="Schedule a private lesson" icon="plus" disabled={!students.data?.length} onPress={() => open("new")} />
          {!students.isLoading && !students.data?.length ? <Notice>No private learners are assigned to you yet. An administrator assigns them.</Notice> : null}
          {sessions.isLoading ? (
            <Loading />
          ) : sessions.error ? (
            <ErrorState message={errorMessage(sessions.error)} onRetry={() => void sessions.refetch()} />
          ) : !sessions.data?.length ? (
            <EmptyState icon="calendar" title="No private lessons scheduled" />
          ) : (
            sessions.data.map((s) => <SessionCard key={s.id} session={s} perspective="teacher" actions={<Button compact kind="ghost" icon="edit-2" label="Edit" onPress={() => open(s)} />} />)
          )}
        </View>
      )}
      {editing ? (
        <Sheet visible onClose={() => setEditing(null)} kicker="Private lesson" title={editing === "new" ? "Schedule a session" : "Edit session"} footer={<Button label={editing === "new" ? (count > 1 ? `Schedule ${count} lessons` : "Schedule") : "Save changes"} loading={saving} onPress={() => void save()} />}>
          <View style={{ gap: space.md }}>
            <Txt variant="kicker" muted>Learner</Txt>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
              {(students.data ?? []).map((s) => (
                <LearnerChip key={s.id} name={s.fullName} active={studentIds.includes(s.id)} onPress={() => chooseLearner(s.id)} />
              ))}
            </View>
            {editing === "new" && studentIds.length > 1 ? (
              <Txt variant="small" faint>Taught together: each learner gets the same time and link.</Txt>
            ) : prefilled ? (
              <Txt variant="small" faint>Their usual slot, one week on, with the same length and link. Change anything below.</Txt>
            ) : editing === "new" && (students.data?.length ?? 0) > 1 ? (
              <Txt variant="small" faint>Pick one learner, or several taught together.</Txt>
            ) : null}
          </View>
          <SessionForm draft={draft} onChange={setDraft} showAccess={false} showTitle={false} booked={booked} allowRepeat={editing === "new"} error={error} onDelete={editing === "new" ? undefined : destroy} deleting={remove.isPending} />
        </Sheet>
      ) : null}
    </Screen>
  );
}
