import { Feather } from "@expo/vector-icons";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import type { CourseLesson } from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { lessonIcon } from "@/features/course-progress";
import { Txt, tap } from "@/components/ui";
import { fonts, palette, radius, space } from "@/theme";

/** Shared parts of the course page: the learner's (learn/[courseId]) and the visitor's (course/[id]). */

export type CourseTab = "lessons" | "live" | "resources" | "community";

const TABS: { value: CourseTab; label: string }[] = [
  { value: "lessons", label: "Lessons" },
  { value: "live", label: "Live" },
  { value: "resources", label: "Files" },
  { value: "community", label: "Discussion" },
];

export const pad2 = (n: number) => String(n).padStart(2, "0");
export const kindLabel = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/**
 * Lessons grouped into unit cards. Each card has a mono unit number, a Playfair title and a hairline
 * progress rule; rows are numbered, finished ones ticked, and the next one lit in the course colour.
 */
export function LessonUnits({ lessons, completed, nextId, accent, onOpen, isLocked, isFree }: { lessons: CourseLesson[]; completed: number[]; nextId?: number; accent: string; onOpen: (lesson: CourseLesson) => void; isLocked?: (lesson: CourseLesson) => boolean; isFree?: (lesson: CourseLesson) => boolean }) {
  const c = useColors();
  const units = useMemo(() => [...new Set(lessons.map((l) => l.unit))], [lessons]);
  let position = 0;
  return (
    <View style={{ gap: space.lg }}>
      {units.map((unit, unitIndex) => {
        const items = lessons.filter((l) => l.unit === unit);
        const unitDone = items.filter((l) => completed.includes(l.id)).length;
        return (
          <Animated.View key={unit} entering={FadeInDown.duration(380).delay(unitIndex * 60)} style={{ borderRadius: radius.xl, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, overflow: "hidden" }}>
            <View style={{ paddingHorizontal: space.xl, paddingTop: space.xl, paddingBottom: space.lg, gap: 10 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Txt variant="caption" color={c.faint} style={{ fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 1.4 }}>UNIT {pad2(unitIndex + 1)}</Txt>
                <Txt variant="caption" color={unitDone === items.length ? accent : c.faint} style={{ fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 1 }}>{unitDone}/{items.length}</Txt>
              </View>
              <Txt variant="title" style={{ fontSize: 24, lineHeight: 30 }}>{unit}</Txt>
              <View style={{ height: 2, borderRadius: 1, backgroundColor: c.line, overflow: "hidden" }}>
                <View style={{ width: `${items.length ? (unitDone / items.length) * 100 : 0}%`, height: 2, backgroundColor: accent }} />
              </View>
            </View>
            {items.map((lesson) => {
              position += 1;
              const done = completed.includes(lesson.id);
              const isNext = lesson.id === nextId;
              const locked = isLocked?.(lesson) ?? false;
              const free = isFree?.(lesson) ?? false;
              return (
                <Pressable
                  key={lesson.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Lesson ${position}: ${lesson.title}${locked ? ", locked" : free ? ", free" : done ? ", completed" : isNext ? ", up next" : ""}`}
                  onPress={() => { tap(); onOpen(lesson); }}
                  style={({ pressed }) => [
                    { flexDirection: "row", alignItems: "center", gap: space.lg, paddingHorizontal: space.xl, paddingVertical: 15, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line },
                    isNext && { backgroundColor: `${accent}14` },
                    pressed && { backgroundColor: c.raised },
                  ]}
                >
                  {isNext ? <View style={{ position: "absolute", left: 0, top: 10, bottom: 10, width: 3, borderRadius: 2, backgroundColor: accent }} /> : null}
                  <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: done ? accent : "transparent", borderWidth: done ? 0 : 1, borderColor: isNext ? accent : c.lineStrong }}>
                    {locked ? <Feather name="lock" size={13} color={c.faint} /> : done ? <Feather name="check" size={16} color={palette.ink} /> : <Txt variant="caption" color={isNext ? accent : c.muted} style={{ fontFamily: fonts.monoMedium, fontSize: 11 }}>{pad2(position)}</Txt>}
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Txt variant="bodyStrong" numberOfLines={2} color={done || locked ? c.muted : c.text} style={{ fontSize: 15.5 }}>{lesson.title}</Txt>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Feather name={lessonIcon[lesson.type]} size={11} color={c.faint} />
                      <Txt variant="caption" faint>{kindLabel(lesson.type)}{lesson.duration ? ` · ${lesson.duration}` : ""}</Txt>
                      {free ? <Txt variant="caption" color={accent} style={{ fontFamily: fonts.bodyBold }}>· Free</Txt> : isNext ? <Txt variant="caption" color={accent} style={{ fontFamily: fonts.bodyBold }}>· Up next</Txt> : null}
                    </View>
                  </View>
                  {locked ? null : <Feather name={isNext || free ? "play-circle" : "chevron-right"} size={isNext || free ? 22 : 16} color={isNext || free ? accent : c.faint} />}
                </Pressable>
              );
            })}
          </Animated.View>
        );
      })}
    </View>
  );
}

/** Text tabs with a slate underline under the current one; sticks under the hero while scrolling. */
export function UnderlineTabs({ value, onChange, liveCount, accent }: { value: CourseTab; onChange: (t: CourseTab) => void; liveCount?: number; accent: string }) {
  const c = useColors();
  return (
    <View style={{ backgroundColor: c.bg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line, paddingHorizontal: space.xl }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.xl }}>
        {TABS.map((t) => {
          const on = t.value === value;
          return (
            <Pressable key={t.value} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { tap(); onChange(t.value); }} style={{ paddingTop: 16, paddingBottom: 14, flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Txt variant="bodyStrong" color={on ? c.text : c.faint} style={{ fontSize: 15, fontFamily: on ? fonts.bodyBold : fonts.bodyMedium }}>{t.label}</Txt>
              {t.value === "live" && liveCount ? (
                <View style={{ minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5, alignItems: "center", justifyContent: "center", backgroundColor: accent }}>
                  <Txt variant="caption" color={palette.ink} style={{ fontSize: 10.5, fontFamily: fonts.bodyBold }}>{liveCount}</Txt>
                </View>
              ) : null}
              {on ? <View style={{ position: "absolute", left: 0, right: 0, bottom: -StyleSheet.hairlineWidth, height: 2, borderRadius: 1, backgroundColor: c.text }} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

