import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import {
  getListLessonsQueryKey,
  useCheckLessonQuizAnswer,
  useListLessons,
  type CourseId,
  type CourseLesson,
  type LessonQuizAnswerResult,
  type StudentQuizQuestion,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, Chip, EmptyState, ErrorState, Field, Gap, Loading, Notice, Screen, Segmented, TopBar, Txt, tap } from "@/components/ui";
import { YouTube } from "@/components/youtube";
import { useLessonNote, useProgress } from "@/features/progress";
import { errorMessage } from "@/lib/api";
import { youtubeId } from "@/lib/format";
import { useAuth } from "@/providers/auth";
import { fonts, radius, space } from "@/theme";

function Quiz({ lesson }: { lesson: CourseLesson }) {
  const c = useColors();
  const questions = lesson.content.questions ?? [];
  const check = useCheckLessonQuizAnswer();
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<LessonQuizAnswerResult | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");

  if (!questions.length) return <EmptyState icon="help-circle" title="No questions yet" copy="Your teacher hasn’t added questions to this quiz yet." />;
  const question: StudentQuizQuestion = questions[index];

  const submit = async () => {
    setError("");
    try {
      const res = await check.mutateAsync({
        id: lesson.id,
        data: question.type === "multiple_choice" ? { questionId: question.id, optionIndex: choice ?? undefined } : { questionId: question.id, answer: answer.trim() },
      });
      setResult(res);
      if (res.isCorrect) setScore((s) => s + 1);
    } catch (e) {
      setError(errorMessage(e, "We couldn’t check that answer."));
    }
  };

  const next = () => {
    if (index === questions.length - 1) return setFinished(true);
    setIndex(index + 1);
    setChoice(null);
    setAnswer("");
    setResult(null);
  };

  if (finished) {
    return (
      <Animated.View entering={FadeIn} style={{ alignItems: "center", gap: space.md, padding: space.xl, borderRadius: radius.xl, backgroundColor: c.raised }}>
        <Txt variant="kicker" accent>Quiz complete</Txt>
        <Txt variant="number">{score}/{questions.length}</Txt>
        <Txt muted center>{score === questions.length ? "Mā shā’ Allāh — every answer correct." : "Review the explanations and try again whenever you’re ready."}</Txt>
        <Button label="Try again" kind="secondary" onPress={() => { setIndex(0); setScore(0); setFinished(false); setResult(null); setChoice(null); setAnswer(""); }} />
      </Animated.View>
    );
  }

  const canSubmit = question.type === "multiple_choice" ? choice !== null : answer.trim().length > 0;
  return (
    <View style={{ gap: space.lg }}>
      <View style={{ flexDirection: "row", gap: 6 }}>
        {questions.map((q, i) => (
          <View key={q.id} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i < index ? c.accent : i === index ? c.text : c.line }} />
        ))}
      </View>
      <Txt variant="kicker" faint>Question {index + 1} of {questions.length}</Txt>
      <Txt variant="title">{question.prompt}</Txt>
      {question.type === "multiple_choice" ? (
        <View style={{ gap: space.sm }}>
          {(question.options ?? []).map((option, i) => {
            const selected = choice === i;
            const showRight = result && result.isCorrect && selected;
            const showWrong = result && !result.isCorrect && selected;
            return (
              <Pressable
                key={`${question.id}-${i}`}
                disabled={!!result}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => { tap(); setChoice(i); }}
                style={{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, borderRadius: radius.md, borderWidth: 1.5, borderColor: showRight ? c.success : showWrong ? c.danger : selected ? c.accent : c.line, backgroundColor: c.raised }}
              >
                <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: c.lineStrong, alignItems: "center", justifyContent: "center", backgroundColor: selected ? c.accent : "transparent" }}>
                  <Txt style={{ fontFamily: fonts.mono, fontSize: 11 }} color={selected ? c.onAccent : c.muted}>{String.fromCharCode(65 + i)}</Txt>
                </View>
                <Txt style={{ flex: 1 }}>{option}</Txt>
                {showRight ? <Feather name="check-circle" size={18} color={c.success} /> : showWrong ? <Feather name="x-circle" size={18} color={c.danger} /> : null}
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Field label="Your answer" value={answer} onChangeText={setAnswer} editable={!result} autoCapitalize="none" />
      )}
      {error ? <Notice tone="danger">{error}</Notice> : null}
      {result ? (
        <Animated.View entering={FadeIn} style={{ gap: 6, padding: space.lg, borderRadius: radius.md, backgroundColor: c.sunken, borderLeftWidth: 3, borderLeftColor: result.isCorrect ? c.success : c.danger }}>
          <Txt variant="bodyStrong" color={result.isCorrect ? c.success : c.danger}>{result.isCorrect ? "Correct" : "Not quite"}</Txt>
          {!result.isCorrect && result.expectedAnswer ? <Txt variant="small">Answer: {result.expectedAnswer}</Txt> : null}
          {result.explanation ? <Txt variant="small" muted>{result.explanation}</Txt> : null}
        </Animated.View>
      ) : null}
      {result ? (
        <Button label={index === questions.length - 1 ? "See your score" : "Next question"} iconRight="arrow-right" onPress={next} />
      ) : (
        <Button label="Check answer" disabled={!canSubmit} loading={check.isPending} onPress={() => void submit()} />
      )}
    </View>
  );
}

