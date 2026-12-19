import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, View } from "react-native";
import {
  getListTeacherLessonsQueryKey,
  useCreateLesson,
  useDeleteLesson,
  useListTeacherLessons,
  useUpdateLesson,
  type CourseId,
  type LessonInput,
  type LessonType,
  type TeacherQuizQuestion,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, Card, CheckRow, Field, Gap, IconButton, Loading, Notice, Screen, TopBar, Txt, tap } from "@/components/ui";
import { Image } from "expo-image";
import { youtubeId } from "@/lib/format";
import { errorMessage } from "@/lib/api";
import { radius, space } from "@/theme";

const types: { value: LessonType; label: string }[] = [
  { value: "reading", label: "Reading" },
  { value: "video", label: "Video" },
  { value: "resource", label: "Resource link" },
  { value: "practice", label: "Practice" },
  { value: "quiz", label: "Quiz" },
];

const newQuestion = (type: TeacherQuizQuestion["type"]): TeacherQuizQuestion => ({
  id: `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
  type,
  prompt: "",
  ...(type === "multiple_choice" ? { options: ["", ""], correctOptionIndex: 0 } : { acceptedAnswers: [] }),
  explanation: "",
});

function QuestionEditor({ question, index, onChange, onRemove }: { question: TeacherQuizQuestion; index: number; onChange: (q: TeacherQuizQuestion) => void; onRemove: () => void }) {
  const c = useColors();
  const options = question.options ?? [];
  return (
    <Card raised style={{ gap: space.md }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Txt variant="kicker" accent>Question {index + 1} · {question.type === "multiple_choice" ? "Multiple choice" : "Short answer"}</Txt>
        <IconButton name="trash-2" label="Remove question" onPress={onRemove} />
      </View>
      <Field label="Prompt" value={question.prompt} onChangeText={(prompt) => onChange({ ...question, prompt })} multiline style={{ minHeight: 72 }} />
      {question.type === "multiple_choice" ? (
        <View style={{ gap: space.sm }}>
          <Txt variant="kicker" muted>Options · tap the circle for the correct answer</Txt>
          {options.map((option, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
              <Pressable accessibilityRole="radio" accessibilityState={{ selected: question.correctOptionIndex === i }} onPress={() => { tap(); onChange({ ...question, correctOptionIndex: i }); }} hitSlop={8}>
                <Feather name={question.correctOptionIndex === i ? "check-circle" : "circle"} size={22} color={question.correctOptionIndex === i ? c.success : c.faint} />
              </Pressable>
              <View style={{ flex: 1 }}>
                <Field label={`Option ${String.fromCharCode(65 + i)}`} value={option} onChangeText={(v) => onChange({ ...question, options: options.map((o, j) => (j === i ? v : o)) })} />
              </View>
              {options.length > 2 ? (
                <IconButton
                  name="x"
                  label="Remove option"
                  onPress={() => {
                    const next = options.filter((_, j) => j !== i);
                    const correct = question.correctOptionIndex ?? 0;
                    onChange({ ...question, options: next, correctOptionIndex: correct === i ? 0 : correct > i ? correct - 1 : correct });
                  }}
                />
              ) : null}
            </View>
          ))}
          {options.length < 6 ? <Button compact kind="ghost" icon="plus" label="Add option" onPress={() => onChange({ ...question, options: [...options, ""] })} /> : null}
        </View>
      ) : (
        <Field
          label="Accepted answers"
          value={(question.acceptedAnswers ?? []).join(", ")}
          onChangeText={(v) => onChange({ ...question, acceptedAnswers: v.split(",").map((s) => s.trim()).filter(Boolean) })}
          hint="Separate alternatives with commas."
          autoCapitalize="none"
        />
      )}
      <Field label="Explanation" value={question.explanation ?? ""} onChangeText={(explanation) => onChange({ ...question, explanation })} placeholder="Shown after the learner answers (optional)" />
    </Card>
  );
}

export default function LessonEditorScreen() {
  const c = useColors();
  const { courseId, id } = useLocalSearchParams<{ courseId: CourseId; id?: string }>();
  const queryClient = useQueryClient();
  const params = { courseId };
  const key = getListTeacherLessonsQueryKey(params);
  const lessons = useListTeacherLessons(params, { query: { queryKey: key } });
  const existing = id ? lessons.data?.find((l) => String(l.id) === id) : undefined;
  const create = useCreateLesson();
  const update = useUpdateLesson();
  const remove = useDeleteLesson();
  const units = useMemo(() => [...new Set((lessons.data ?? []).map((l) => l.unit))], [lessons.data]);

  const [title, setTitle] = useState("");
  const [unit, setUnit] = useState("");
  const [type, setType] = useState<LessonType>("reading");
  const [duration, setDuration] = useState("");
  const [url, setUrl] = useState("");
  const [body, setBody] = useState("");
  const [linkLabel, setLinkLabel] = useState("");
  const [questions, setQuestions] = useState<TeacherQuizQuestion[]>([]);
  const [published, setPublished] = useState(false);
  const [freePreview, setFreePreview] = useState(false);
  const [error, setError] = useState("");
  const [hydrated, setHydrated] = useState(!id);

  useEffect(() => {
    if (existing && !hydrated) {
      setTitle(existing.title);
      setUnit(existing.unit);
      setType(existing.type);
      setDuration(existing.duration);
      setUrl(existing.url);
      setBody(existing.content.body ?? "");
      setLinkLabel(existing.content.linkLabel ?? "");
      setQuestions(existing.content.questions ?? []);
      setPublished(existing.status === "Published");
      setFreePreview(existing.freePreview ?? false);
      setHydrated(true);
    }
  }, [existing, hydrated]);

  const save = async () => {
    setError("");
    if (!title.trim() || !unit.trim()) return setError("Add a lesson title and course unit.");
    if ((type === "video" || type === "resource") && url.trim() && !/^https:\/\//i.test(url.trim())) return setError("Links must start with https://");
    if (type === "video" && url.trim() && !youtubeId(url.trim())) return setError("That doesn’t look like a YouTube video link. Copy it from YouTube’s Share button.");
    if (type === "quiz") {
      if (!questions.length) return setError("Add at least one question.");
      const bad = questions.findIndex((q) => !q.prompt.trim() || (q.type === "multiple_choice" ? (q.options ?? []).some((o) => !o.trim()) : !(q.acceptedAnswers ?? []).length));
      if (bad >= 0) return setError(`Finish question ${bad + 1}: add a prompt and ${questions[bad].type === "multiple_choice" ? "fill every option" : "at least one accepted answer"}.`);
    }
    const data: LessonInput = {
      courseId,
      title: title.trim(),
      unit: unit.trim(),
      duration: duration.trim(),
      url: type === "video" || type === "resource" ? url.trim() : "",
      status: published ? "Published" : "Draft",
      freePreview,
      type,
      content: {
        ...(body.trim() ? { body: body.trim() } : {}),
        ...(linkLabel.trim() ? { linkLabel: linkLabel.trim() } : {}),
        ...(type === "quiz" ? { questions: questions.map((q) => ({ ...q, prompt: q.prompt.trim(), explanation: q.explanation?.trim() || undefined })) } : {}),
      },
    };
    try {
      if (existing) await update.mutateAsync({ id: existing.id, data });
      else await create.mutateAsync({ data });
      await queryClient.invalidateQueries({ queryKey: key });
      router.back();
    } catch (e) {
      setError(errorMessage(e, "Could not save the lesson."));
    }
  };

  const destroy = () => {
    if (!existing) return;
    const run = async () => {
      try {
        await remove.mutateAsync({ id: existing.id });
        await queryClient.invalidateQueries({ queryKey: key });
        router.back();
      } catch (e) {
        setError(errorMessage(e, "Could not remove lesson."));
      }
    };
    if (Platform.OS === "web") return void run();
    Alert.alert("Remove this lesson?", `“${existing.title}” will be deleted for everyone.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => void run() },
    ]);
  };

  if (id && !hydrated) return <Screen tone="paper" header={<TopBar title="Edit lesson" />}><Loading /></Screen>;

  return (
    <Screen
      tone="paper"
      header={<TopBar title={existing ? "Edit lesson" : "New lesson"} />}
      edges={["top", "bottom"]}
      footer={
        <View style={{ paddingHorizontal: space.xl, paddingTop: space.md }}>
          <Button label={existing ? "Save changes" : "Save lesson"} icon="check" loading={create.isPending || update.isPending} onPress={() => void save()} />
        </View>
      }
    >
      <View style={{ gap: space.lg, paddingTop: space.xl }}>
        <Txt variant="display">{existing ? "Refine lesson" : "Create a lesson"}</Txt>
        <Field label="Lesson title" value={title} onChangeText={setTitle} maxLength={200} />
        <Field label="Unit name" value={unit} onChangeText={setUnit} placeholder="Add a new unit or choose one below" />
        {units.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
            {units.map((u) => (
              <Button key={u} compact kind={u === unit ? "primary" : "secondary"} label={u} onPress={() => setUnit(u)} />
            ))}
          </ScrollView>
        ) : null}
        <Txt variant="kicker" muted>Lesson format</Txt>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
          {types.map((t) => (
            <Button key={t.value} compact kind={t.value === type ? "primary" : "secondary"} label={t.label} onPress={() => setType(t.value)} />
          ))}
        </View>
        <Field label="Duration" value={duration} onChangeText={setDuration} placeholder="Optional, e.g. 12 min" />
        {type === "video" || type === "resource" ? (
          <Field label={type === "video" ? "YouTube link" : "Resource link"} value={url} onChangeText={setUrl} autoCapitalize="none" keyboardType="url" placeholder={type === "video" ? "Paste a YouTube link, e.g. https://youtu.be/…" : "https://"} />
        ) : null}
        {type === "video" && url.trim() ? (
          youtubeId(url.trim()) ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.sm, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
              <Image source={{ uri: `https://i.ytimg.com/vi/${youtubeId(url.trim())}/mqdefault.jpg` }} style={{ width: 112, height: 63, borderRadius: radius.sm }} contentFit="cover" />
              <View style={{ flex: 1, gap: 2 }}>
                <Txt variant="bodyStrong" color={c.success}>Video found</Txt>
                <Txt variant="caption" faint>It will play inside the app, with resume and up-next.</Txt>
              </View>
            </View>
          ) : (
            <Notice tone="danger">That doesn’t look like a YouTube video link. Copy it from YouTube’s Share button.</Notice>
          )
        ) : null}
        {type === "resource" ? <Field label="Button label" value={linkLabel} onChangeText={setLinkLabel} placeholder="Optional, e.g. Open the handout" /> : null}
        <Field label={type === "quiz" ? "Introduction" : "Lesson text"} value={body} onChangeText={setBody} multiline maxLength={30000} placeholder="Write the explanation, reading, or practice instructions for this lesson." />
        {type === "quiz" ? (
          <View style={{ gap: space.md }}>
            <Txt variant="title">Questions</Txt>
            {questions.map((q, i) => (
              <QuestionEditor key={q.id} question={q} index={i} onChange={(next) => setQuestions((all) => all.map((item) => (item.id === q.id ? next : item)))} onRemove={() => setQuestions((all) => all.filter((item) => item.id !== q.id))} />
            ))}
            <View style={{ flexDirection: "row", gap: space.sm }}>
              <Button compact kind="secondary" icon="list" label="Multiple choice" onPress={() => setQuestions((all) => [...all, newQuestion("multiple_choice")])} style={{ flex: 1 }} />
              <Button compact kind="secondary" icon="type" label="Short answer" onPress={() => setQuestions((all) => [...all, newQuestion("short_answer")])} style={{ flex: 1 }} />
            </View>
          </View>
        ) : null}
        <View style={{ borderRadius: radius.lg, padding: space.md, borderWidth: 1, borderColor: "rgba(30,42,33,0.1)" }}>
          <CheckRow checked={published} onToggle={() => setPublished((p) => !p)} label="Published" description={published ? "Learners can see this lesson." : "Saved as a draft only you can see."} />
          <CheckRow checked={freePreview} onToggle={() => setFreePreview((f) => !f)} label="Free preview" description={freePreview ? "Anyone can watch this on the course page, no account needed." : "Only learners who have the course can open it."} />
        </View>
        {error ? <Notice tone="danger">{error}</Notice> : null}
        {existing ? <Button label="Remove lesson" kind="danger" icon="trash-2" loading={remove.isPending} onPress={destroy} /> : null}
        <Gap />
      </View>
    </Screen>
  );
}
