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
import { Button, Card, Chip, EmptyState, ErrorState, Field, Gap, IconButton, IconTile, Loading, Notice, Screen, Sheet, TopBar, Txt, success, tap } from "@/components/ui";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { lessonIcon } from "@/features/course-progress";
import { YouTube } from "@/components/youtube";
import { useLessonNote, useProgress } from "@/features/progress";
import { errorMessage } from "@/lib/api";
import { youtubeId } from "@/lib/format";
import { useAuth } from "@/providers/auth";
import { accentFor, fonts, radius, space } from "@/theme";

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
                style={{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, borderRadius: radius.md, borderWidth: 1.5, borderColor: showRight ? c.success : showWrong ? c.danger : selected ? c.accent : c.line, backgroundColor: selected ? c.accentSoft : c.surface }}
              >
                <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: c.lineStrong, alignItems: "center", justifyContent: "center", backgroundColor: selected ? c.accent : "transparent" }}>
                  <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 12 }} color={selected ? c.onAccent : c.muted}>{String.fromCharCode(65 + i)}</Txt>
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
        <Animated.View entering={FadeIn} style={{ gap: 6, padding: space.lg, borderRadius: radius.md, backgroundColor: c.surface, borderLeftWidth: 3, borderLeftColor: result.isCorrect ? c.success : c.danger }}>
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
        style={{ minHeight: 220, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: c.line, backgroundColor: c.sunken, color: c.text, fontFamily: fonts.body, fontSize: 16, lineHeight: 24, textAlignVertical: "top" }}
      />
      <Button label={saved ? "Saved" : "Save note"} icon={saved ? "check" : "save"} kind="secondary" onPress={() => { save(draft); setSaved(true); }} />
    </View>
  );
}

