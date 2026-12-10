/**
 * Course page acts (scroll-craft): a layered hero, the Arabic title that writes itself
 * in right to left while the frame holds (the page's signature move), a rail of study
 * chapters that slides sideways under vertical scroll, and quiet typographic facts.
 */
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState, type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/components/theme";
import { fonts, radius } from "@/theme";
import { Cue, Pinned, Plane, useCraft } from "./scroll-craft";

const ivory = "#E9EEF0";
const mist = "rgba(233,238,240,0.72)";

function BackButton() {
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="All courses"
      onPress={() => (router.canGoBack() ? router.back() : router.replace("/courses"))}
      style={{ position: "absolute", zIndex: 10, top: insets.top + 14, left: 18, flexDirection: "row", alignItems: "center", gap: 6, height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: "rgba(14,18,21,0.45)", borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(233,238,240,0.25)" }}
    >
      <Feather name="chevron-left" size={17} color={ivory} />
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13.5, color: ivory }}>Courses</Text>
    </Pressable>
  );
}

/**
 * Layered hero. Far: the photograph, slow and slowly pushing in. Middle: the Arabic title
 * as a vast, faint plane. Near: a framed detail that rises faster than the page and
 * passes over the Arabic. The headline sits between, and stays readable throughout.
 */
export function CourseHero({ title, arabic, teacher, plate, detail, cta, onCta }: { title: string; arabic?: string; teacher: string; plate: number; detail: number; cta: string; onCta: () => void }) {
  const { vh, vw } = useCraft();
  const insets = useSafeAreaInsets();
  const h = Math.max(560, Math.min(vh, 900));
  const wide = vw >= 600;
  const frameW = wide ? 230 : 128;
  return (
    <View style={{ height: h, overflow: "hidden", backgroundColor: "#0E1215" }}>
      <Plane rate={0.55} zoom={0.18} range={h} style={StyleSheet.absoluteFill}>
        <Image source={plate} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
      </Plane>
      <LinearGradient colors={["rgba(14,18,21,0.55)", "rgba(14,18,21,0.25)", "rgba(14,18,21,0.96)"]} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
      {arabic ? (
        <Plane rate={0.3} range={h} pointerEvents="none" style={{ position: "absolute", top: insets.top + h * 0.1, right: -12, left: 0, alignItems: "flex-end" }}>
          <Text numberOfLines={1} style={{ fontFamily: fonts.arabic, fontSize: wide ? 150 : 92, lineHeight: wide ? 230 : 150, color: "rgba(233,238,240,0.13)", writingDirection: "rtl" }}>{arabic}</Text>
        </Plane>
      ) : null}
      <Plane rate={-0.32} range={h} pointerEvents="none" style={{ position: "absolute", top: insets.top + h * (wide ? 0.2 : 0.24), right: wide ? 44 : 22, width: frameW, height: frameW * 1.28, borderRadius: 6, overflow: "hidden", borderWidth: 1, borderColor: "rgba(233,238,240,0.35)", ...Platform.select({ web: { boxShadow: "0 30px 60px rgba(0,0,0,0.55)" } as object, default: { shadowColor: "#000", shadowOpacity: 0.5, shadowRadius: 30, shadowOffset: { width: 0, height: 20 } } }) }}>
        <Image source={detail} style={StyleSheet.absoluteFill} contentFit="cover" />
      </Plane>
      <Plane rate={0.12} fade={[0.2, 0.62]} range={h} style={{ position: "absolute", left: 22, right: 22, bottom: 40, gap: 14, maxWidth: 560 }}>
        <Text style={{ fontFamily: fonts.display, fontSize: wide ? 72 : 50, lineHeight: wide ? 76 : 54, letterSpacing: wide ? -2 : -1.2, color: ivory }}>{title}</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 16.5, lineHeight: 25, color: mist }}>A course with {teacher}.</Text>
        <Pressable accessibilityRole="button" onPress={onCta} style={{ alignSelf: "flex-start", marginTop: 10, flexDirection: "row", alignItems: "center", gap: 10, height: 50, paddingHorizontal: 22, borderRadius: 25, backgroundColor: "#D7E0E4" }}>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: "#1B2226" }}>{cta}</Text>
          <Feather name="arrow-down" size={16} color="#1B2226" />
        </Pressable>
      </Plane>
      <BackButton />
    </View>
  );
}

