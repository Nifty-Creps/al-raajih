import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import {
  getListHomeworkQueryKey,
  useCreateTeacherHomework,
  useDeleteTeacherHomework,
  useListHomework,
  useListTeacherHomeworkStudents,
  useUpdateHomeworkStatus,
  type Homework,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, Field, Glass, Notice, Section, Sheet, Txt, success, tap } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth";
import { radius, space } from "@/theme";

const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const inDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dayKey(d);
};

/** "Due today", "Due tomorrow", "Due Mon 22 Dec", "Overdue" or "" for none. */
export function dueLabel(dueOn: string) {
  if (!dueOn) return "";
  const today = dayKey(new Date());
  if (dueOn < today) return "Overdue";
  if (dueOn === today) return "Due today";
  if (dueOn === inDays(1)) return "Due tomorrow";
  const [y, m, d] = dueOn.split("-").map(Number);
  return `Due ${new Date(y, m - 1, d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}`;
}

export function useHomework() {
  const { user } = useAuth();
  return useListHomework({ query: { queryKey: getListHomeworkQueryKey(), enabled: !!user, refetchInterval: 120_000 } });
}

/** The open homework a student's teachers have set. Undefined while loading. */
export function useOpenHomework(): Homework[] | undefined {
  const q = useHomework();
  if (q.isLoading) return undefined;
  return (q.data ?? []).filter((h) => !h.done);
}

function Tick({ done, onPress, label }: { done: boolean; onPress: () => void; label: string }) {
  const c = useColors();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: done }} accessibilityLabel={label} hitSlop={10} onPress={onPress}
      style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: done ? c.accent : c.lineStrong, backgroundColor: done ? c.accent : "transparent", alignItems: "center", justifyContent: "center", marginTop: 1 }}>
      {done ? <Feather name="check" size={15} color={c.onAccent} /> : null}
    </Pressable>
  );
}

/** Student Home: homework from their teacher, ticked off in place. */
export function HomeworkCard({ items }: { items: Homework[] }) {
  const c = useColors();
  const queryClient = useQueryClient();
  const update = useUpdateHomeworkStatus();
  const [ticked, setTicked] = useState<Record<number, boolean>>({});
  const teacher = items[0]?.teacherName ?? "";
  const shown = items.slice(0, 3);
  const toggle = (h: Homework) => {
    const done = !ticked[h.id];
    tap();
    setTicked((t) => ({ ...t, [h.id]: done }));
    if (done) success();
    update.mutate(
      { id: h.id, data: { done } },
      {
        // Leave the tick on screen for a moment before the item leaves the list.
        onSuccess: () => setTimeout(() => void queryClient.invalidateQueries({ queryKey: getListHomeworkQueryKey() }), done ? 900 : 0),
        onError: () => setTicked((t) => ({ ...t, [h.id]: !done })),
      },
    );
  };
  return (
    <Glass rim="rgba(173,191,202,0.25)" style={{ borderRadius: radius.xl, padding: space.xl, gap: space.lg }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: space.md }}>
        <Txt variant="kicker" accent>Homework</Txt>
        <Txt variant="caption" faint numberOfLines={1} style={{ flexShrink: 1 }}>{teacher ? `From ${teacher}` : ""}</Txt>
      </View>
      {shown.map((h, i) => {
        const done = !!ticked[h.id];
        const due = dueLabel(h.dueOn);
        return (
          <View key={h.id} style={{ flexDirection: "row", gap: space.md, alignItems: "flex-start", paddingTop: i ? space.lg : 0, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
            <Tick done={done} onPress={() => toggle(h)} label={`Mark "${h.title}" done`} />
            <View style={{ flex: 1, gap: 4, opacity: done ? 0.5 : 1 }}>
              <Txt variant="bodyStrong" style={{ textDecorationLine: done ? "line-through" : "none" }}>{h.title}</Txt>
              {h.details ? <Txt variant="small" muted numberOfLines={3}>{h.details}</Txt> : null}
              {due ? <Txt variant="caption" color={due === "Overdue" ? c.danger : c.accent}>{due}</Txt> : null}
            </View>
          </View>
        );
      })}
      {items.length > shown.length ? <Txt variant="caption" faint>+{items.length - shown.length} more</Txt> : null}
    </Glass>
  );
}

const DUE = [
  { label: "No date", days: null },
  { label: "Tomorrow", days: 1 },
  { label: "In 3 days", days: 3 },
  { label: "Next week", days: 7 },
] as const;

function Pill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected: active }} onPress={() => { tap(); onPress(); }}
      style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill, borderWidth: 1, borderColor: active ? c.accent : c.line, backgroundColor: active ? c.accentSoft : c.surface }}>
      <Txt variant="small" color={active ? c.text : c.muted}>{label}</Txt>
    </Pressable>
  );
}