function Notes({ lessonId }: { lessonId: number }) {
  const c = useColors();
  const { user } = useAuth();
  const { note, save, loaded } = useLessonNote(user?.id, lessonId);
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (loaded) setDraft(note);
  }, [loaded, note]);
  return (
    <View style={{ gap: space.md }}>
      <Txt variant="small" muted>Private notes stay on this device. Only you can see them.</Txt>
      <TextInput
        value={draft}
        onChangeText={(v) => { setDraft(v); setSaved(false); }}
        multiline
        placeholder="Reflections, rules to revise, questions for your teacher…"
        placeholderTextColor={c.faint}
        style={{ minHeight: 200, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: c.line, backgroundColor: c.raised, color: c.text, fontFamily: fonts.body, fontSize: 16, lineHeight: 24, textAlignVertical: "top" }}
      />
      <Button label={saved ? "Saved" : "Save note"} icon={saved ? "check" : "save"} kind="secondary" onPress={() => { save(draft); setSaved(true); }} />
    </View>
  );
}

export default function LessonScreen() {
  const { courseId, lessonId } = useLocalSearchParams<{ courseId: CourseId; lessonId: string }>();
  const c = useColors();
  const { user } = useAuth();
  const params = { courseId };
  const query = useListLessons(params, { query: { queryKey: getListLessonsQueryKey(params) } });
  const lessons = query.data ?? [];
  const position = lessons.findIndex((l) => String(l.id) === lessonId);
  const lesson = lessons[position];
  const { completed, toggle } = useProgress(user?.id, courseId);
  const [tab, setTab] = useState<"lesson" | "notes">("lesson");

  const go = (target: CourseLesson) => router.replace({ pathname: "/learn/[courseId]/[lessonId]", params: { courseId, lessonId: String(target.id) } });

  if (query.isLoading) return <Screen tone="paper" header={<TopBar title="Lesson" />}><Loading label="Opening lesson…" /></Screen>;
  if (query.error) return <Screen tone="paper" header={<TopBar title="Lesson" />}><Gap /><ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} /></Screen>;
  if (!lesson) return <Screen tone="paper" header={<TopBar title="Lesson" />}><Gap /><EmptyState title="This lesson isn’t available" copy="It may have been unpublished by your teacher." /></Screen>;

  const done = completed.includes(lesson.id);
  const videoId = lesson.type === "video" ? youtubeId(lesson.url) : null;
  const prev = lessons[position - 1];
  const next = lessons[position + 1];

  return (
    <Screen tone="paper" header={<TopBar title={lesson.unit} />} edges={["top", "bottom"]}>
      <View style={{ paddingTop: space.xl, gap: space.md }}>
        <View style={{ flexDirection: "row", gap: space.sm, alignItems: "center" }}>
          <Chip label={lesson.type} tone="accent" />
          {lesson.duration ? <Chip label={lesson.duration} icon="clock" /> : null}
          {done ? <Chip label="Completed" tone="success" icon="check" /> : null}
        </View>
        <Txt variant="display">{lesson.title}</Txt>
        <Txt variant="kicker" faint>Lesson {position + 1} of {lessons.length}</Txt>
      </View>
      <Gap size={space.xl} />
      {videoId ? <YouTube id={videoId} title={lesson.title} /> : null}
      {videoId ? <Gap size={space.xl} /> : null}
      <Segmented scroll={false} value={tab} onChange={setTab} options={[{ value: "lesson", label: "Lesson" }, { value: "notes", label: "Private notes" }]} />
      <Gap size={space.xl} />
      {tab === "notes" ? (
        <Notes lessonId={lesson.id} />
      ) : (
        <View style={{ gap: space.xl }}>
          {lesson.content.body ? (
            <Txt style={{ fontSize: 17, lineHeight: 28 }} selectable>{lesson.content.body}</Txt>
          ) : lesson.type !== "quiz" ? (
            <Txt muted>Your instructor has not added lesson notes yet. Return here soon for more guidance.</Txt>
          ) : null}
          {lesson.type === "quiz" ? <Quiz key={lesson.id} lesson={lesson} /> : null}
          {lesson.url && (lesson.type === "resource" || (lesson.type === "video" && !videoId) || lesson.type === "practice" || lesson.type === "reading") ? (
            <Button label={lesson.content.linkLabel || (lesson.type === "video" ? "Watch video" : "Open course resource")} icon="external-link" kind="secondary" onPress={() => void WebBrowser.openBrowserAsync(lesson.url)} />
          ) : null}
        </View>
      )}
      <Gap size={space.xxl} />
      <Button label={done ? "Mark as in progress" : "Mark lesson complete"} icon={done ? "rotate-ccw" : "check"} kind={done ? "secondary" : "primary"} onPress={() => toggle(lesson.id)} />
      <View style={{ flexDirection: "row", gap: space.md, marginTop: space.lg }}>
        {prev ? (
          <Pressable onPress={() => go(prev)} style={{ flex: 1, padding: space.lg, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, gap: 4 }}>
            <Txt variant="kicker" faint>← Previous</Txt>
            <Txt variant="small" numberOfLines={2}>{prev.title}</Txt>
          </Pressable>
        ) : <View style={{ flex: 1 }} />}
        {next ? (
          <Pressable onPress={() => go(next)} style={{ flex: 1, padding: space.lg, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, gap: 4, alignItems: "flex-end" }}>
            <Txt variant="kicker" faint>Next →</Txt>
            <Txt variant="small" numberOfLines={2} style={{ textAlign: "right" }}>{next.title}</Txt>
          </Pressable>
        ) : <View style={{ flex: 1 }} />}
      </View>
    </Screen>
  );
}