/** Reveals its child from the right edge leftwards, the way Arabic is written. */
function InkIn({ progress, from, to, children }: { progress: SharedValue<number>; from: number; to: number; children: ReactNode }) {
  const [w, setW] = useState(0);
  const mask = useAnimatedStyle(() => ({ width: interpolate(progress.value, [from, to], [0, w], Extrapolation.CLAMP) }));
  const rule = useAnimatedStyle(() => ({ transform: [{ scaleX: interpolate(progress.value, [from + 0.05, to + 0.08], [0, 1], Extrapolation.CLAMP) }] }));
  return (
    <View style={{ alignItems: "center" }}>
      <View style={{ position: "absolute", opacity: 0 }} pointerEvents="none" onLayout={(e) => setW(Math.ceil(e.nativeEvent.layout.width))}>{children}</View>
      <View style={{ width: w || undefined, alignItems: "flex-end" }}>
        <Animated.View style={[{ overflow: "hidden", alignItems: "flex-end" }, w ? mask : null]}>
          <View style={{ width: w || undefined }}>{children}</View>
        </Animated.View>
      </View>
      <Animated.View style={[{ height: 1, width: Math.max(120, w * 0.6), marginTop: 6, backgroundColor: "rgba(173,191,202,0.55)", transformOrigin: "right" } as object, rule]} />
    </View>
  );
}

/** Signature act: the frame holds while the Arabic title is inked in and three lines pass. */
export function InkAct({ arabic, lines }: { arabic: string; lines: [string, string, string] }) {
  const c = useColors();
  const { vh } = useCraft();
  return (
    <Pinned span={2.4} height={Math.min(vh, 860)}>
      {(p, still) => (
        <View style={{ flex: still ? undefined : 1, paddingVertical: still ? 96 : 0, justifyContent: "center", alignItems: "center", paddingHorizontal: 24, gap: 40 }}>
          <InkIn progress={p} from={0.02} to={0.42}>
            <Text style={{ fontFamily: fonts.arabic, fontSize: 64, lineHeight: 120, color: c.text, writingDirection: "rtl", paddingHorizontal: 8 }}>{arabic}</Text>
          </InkIn>
          <View style={{ height: 96, alignSelf: "stretch", alignItems: "center" }}>
            {still ? (
              <View style={{ gap: 12 }}>{lines.map((l) => <Text key={l} style={lineStyle(c.text)}>{l}</Text>)}</View>
            ) : (
              <>
                <Cue progress={p} from={0.12} to={0.46} style={StyleSheet.absoluteFill}><Text style={lineStyle(c.text)}>{lines[0]}</Text></Cue>
                <Cue progress={p} from={0.42} to={0.74} style={StyleSheet.absoluteFill}><Text style={lineStyle(c.text)}>{lines[1]}</Text></Cue>
                <Cue progress={p} from={0.7} style={StyleSheet.absoluteFill}><Text style={lineStyle(c.text)}>{lines[2]}</Text></Cue>
              </>
            )}
          </View>
        </View>
      )}
    </Pinned>
  );
}

const lineStyle = (color: string) => ({ fontFamily: fonts.displayItalic, fontSize: 26, lineHeight: 34, color, textAlign: "center" as const, maxWidth: 520, alignSelf: "center" as const });

/** Study chapters on a rail that travels sideways while the visitor scrolls down. */
export function StudyRail({ intro, topics }: { intro: string; topics: { label: string; title: string; copy: string }[] }) {
  const c = useColors();
  const { vw, vh } = useCraft();
  const stageH = Math.min(vh, 820);
  return (
    <Pinned span={topics.length * 0.9 + 0.6} height={stageH}>
      {(p, still) => <RailStage p={p} still={still} intro={intro} topics={topics} vw={vw} c={c} />}
    </Pinned>
  );
}

