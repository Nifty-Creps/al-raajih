import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Alert, Platform, View } from "react-native";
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
import { Button, EmptyState, ErrorState, Gap, Headline, Loading, Notice, OptionList, Screen, Segmented, Sheet, TopBar, Txt } from "@/components/ui";
import { SessionCard } from "@/features/live";
import { emptySessionDraft, SessionForm, validateSession, type SessionDraft } from "@/features/live-editor";
import { PrivateMessages } from "@/features/messages";
import { errorMessage } from "@/lib/api";
import { space } from "@/theme";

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
  const [studentId, setStudentId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const open = (session: PrivateLesson | "new") => {
    setError("");
    if (session === "new") {
      setDraft(emptySessionDraft());
      setStudentId(students.data?.[0]?.id ?? null);
    } else {
      setDraft({ title: session.title, details: session.details, meetingUrl: session.meetingUrl, secondMeetingUrl: session.secondMeetingUrl ?? "", startsAt: new Date(session.startsAt), durationMinutes: String(session.durationMinutes), accessDetails: "", timeZone: session.timeZone });
      setStudentId(session.studentId);
    }
    setEditing(session);
  };

  const save = async () => {
    const problem = validateSession(draft);
    if (problem) return setError(problem);
    if (!studentId) return setError("Choose a learner.");
    const data = { studentId, title: draft.title.trim(), details: draft.details.trim(), meetingUrl: draft.meetingUrl.trim(), secondMeetingUrl: draft.secondMeetingUrl.trim(), startsAt: draft.startsAt.toISOString(), timeZone: draft.timeZone, durationMinutes: Number(draft.durationMinutes) };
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
        <Sheet visible onClose={() => setEditing(null)} kicker="Private lesson" title={editing === "new" ? "Schedule a session" : "Edit session"} footer={<Button label={editing === "new" ? "Schedule" : "Save changes"} loading={create.isPending || update.isPending} onPress={() => void save()} />}>
          <Txt variant="kicker" muted>Learner</Txt>
          <OptionList options={(students.data ?? []).map((s) => ({ value: s.id, label: s.fullName }))} value={studentId} onChange={setStudentId} />
          <SessionForm draft={draft} onChange={setDraft} showAccess={false} error={error} onDelete={editing === "new" ? undefined : destroy} deleting={remove.isPending} />
        </Sheet>
      ) : null}
    </Screen>
  );
}
