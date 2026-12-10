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
import { Button, Card, EmptyState, ErrorState, Field, Gap, IconButton, IconTile, Loading, Notice, Screen, Segmented, TopBar, Txt, success, tap } from "@/components/ui";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { lessonIcon } from "@/features/course-progress";
import { LessonVideo } from "@/components/lesson-video";
import { readJson, writeJson } from "@/lib/storage";
import { useLessonNote, useProgress } from "@/features/progress";
import { errorMessage } from "@/lib/api";
import { youtubeId } from "@/lib/format";
import { useAuth } from "@/providers/auth";
import { accentFor, fonts, palette, radius, space } from "@/theme";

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

function useVideoPosition(userId: string | undefined, lessonId: number) {
  const key = `al-raajih:videopos:${userId ?? "anon"}:${lessonId}`;
  const [start, setStart] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    void readJson<{ t: number; d: number } | null>(key, null).then((v) => live && setStart(v && v.d && v.t < v.d - 15 ? v.t : 0));
    return () => {
      live = false;
    };
  }, [key]);
  return {
    start,
    save: (t: number, d: number) => void writeJson(key, { t, d }),
    clear: () => void writeJson(key, null),
  };
}

type PlayerTab = "overview" | "lessons" | "notes";

function UpNext({ next, onPlay, onCancel }: { next: CourseLesson; onPlay: () => void; onCancel: () => void }) {
  const [left, setLeft] = useState(6);
  useEffect(() => {
    if (left <= 0) {
      onPlay();
      return;
    }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);
  return (
    <Animated.View entering={FadeIn.duration(250)} style={{ position: "absolute", inset: 0, backgroundColor: "rgba(7,10,18,0.88)", alignItems: "center", justifyContent: "center", padding: space.xl, gap: space.sm }}>
      <Txt variant="kicker" accent>Up next · {left}s</Txt>
      <Txt variant="heading" center numberOfLines={2} color={palette.ivory}>{next.title}</Txt>
      <View style={{ flexDirection: "row", gap: space.sm, marginTop: space.sm }}>
        <Button label="Cancel" kind="secondary" compact onPress={onCancel} />
        <Button label="Play now" icon="play" compact onPress={onPlay} />
      </View>
    </Animated.View>
  );
}

function LessonList({ lessons, currentId, completed, onOpen }: { lessons: CourseLesson[]; currentId: number; completed: number[]; onOpen: (l: CourseLesson) => void }) {
  const c = useColors();
  return (
    <View style={{ gap: 2 }}>
      {lessons.map((l, i) => {
        const current = l.id === currentId;
        const done = completed.includes(l.id);
        const newUnit = i === 0 || lessons[i - 1].unit !== l.unit;
        return (
          <View key={l.id}>
            {newUnit ? <Txt variant="kicker" faint style={{ marginTop: i ? space.lg : 0, marginBottom: space.sm }}>{l.unit || "Lessons"}</Txt> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: current }}
              accessibilityLabel={`Lesson ${i + 1}: ${l.title}${done ? ", completed" : ""}`}
              onPress={() => { if (!current) { tap(); onOpen(l); } }}
              style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: 12, paddingHorizontal: space.md, borderRadius: radius.lg, backgroundColor: current ? c.accentSoft : pressed ? c.raised : "transparent", borderWidth: 1, borderColor: current ? "rgba(173,191,202,0.35)" : "transparent" }]}
            >
              <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: done ? c.success : current ? c.accent : "transparent", borderWidth: done || current ? 0 : 1, borderColor: c.lineStrong }}>
                {done ? <Feather name="check" size={15} color={palette.goldInk} /> : current ? <Feather name="play" size={13} color={palette.goldInk} style={{ marginLeft: 2 }} /> : <Txt variant="caption" muted style={{ fontFamily: fonts.bodyBold }}>{i + 1}</Txt>}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt variant="bodyStrong" numberOfLines={2} color={current ? c.text : done ? c.muted : c.text}>{l.title}</Txt>
                <Txt variant="caption" faint>{[l.type.charAt(0).toUpperCase() + l.type.slice(1), l.duration].filter(Boolean).join(" · ")}</Txt>
              </View>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

export default function LessonScreen() {
  const { courseId, lessonId, autoplay } = useLocalSearchParams<{ courseId: CourseId; lessonId: string; autoplay?: string }>();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const params = { courseId };
  const query = useListLessons(params, { query: { queryKey: getListLessonsQueryKey(params) } });
  const { user } = useAuth();
  const lessons = query.data ?? [];
  const position = lessons.findIndex((l) => String(l.id) === lessonId);
  const lesson = lessons[position];
  const { completed, toggle } = useProgress(user?.id, courseId);
  const [tab, setTab] = useState<PlayerTab>("overview");
  const [ended, setEnded] = useState(false);
  const accent = accentFor(courseId);
  const video = useVideoPosition(user?.id, Number(lessonId));

  const go = (target: CourseLesson, play = false) =>
    router.replace({ pathname: "/learn/[courseId]/[lessonId]", params: { courseId, lessonId: String(target.id), ...(play ? { autoplay: "1" } : {}) } });
  const close = () => (router.canGoBack() ? router.back() : router.replace({ pathname: "/learn/[courseId]", params: { courseId } }));

  if (query.isLoading) return <Screen header={<TopBar title="Lesson" />}><Loading label="Opening lesson…" /></Screen>;
  if (query.error) return <Screen header={<TopBar title="Lesson" />}><Gap /><ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} /></Screen>;
  if (!lesson) return <Screen header={<TopBar title="Lesson" />}><Gap /><EmptyState title="This lesson isn’t available" copy="It may have been unpublished by your teacher." /></Screen>;

  const done = completed.includes(lesson.id);
  const videoId = lesson.type === "video" ? youtubeId(lesson.url) : null;
  const prev = lessons[position - 1];
  const next = lessons[position + 1];

  const markDone = () => {
    if (!completed.includes(lesson.id)) {
      toggle(lesson.id);
      success();
    }
  };
  const completeAndContinue = () => {
    markDone();
    if (next) go(next, true);
    else close();
  };
  const meta = [lesson.type.charAt(0).toUpperCase() + lesson.type.slice(1), lesson.duration].filter(Boolean).join(" · ");

  return (
    <Screen
      glow={accent.soft}
      edges={["top"]}
      header={
        <View>
          <TopBar backIcon="x" onBack={close} title={lesson.unit} subtitle={`Lesson ${position + 1} of ${lessons.length}`} transparent />
          <View style={{ flexDirection: "row", gap: 3, paddingHorizontal: space.xl, paddingBottom: space.md }}>
            {lessons.map((l, i) => (
              <View key={l.id} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i === position ? c.text : completed.includes(l.id) ? accent.accent : "rgba(255,255,255,0.1)" }} />
            ))}
          </View>
          {videoId && video.start !== null ? (
            <View>
              <LessonVideo
                key={lesson.id}
                id={videoId}
                title={lesson.title}
                autoplay={autoplay === "1"}
                start={video.start}
                onProgress={(t, d) => video.save(t, d)}
                onEnded={() => {
                  video.clear();
                  markDone();
                  if (next) setEnded(true);
                }}
              />
              {ended && next ? <UpNext next={next} onPlay={() => go(next, true)} onCancel={() => setEnded(false)} /> : null}
            </View>
          ) : null}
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
      <Animated.View key={lesson.id} entering={FadeIn.duration(300)} style={{ paddingTop: videoId ? space.lg : space.sm, gap: 6 }}>
        <Txt variant="title" style={{ fontSize: 24, lineHeight: 30 }}>{lesson.title}</Txt>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Feather name={lessonIcon[lesson.type]} size={13} color={accent.accent} />
          <Txt variant="small" faint>{meta}</Txt>
          {done ? <Txt variant="small" color={c.success}>· Completed</Txt> : null}
        </View>
      </Animated.View>
      <Gap size={space.lg} />
      <Segmented
        scroll={false}
        value={tab}
        onChange={setTab}
        options={[
          { value: "overview", label: "Overview" },
          { value: "lessons", label: `Lessons · ${lessons.length}` },
          { value: "notes", label: "Notes" },
        ]}
      />
      <Gap size={space.xl} />
      {tab === "overview" ? (
        <View style={{ gap: space.xl }}>
          {lesson.content.body ? (
            <Txt style={{ fontSize: 17, lineHeight: 29, color: "#E4E0D6" }} selectable>{lesson.content.body}</Txt>
          ) : lesson.type !== "quiz" ? (
            <Txt muted>Your teacher hasn’t added lesson notes yet.</Txt>
          ) : null}
          {lesson.type === "quiz" ? <Quiz key={lesson.id} lesson={lesson} /> : null}
          {lesson.url && (lesson.type === "resource" || (lesson.type === "video" && !videoId) || lesson.type === "practice" || lesson.type === "reading") ? (
            <Card onPress={() => void WebBrowser.openBrowserAsync(lesson.url)} accessibilityLabel={lesson.content.linkLabel || "Open course resource"}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
                <IconTile name={lesson.type === "video" ? "play" : "book-open"} color={accent.accent} />
                <View style={{ flex: 1 }}>
                  <Txt variant="bodyStrong">{lesson.content.linkLabel || (lesson.type === "video" ? "Watch video" : "Open lesson material")}</Txt>
                  <Txt variant="caption" faint numberOfLines={1}>Opens inside the app</Txt>
                </View>
                <Feather name="chevron-right" size={18} color={c.faint} />
              </View>
            </Card>
          ) : null}
          {done ? <Button label="Mark as not done" kind="ghost" compact icon="rotate-ccw" color={c.muted} onPress={() => toggle(lesson.id)} /> : null}
        </View>
      ) : tab === "lessons" ? (
        <LessonList lessons={lessons} currentId={lesson.id} completed={completed} onOpen={(l) => go(l)} />
      ) : (
        <Notes lessonId={lesson.id} />
      )}
      <Gap size={insets.bottom} />
    </Screen>
  );
}