function RailStage({ p, still, intro, topics, vw, c }: { p: SharedValue<number>; still: boolean; intro: string; topics: { label: string; title: string; copy: string }[]; vw: number; c: ReturnType<typeof useColors> }) {
  const panel = vw >= 700 ? Math.round((vw - 60) * 0.62) : vw - 44;
  const travel = (topics.length - 1) * (panel + 16);
  const rail = useAnimatedStyle(() => ({ transform: [{ translateX: -interpolate(p.value, [0.12, 0.92], [0, travel], Extrapolation.CLAMP) }] }));
  const head = (
    <View style={{ paddingHorizontal: 22, gap: 10, maxWidth: 600 }}>
      <Text style={{ fontFamily: fonts.display, fontSize: 40, lineHeight: 44, letterSpacing: -0.8, color: c.text }}>
        What you’ll <Text style={{ fontFamily: fonts.displayItalic, color: c.accent }}>study.</Text>
      </Text>
      <Text style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: c.muted }}>{intro}</Text>
    </View>
  );
  const card = (t: { label: string; title: string; copy: string }, i: number) => (
    <View key={t.title} style={{ width: still ? undefined : panel, minHeight: 260, borderRadius: radius.xl, padding: 28, justifyContent: "flex-end", gap: 12, backgroundColor: c.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: c.lineStrong, overflow: "hidden" }}>
      <Text style={{ position: "absolute", top: -18, right: 18, fontFamily: fonts.display, fontSize: 170, lineHeight: 200, color: c.scheme === "light" ? "rgba(27,34,38,0.06)" : "rgba(233,238,240,0.06)" }}>{i + 1}</Text>
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, letterSpacing: 1.6, color: c.accent }}>{t.label}</Text>
      <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 35, color: c.text }}>{t.title}</Text>
      <Text style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: c.muted, maxWidth: 440 }}>{t.copy}</Text>
    </View>
  );
  if (still) return <View style={{ gap: 28, paddingVertical: 64 }}>{head}<View style={{ paddingHorizontal: 22, gap: 16 }}>{topics.map(card)}</View></View>;
  return (
    <View style={{ flex: 1, justifyContent: "center", gap: 36 }}>
      {head}
      <Animated.View style={[{ flexDirection: "row", gap: 16, paddingHorizontal: 22 }, rail]}>{topics.map(card)}</Animated.View>
      <View style={{ flexDirection: "row", gap: 6, paddingHorizontal: 22 }}>
        {topics.map((t, i) => <RailDot key={t.title} p={p} i={i} n={topics.length} color={c.accent} />)}
      </View>
    </View>
  );
}

function RailDot({ p, i, n, color }: { p: SharedValue<number>; i: number; n: number; color: string }) {
  const style = useAnimatedStyle(() => {
    const pos = interpolate(p.value, [0.12, 0.92], [0, n - 1], Extrapolation.CLAMP);
    const on = Math.max(0, 1 - Math.abs(pos - i));
    return { width: 6 + on * 16, opacity: 0.3 + on * 0.7 };
  });
  return <Animated.View style={[{ height: 6, borderRadius: 3, backgroundColor: color }, style]} />;
}

/** Plain facts, set as type rather than boxed into cards. */
export function Facts({ items, teacher }: { items: { label: string; value: string }[]; teacher: string }) {
  const c = useColors();
  return (
    <View style={{ paddingHorizontal: 22, paddingVertical: 72, gap: 28 }}>
      {items.map((f) => (
        <View key={f.label} style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.lineStrong, paddingTop: 16, gap: 16 }}>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 14, color: c.muted }}>{f.label}</Text>
          <Text style={{ fontFamily: fonts.display, fontSize: 38, lineHeight: 44, letterSpacing: -0.6, color: c.text }}>{f.value}</Text>
        </View>
      ))}
      <Text style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: c.muted }}>
        Taught live by <Text style={{ fontFamily: fonts.bodyBold, color: c.text }}>{teacher}</Text>.
      </Text>
    </View>
  );
}

