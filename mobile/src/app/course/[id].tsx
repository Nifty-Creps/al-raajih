import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  getListPreviewLessonsQueryKey,
  getListStudentCoursesQueryKey,
  useListPreviewLessons,
  useListStudentCourses,
  type CourseId,
  type CourseLesson,
} from "@workspace/api-client-react";
import { ToneProvider, useColors } from "@/components/theme";
import { Ambient, Button, EmptyState, ErrorState, IconButton, Skeleton, Txt, tap } from "@/components/ui";
import { CheckoutSheet } from "@/features/checkout";
import { kindLabel, LessonUnits, pad2 } from "@/features/course-page";
import { errorMessage } from "@/lib/api";
import { images, publicCourses } from "@/lib/content";
import { useAuth } from "@/providers/auth";
import { accentFor, fonts, palette, radius, space } from "@/theme";

const MAX = 760;

/**
 * A course as a visitor sees it: the same page learners get, with the opening lessons free to
 * watch and the rest locked behind "Unlock full course" (checkout sheet).
 */
function CoursePreview({ id }: { id: CourseId }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const course = publicCourses.find((p) => p.id === id)!;
  const accent = accentFor(id);
  const query = useListPreviewLessons(id, { query: { queryKey: getListPreviewLessonsQueryKey(id) } });
  const lessons = query.data ?? [];
  const free = lessons.filter((l) => !l.locked);
  const first = free[0];
  const firstPosition = first ? lessons.findIndex((l) => l.id === first.id) + 1 : 0;
  const [checkout, setCheckout] = useState(false);
  const lockedIds = new Set(lessons.filter((l) => l.locked).map((l) => l.id));

  const play = (lesson: CourseLesson) => {
    if (lockedIds.has(lesson.id)) {
      tap();
      setCheckout(true);
      return;
    }
    router.push({ pathname: "/preview/[courseId]/[lessonId]", params: { courseId: id, lessonId: String(lesson.id) } });
  };
  const unlockLabel = course.fee ? `Unlock full course · ${course.fee}` : "Unlock full course";
  const fade = ["rgba(7,9,13,0.45)", "rgba(7,9,13,0.1)", "rgba(7,10,18,0.7)", "rgba(7,10,18,0.97)"] as const;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Ambient />
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 130 }}>
        {/* Hero */}
        <View style={{ height: 460 + insets.top, backgroundColor: palette.ink }}>
          <Image source={images.covers[id]} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
          <LinearGradient colors={fade} locations={[0, 0.3, 0.7, 1]} style={StyleSheet.absoluteFill} />
          <View style={{ position: "absolute", top: insets.top + space.sm, left: space.lg, right: space.lg, flexDirection: "row", justifyContent: "space-between" }}>
            <IconButton name="chevron-left" label="Back" solid onPress={() => (router.canGoBack() ? router.back() : router.replace("/courses"))} />
          </View>
          <View style={{ position: "absolute", left: 0, right: 0, bottom: 64, alignItems: "center" }}>
            <View style={{ width: "100%", maxWidth: MAX, paddingHorizontal: space.xl, gap: 10 }}>
              <Txt variant="caption" color={palette.mist} style={{ fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 1.6 }}>
                COURSE {course.number}{lessons.length ? ` · ${lessons.length} LESSONS` : ""}{free.length ? ` · ${free.length} FREE` : ""}
              </Txt>
              {course.arabic ? <Txt color={palette.ivory} style={{ fontFamily: fonts.arabic, fontSize: 40, lineHeight: 64, textAlign: "left" }}>{course.arabic}</Txt> : null}
              <Txt variant="hero" color={palette.ivory} style={{ fontSize: 40, lineHeight: 44 }}>{course.title}</Txt>
              {course.blurb ? <Txt variant="small" color={palette.mist}>{course.blurb}</Txt> : null}
              <Txt variant="caption" color={palette.fog}>With {course.teacher}</Txt>
            </View>
          </View>
        </View>

        <View style={{ width: "100%", maxWidth: MAX, alignSelf: "center" }}>
          {/* Free-preview card */}
          <View style={{ paddingHorizontal: space.xl, marginTop: -44, paddingBottom: space.xl }}>
            <Animated.View entering={FadeInDown.duration(420)} style={{ borderRadius: radius.xl, backgroundColor: c.solid, borderWidth: 1, borderColor: c.line, padding: space.xl, gap: space.lg, shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 8 }}>
              <View style={{ gap: 6 }}>
                <Txt variant="caption" color={accent.deep} style={{ fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 1.4 }}>
                  {first ? `FREE PREVIEW · LESSON ${pad2(firstPosition)}` : "COMING SOON"}
                </Txt>
                <Txt variant="title" numberOfLines={2} style={{ fontSize: 21, lineHeight: 27 }}>{first ? first.title : "Lessons are being recorded"}</Txt>
                <Txt variant="small" faint>
                  {first
                    ? `${kindLabel(first.type)}${first.duration ? ` · ${first.duration}` : ""} · ${free.length === 1 ? "1 lesson" : `${free.length} lessons`} free, no account needed`
                    : "Unlock now and every lesson appears here as it’s published."}
                </Txt>
              </View>
              {first ? <Button label="Watch free lesson" icon="play" onPress={() => play(first)} /> : null}
              <Button label={unlockLabel} kind={first ? "secondary" : "primary"} icon="unlock" onPress={() => { tap(); setCheckout(true); }} />
            </Animated.View>
          </View>

          {/* Lessons */}
          <View style={{ paddingHorizontal: space.xl, gap: space.lg }}>
            <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
              <Txt variant="heading">What you’ll study</Txt>
              {lessons.length ? <Txt variant="caption" faint>{free.length} free · {lessons.length - free.length} with full access</Txt> : null}
            </View>
            {query.isLoading ? (
              <View style={{ gap: space.sm }}><Skeleton height={64} /><Skeleton height={64} /><Skeleton height={64} /></View>
            ) : query.error ? (
              <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />
            ) : !lessons.length ? (
              <EmptyState icon="book" title="Lessons on their way" copy="The teacher is preparing the first unit. Unlock the course or ask us about dates." />
            ) : (
              <LessonUnits lessons={lessons} completed={[]} accent={accent.accent} onOpen={play} isLocked={(l) => lockedIds.has(l.id)} isFree={(l) => !lockedIds.has(l.id)} />
            )}
          </View>
        </View>
      </ScrollView>

      {/* Unlock bar */}
      <Animated.View entering={FadeInUp.duration(420).delay(200)} pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: Math.max(insets.bottom, 10) + 8, alignItems: "center", paddingHorizontal: space.xl }}>
        <View style={{ width: "100%", maxWidth: MAX - 2 * space.xl, flexDirection: "row", alignItems: "center", gap: space.md, padding: 8, paddingLeft: space.xl, borderRadius: 32, backgroundColor: "#1B1B1B", shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 22, shadowOffset: { width: 0, height: 10 }, elevation: 12 }}>
          <Feather name="lock" size={15} color="rgba(214,224,230,0.6)" />
          <View style={{ flex: 1 }}>
            <Txt variant="caption" color="rgba(214,224,230,0.6)" style={{ fontFamily: fonts.monoMedium, fontSize: 9, letterSpacing: 1.2 }}>FULL COURSE</Txt>
            <Txt variant="bodyStrong" color="#E6EDF1" numberOfLines={1}>{course.fee ? `${course.fee} · one-time` : "Fee on request"}</Txt>
          </View>
          <Button label="Unlock" compact color="#ADBFCA" textColor="#161A1C" onPress={() => { tap(); setCheckout(true); }} />
        </View>
      </Animated.View>

      {checkout ? <CheckoutSheet courseId={id} lessonCount={lessons.length} onClose={() => setCheckout(false)} /> : null}
    </View>
  );
}

export default function CourseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useColors();
  const { user } = useAuth();
  const mine = useListStudentCourses({ query: { queryKey: getListStudentCoursesQueryKey(), enabled: user?.role === "student" } });
  const known = publicCourses.find((p) => p.id === id);
  // Learners who already have the course get their own (unlocked) page.
  if (known && mine.data?.some((m) => m.id === id)) return <Redirect href={{ pathname: "/learn/[courseId]", params: { courseId: id } }} />;
  if (known) return <CoursePreview id={known.id} />;
  return (
    <ToneProvider tone="night">
      <View style={{ flex: 1, backgroundColor: c.bg, alignItems: "center", justifyContent: "center", padding: space.xl, gap: space.lg }}>
        <Txt variant="title" center>We couldn’t find that course.</Txt>
        <Button label="See all courses" onPress={() => router.replace("/courses")} />
      </View>
    </ToneProvider>
  );
}
