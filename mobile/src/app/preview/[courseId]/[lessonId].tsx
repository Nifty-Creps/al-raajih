import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { getListPreviewLessonsQueryKey, useListPreviewLessons, type CourseId } from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, EmptyState, ErrorState, Gap, Loading, Screen, TopBar, Txt, tap } from "@/components/ui";
import { LessonVideo } from "@/components/lesson-video";
import { CheckoutSheet } from "@/features/checkout";
import { kindLabel, LessonUnits } from "@/features/course-page";
import { lessonIcon } from "@/features/course-progress";
import { errorMessage } from "@/lib/api";
import { publicCourses } from "@/lib/content";
import { youtubeId } from "@/lib/format";
import { accentFor, fonts, radius, space } from "@/theme";

/** A free preview lesson, open to everyone. Locked lessons send the visitor to checkout. */
export default function PreviewLessonScreen() {
  const { courseId, lessonId } = useLocalSearchParams<{ courseId: CourseId; lessonId: string }>();
  const c = useColors();
  const course = publicCourses.find((p) => p.id === courseId);
  const accent = accentFor(courseId);
  const query = useListPreviewLessons(courseId, { query: { queryKey: getListPreviewLessonsQueryKey(courseId) } });
  const lessons = query.data ?? [];
  const position = lessons.findIndex((l) => String(l.id) === lessonId);
  const lesson = lessons[position];
  const [checkout, setCheckout] = useState(false);
  const close = () => (router.canGoBack() ? router.back() : router.replace({ pathname: "/course/[id]", params: { id: courseId } }));
  const lockedIds = new Set(lessons.filter((l) => l.locked).map((l) => l.id));

  if (query.isLoading) return <Screen header={<TopBar title="Free lesson" />}><Loading label="Opening lesson…" /></Screen>;
  if (query.error) return <Screen header={<TopBar title="Free lesson" />}><Gap /><ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} /></Screen>;
  if (!lesson || lesson.locked) {
    return (
      <Screen header={<TopBar title={course?.title ?? "Lesson"} onBack={close} />}>
        <Gap />
        <EmptyState icon="lock" title="This lesson is part of the full course" copy="Unlock the course to watch every lesson." action={<Button label="Unlock full course" icon="unlock" compact onPress={() => setCheckout(true)} />} />
        {checkout ? <CheckoutSheet courseId={courseId} lessonCount={lessons.length} onClose={() => setCheckout(false)} /> : null}
      </Screen>
    );
  }

  const videoId = lesson.type === "video" ? youtubeId(lesson.url) : null;
  const nextFree = lessons.slice(position + 1).find((l) => !l.locked);
  const open = (id: number) => router.replace({ pathname: "/preview/[courseId]/[lessonId]", params: { courseId, lessonId: String(id) } });

  return (
    <Screen
      glow={accent.soft}
      edges={["top"]}
      header={
        <View>
          <TopBar backIcon="x" onBack={close} title={course?.title ?? lesson.unit} subtitle={`Free lesson · ${position + 1} of ${lessons.length}`} transparent />
          {videoId ? <LessonVideo key={lesson.id} id={videoId} title={lesson.title} /> : null}
        </View>
      }
    >
      <Animated.View key={lesson.id} entering={FadeIn.duration(300)} style={{ paddingTop: videoId ? space.lg : space.sm, gap: 6 }}>
        <Txt variant="title" style={{ fontSize: 24, lineHeight: 30 }}>{lesson.title}</Txt>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Feather name={lessonIcon[lesson.type]} size={13} color={accent.accent} />
          <Txt variant="small" faint>{[kindLabel(lesson.type), lesson.duration, lesson.unit].filter(Boolean).join(" · ")}</Txt>
        </View>
      </Animated.View>
      {lesson.content.body ? (
        <>
          <Gap size={space.lg} />
          <Txt style={{ fontSize: 17, lineHeight: 29, color: c.text }} selectable>{lesson.content.body}</Txt>
        </>
      ) : null}

      <Gap size={space.xl} />
      {nextFree ? (
        <Button label={`Next free lesson: ${nextFree.title}`} iconRight="arrow-right" kind="secondary" onPress={() => { tap(); open(nextFree.id); }} />
      ) : null}

      {/* Keep going: the rest of the course */}
      <Gap size={space.lg} />
      <View style={{ borderRadius: radius.xl, padding: space.xl, gap: space.md, backgroundColor: c.solid, borderWidth: 1, borderColor: c.line }}>
        <Txt variant="caption" color={accent.deep} style={{ fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 1.4 }}>ENJOYING IT?</Txt>
        <Txt variant="title" style={{ fontSize: 21, lineHeight: 27 }}>Unlock all {lessons.length} lessons</Txt>
        <Txt variant="small" muted>Live classes, your teacher on messages, and every unit of {course?.title}.</Txt>
        <Button label={course?.fee ? `Unlock full course · ${course.fee}` : "Unlock full course"} icon="unlock" onPress={() => { tap(); setCheckout(true); }} />
      </View>

      <Gap size={space.xl} />
      <Txt variant="heading">All lessons</Txt>
      <Gap size={space.md} />
      <LessonUnits lessons={lessons} completed={[]} nextId={lesson.id} accent={accent.accent} onOpen={(l) => (lockedIds.has(l.id) ? setCheckout(true) : open(l.id))} isLocked={(l) => lockedIds.has(l.id)} isFree={(l) => !lockedIds.has(l.id) && l.id !== lesson.id} />
      <Gap size={space.xxl} />
      {checkout ? <CheckoutSheet courseId={courseId} lessonCount={lessons.length} onClose={() => setCheckout(false)} /> : null}
    </Screen>
  );
}