export default function LessonScreen() {
  const { courseId, lessonId } = useLocalSearchParams<{ courseId: CourseId; lessonId: string }>();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const params = { courseId };
  const query = useListLessons(params, { query: { queryKey: getListLessonsQueryKey(params) } });
  const { user } = useAuth();
  const lessons = query.data ?? [];
  const position = lessons.findIndex((l) => String(l.id) === lessonId);
  const lesson = lessons[position];
  const { completed, toggle } = useProgress(user?.id, courseId);
  const [notesOpen, setNotesOpen] = useState(false);
  const accent = accentFor(courseId);

  const go = (target: CourseLesson) => router.replace({ pathname: "/learn/[courseId]/[lessonId]", params: { courseId, lessonId: String(target.id) } });
  const close = () => (router.canGoBack() ? router.back() : router.replace({ pathname: "/learn/[courseId]", params: { courseId } }));

  if (query.isLoading) return <Screen header={<TopBar title="Lesson" />}><Loading label="Opening lesson…" /></Screen>;
  if (query.error) return <Screen header={<TopBar title="Lesson" />}><Gap /><ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} /></Screen>;
  if (!lesson) return <Screen header={<TopBar title="Lesson" />}><Gap /><EmptyState title="This lesson isn’t available" copy="It may have been unpublished by your teacher." /></Screen>;

  const done = completed.includes(lesson.id);
  const videoId = lesson.type === "video" ? youtubeId(lesson.url) : null;
  const prev = lessons[position - 1];
  const next = lessons[position + 1];

  const completeAndContinue = () => {
    if (!done) {
      toggle(lesson.id);
      success();
    }
    if (next) go(next);
    else close();
  };

  return (
    <Screen
      glow={accent.soft}
      edges={["top"]}
      header={
        <View>
          <TopBar
            backIcon="x"
            onBack={close}
            title={lesson.unit}
            subtitle={`Lesson ${position + 1} of ${lessons.length}`}
            transparent
            right={<IconButton name="edit-3" label="Private notes" onPress={() => setNotesOpen(true)} color={c.accent} />}
          />
          <View style={{ flexDirection: "row", gap: 3, paddingHorizontal: space.xl, paddingBottom: space.sm }}>
            {lessons.map((l, i) => (
              <View key={l.id} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i === position ? c.text : completed.includes(l.id) ? accent.accent : "rgba(255,255,255,0.1)" }} />
            ))}
          </View>
        </View>
      }
      footer={
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.sm }}>
          <IconButton name="arrow-left" label={prev ? `Previous: ${prev.title}` : "No previous lesson"} onPress={() => prev && go(prev)} color={prev ? c.text : c.faint} />
          <View style={{ flex: 1 }}>
            <Button
              label={done ? (next ? "Next lesson" : "Back to course") : next ? "Complete & continue" : "Complete course"}
              icon={done ? undefined : "check"}
              iconRight={done ? "arrow-right" : undefined}
              onPress={completeAndContinue}
            />
          </View>
          <IconButton name="arrow-right" label={next ? `Next: ${next.title}` : "No next lesson"} onPress={() => next && go(next)} color={next ? c.text : c.faint} />
        </View>
      }
    >
      <Animated.View key={lesson.id} entering={FadeIn.duration(300)} style={{ paddingTop: space.lg, gap: space.md }}>
        <View style={{ flexDirection: "row", gap: space.sm, alignItems: "center", flexWrap: "wrap" }}>
          <Chip label={lesson.type} color={accent.accent} icon={lessonIcon[lesson.type]} />
          {lesson.duration ? <Chip label={lesson.duration} icon="clock" /> : null}
          {done ? <Chip label="Completed" tone="success" icon="check" /> : null}
        </View>
        <Txt variant="display">{lesson.title}</Txt>
      </Animated.View>
      <Gap size={space.xl} />
      {videoId ? (
        <View style={{ borderRadius: radius.lg, overflow: "hidden", borderWidth: 1, borderColor: c.line }}>
          <YouTube id={videoId} title={lesson.title} />
        </View>
      ) : null}
      {videoId ? <Gap size={space.xl} /> : null}
      <View style={{ gap: space.xl }}>
        {lesson.content.body ? (
          <Txt style={{ fontSize: 17.5, lineHeight: 30, color: "#E4E0D6" }} selectable>{lesson.content.body}</Txt>
        ) : lesson.type !== "quiz" ? (
          <Txt muted>Your teacher hasn’t added lesson notes yet. Return here soon for more guidance.</Txt>
        ) : null}
        {lesson.type === "quiz" ? <Quiz key={lesson.id} lesson={lesson} /> : null}
        {lesson.url && (lesson.type === "resource" || (lesson.type === "video" && !videoId) || lesson.type === "practice" || lesson.type === "reading") ? (
          <Card onPress={() => void WebBrowser.openBrowserAsync(lesson.url)} accessibilityLabel={lesson.content.linkLabel || "Open course resource"}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
              <IconTile name={lesson.type === "video" ? "play" : "external-link"} color={accent.accent} />
              <View style={{ flex: 1 }}>
                <Txt variant="bodyStrong">{lesson.content.linkLabel || (lesson.type === "video" ? "Watch video" : "Open course resource")}</Txt>
                <Txt variant="caption" faint numberOfLines={1}>{lesson.url}</Txt>
              </View>
              <Feather name="arrow-up-right" size={18} color={c.faint} />
            </View>
          </Card>
        ) : null}
        <Card onPress={() => setNotesOpen(true)} accessibilityLabel="Open private notes">
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
            <IconTile name="edit-3" />
            <View style={{ flex: 1 }}>
              <Txt variant="bodyStrong">Private notes</Txt>
              <Txt variant="small" muted>Reflections and questions, saved on this device.</Txt>
            </View>
            <Feather name="chevron-right" size={18} color={c.faint} />
          </View>
        </Card>
        {done ? <Button label="Mark as not done" kind="ghost" compact icon="rotate-ccw" color={c.muted} onPress={() => toggle(lesson.id)} /> : null}
      </View>
      <Gap size={insets.bottom} />
      {notesOpen ? (
        <Sheet visible onClose={() => setNotesOpen(false)} kicker={lesson.title} title="Private notes">
          <Notes lessonId={lesson.id} />
        </Sheet>
      ) : null}
    </Screen>
  );
}