/** Teacher: set homework for one learner. */
export function SetHomeworkSheet({ visible, onClose, studentId: preset }: { visible: boolean; onClose: () => void; studentId?: string }) {
  const queryClient = useQueryClient();
  const learners = useListTeacherHomeworkStudents();
  const create = useCreateTeacherHomework();
  const [studentId, setStudentId] = useState(preset ?? "");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [due, setDue] = useState<number | null>(null);
  const list = learners.data ?? [];
  const chosen = studentId || (list.length === 1 ? list[0].id : "");
  const close = () => {
    setTitle("");
    setDetails("");
    setDue(null);
    create.reset();
    onClose();
  };
  const save = () =>
    create.mutate(
      { data: { studentId: chosen, title: title.trim(), details: details.trim(), dueOn: due === null ? "" : inDays(due) } },
      {
        onSuccess: () => {
          success();
          void queryClient.invalidateQueries({ queryKey: getListHomeworkQueryKey() });
          close();
        },
      },
    );
  return (
    <Sheet visible={visible} onClose={close} kicker="Homework" title="Set homework"
      footer={<Button label="Set homework" icon="check" disabled={!chosen || !title.trim()} loading={create.isPending} onPress={save} />}>
      {list.length > 1 ? (
        <View style={{ gap: space.sm }}>
          <Txt variant="caption" muted>For</Txt>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
            {list.map((l) => <Pill key={l.id} label={l.fullName} active={chosen === l.id} onPress={() => setStudentId(l.id)} />)}
          </View>
        </View>
      ) : list.length === 1 ? (
        <Txt variant="small" muted>For {list[0].fullName}</Txt>
      ) : learners.isLoading ? null : (
        <Notice>You have no learners assigned yet. An administrator assigns learners to you.</Notice>
      )}
      <Field label="What to do" placeholder="e.g. Learn the ten new verbs from lesson 7" value={title} onChangeText={setTitle} maxLength={200} />
      <Field label="Notes (optional)" placeholder="Any detail that helps" value={details} onChangeText={setDetails} multiline maxLength={4000} style={{ minHeight: 90 }} />
      <View style={{ gap: space.sm }}>
        <Txt variant="caption" muted>Due</Txt>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
          {DUE.map((d) => <Pill key={d.label} label={d.label} active={due === d.days} onPress={() => setDue(d.days)} />)}
        </View>
      </View>
      {create.error ? <Notice tone="danger">{errorMessage(create.error)}</Notice> : null}
    </Sheet>
  );
}

/** Teacher Home: homework they've set, with a quiet button to set more. Hidden with no learners. */
export function TeacherHomework({ style }: { style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  const queryClient = useQueryClient();
  const learners = useListTeacherHomeworkStudents();
  const homework = useHomework();
  const remove = useDeleteTeacherHomework();
  const [open, setOpen] = useState(false);
  if (!learners.data?.length) return null;
  const items = (homework.data ?? []).slice(0, 4);
  return (
    <Section style={[{ gap: space.lg }, style]} title="Homework" action="Set homework" onAction={() => setOpen(true)}>
      {items.length ? (
        <Glass style={{ borderRadius: radius.xl, paddingHorizontal: space.lg }}>
          {items.map((h, i) => {
            const due = dueLabel(h.dueOn);
            return (
              <View key={h.id} style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.lg, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
                <Feather name={h.done ? "check-circle" : "circle"} size={18} color={h.done ? c.success : c.faint} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt variant="bodyStrong" numberOfLines={1}>{h.title}</Txt>
                  <Txt variant="caption" muted numberOfLines={1}>{h.studentName}{h.done ? " · Done" : due ? ` · ${due}` : ""}</Txt>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel={`Remove "${h.title}"`} hitSlop={10}
                  onPress={() => remove.mutate({ id: h.id }, { onSuccess: () => void queryClient.invalidateQueries({ queryKey: getListHomeworkQueryKey() }) })}>
                  <Feather name="x" size={16} color={c.faint} />
                </Pressable>
              </View>
            );
          })}
        </Glass>
      ) : (
        <Pressable accessibilityRole="button" onPress={() => { tap(); setOpen(true); }}>
          <Glass style={{ borderRadius: radius.xl, padding: space.lg, flexDirection: "row", alignItems: "center", gap: space.md }}>
            <Feather name="edit-3" size={18} color={c.accent} />
            <Txt variant="small" muted style={{ flex: 1 }}>Set homework and your learners see it on their Home.</Txt>
          </Glass>
        </Pressable>
      )}
      <SetHomeworkSheet visible={open} onClose={() => setOpen(false)} />
    </Section>
  );
}
