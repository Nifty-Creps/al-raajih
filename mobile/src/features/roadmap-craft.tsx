/**
 * Study roadmap in the landing page's language: a centred hero, a quiet pathway switch,
 * then the journey itself — one stage per row on a single slate thread that fills as
 * you scroll, each stage lifting in and its marker lighting up as the thread reaches it.
 */
import { readablePad } from "./frame";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { Extrapolation, FadeIn, FadeInDown, interpolate, useAnimatedStyle, useSharedValue, type SharedValue } from "react-native-reanimated";
import { tap } from "@/components/ui";
import { pathways } from "@/lib/content";
import { fonts } from "@/theme";
import { useHero } from "./landing-craft";
import { useCraft } from "./scroll-craft";
import { useSite } from "./visitor";

export type PathKey = keyof typeof pathways;

/** Where on screen the thread "is": a line a little above the middle of the window. */
const LINE = 0.62;

/** Centred page opening in the landing hero's language; extra content (switches, buttons) goes in children. */
export function PageHero({ eyebrow, lead, em, lede, children }: { eyebrow: string; lead: string; em: string; lede: string; children?: React.ReactNode }) {
  const H = useHero();
  const { vw } = useCraft();
  const wide = vw >= 700;
  const size = wide ? Math.min(84, Math.max(56, vw * 0.1)) : Math.min(46, Math.max(36, vw * 0.108));
  return (
    <View style={{ backgroundColor: H.bg, overflow: "hidden", paddingTop: wide ? 80 : 60, paddingBottom: wide ? 64 : 48, paddingHorizontal: wide ? 40 : 24, alignItems: "center" }}>
      <LinearGradient pointerEvents="none" colors={H.glow as unknown as [string, string, string]} locations={[0, 0.3, 0.62]} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 1, backgroundColor: H.hairline }} />
      <Animated.View entering={FadeInDown.duration(600).delay(60)} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ width: 27, height: 1, backgroundColor: H.rule }} />
        <Text style={{ fontFamily: fonts.mono, fontSize: wide ? 10.5 : 9, letterSpacing: wide ? 2.4 : 1.8, color: H.eyebrow }}>{eyebrow}</Text>
      </Animated.View>
      <Animated.View entering={FadeInDown.duration(800).delay(160)} style={{ marginTop: wide ? 28 : 24 }}>
        <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: size, lineHeight: Math.round(size * 1.06), letterSpacing: -size * 0.045, color: H.text, textAlign: "center" }}>
          {lead}
          {"\n"}
          <Text style={{ color: H.slate }}>{em}</Text>
        </Text>
      </Animated.View>
      <Animated.Text entering={FadeInDown.duration(700).delay(300)} style={{ fontFamily: fonts.body, fontSize: wide ? 16 : 14, lineHeight: wide ? 27 : 24, color: H.lede, textAlign: "center", maxWidth: wide ? 460 : 300, marginTop: 20 }}>
        {lede}
      </Animated.Text>
      {children}
    </View>
  );
}

export function RoadmapHero({ pathKey, onPath }: { pathKey: PathKey; onPath: (k: PathKey) => void }) {
  const H = useHero();
  const { vw } = useCraft();
  const wide = vw >= 700;
  return (
    <PageHero eyebrow="STUDY ROADMAP" lead="Your path to" em="excellence." lede="Two pathways, one stage at a time — from the first letters to advanced study.">
      <Animated.View entering={FadeInDown.duration(700).delay(420)} style={{ marginTop: wide ? 40 : 34, flexDirection: "row", borderWidth: 1, borderColor: H.cardLine, backgroundColor: H.card }}>
        {(["quran", "arabic"] as const).map((k) => {
          const on = k === pathKey;
          const path = pathways[k];
          return (
            <Pressable
              key={k}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => {
                tap();
                onPath(k);
              }}
              style={{ paddingVertical: wide ? 14 : 12, paddingHorizontal: wide ? 26 : 18, backgroundColor: on ? H.button : "transparent", alignItems: "center", gap: 3, minWidth: wide ? 180 : 138 }}
            >
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: wide ? 15 : 14, color: on ? H.buttonText : H.text }}>{path.label}</Text>
              <Text style={{ fontFamily: fonts.mono, fontSize: 8.5, letterSpacing: 1.4, color: on ? H.buttonText : H.eyebrow, opacity: on ? 0.75 : 1 }}>{`${String(path.stages.length).padStart(2, "0")} STAGES`}</Text>
            </Pressable>
          );
        })}
      </Animated.View>
    </PageHero>
  );
}

/** The journey: put it straight inside the scroll content so its layout y is its scroll position. */
export function Journey({ pathKey }: { pathKey: PathKey }) {
  const p = useSite();
  const { vw, ww } = useCraft();
  const wide = vw >= 700;
  const path = pathways[pathKey];
  const sectionY = useSharedValue(-1);
  const listY = useSharedValue(0);
  const [listH, setListH] = useState(0);
  return (
    <View onLayout={(e) => (sectionY.value = e.nativeEvent.layout.y)} style={{ paddingHorizontal: readablePad(ww, 920, wide ? 40 : 24), paddingTop: wide ? 72 : 56, paddingBottom: wide ? 40 : 24 }}>
      <Animated.View key={pathKey} entering={FadeIn.duration(400)} style={{ gap: 10, marginBottom: wide ? 44 : 34 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Text style={{ fontFamily: fonts.mono, fontSize: wide ? 10.5 : 9.5, letterSpacing: 2, color: p.accent }}>{path.tag}</Text>
          <View style={{ flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: p.line }} />
          <Text style={{ fontFamily: fonts.arabic, fontSize: wide ? 24 : 20, lineHeight: wide ? 40 : 34, color: p.muted }}>{path.arabic}</Text>
        </View>
        <Text style={{ fontFamily: fonts.display, fontSize: wide ? 48 : 31, lineHeight: wide ? 54 : 36, letterSpacing: wide ? -2.2 : -1.1, color: p.text }}>{path.label}</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: wide ? 16 : 14, lineHeight: wide ? 26 : 22, color: p.muted, maxWidth: 460 }}>{path.description}</Text>
      </Animated.View>
      <View
        key={`list-${pathKey}`}
        onLayout={(e) => {
          listY.value = e.nativeEvent.layout.y;
          setListH(e.nativeEvent.layout.height);
        }}
      >
        <Thread sectionY={sectionY} listY={listY} height={listH} wide={wide} />
        {path.stages.map((s, i) => (
          <StageRow key={s.number} i={i} stage={s} last={i === path.stages.length - 1} sectionY={sectionY} listY={listY} wide={wide} current={pathKey === "quran" && s.number === "04"} />
        ))}
      </View>
    </View>
  );
}

const RAIL = 22; // x of the thread inside the list

function Thread({ sectionY, listY, height, wide }: { sectionY: SharedValue<number>; listY: SharedValue<number>; height: number; wide: boolean }) {
  const p = useSite();
  const { y, vh, still } = useCraft();
  const fill = useAnimatedStyle(() => {
    if (still) return { height };
    const top = sectionY.value + listY.value;
    const h = sectionY.value < 0 ? 0 : interpolate(y.value + vh * LINE - top, [0, height], [0, height], Extrapolation.CLAMP);
    return { height: h };
  });
  const x = wide ? RAIL + 6 : RAIL;
  return (
    <>
      <View pointerEvents="none" style={{ position: "absolute", left: x, top: 8, bottom: 8, width: 1, backgroundColor: p.line }} />
      <Animated.View pointerEvents="none" style={[{ position: "absolute", left: x - 0.5, top: 8, width: 2, backgroundColor: p.accent }, fill]} />
    </>
  );
}

function StageRow({ i, stage, last, sectionY, listY, wide, current }: { i: number; stage: { number: string; title: string; copy: string }; last: boolean; sectionY: SharedValue<number>; listY: SharedValue<number>; wide: boolean; current: boolean }) {
  const p = useSite();
  const { y, vh, still } = useCraft();
  const rowY = useSharedValue(-1);
  // 0 → 1 as the thread reaches this stage.
  const reach = (v: number) => {
    "worklet";
    if (still) return 1;
    if (sectionY.value < 0 || rowY.value < 0) return 0;
    const at = sectionY.value + listY.value + rowY.value;
    return interpolate(v + vh * LINE - at, [-vh * 0.18, 40], [0, 1], Extrapolation.CLAMP);
  };
  const body = useAnimatedStyle(() => {
    const t = reach(y.value);
    return { opacity: 0.28 + t * 0.72, transform: [{ translateY: (1 - t) * 18 }] };
  });
  const dot = useAnimatedStyle(() => {
    const t = reach(y.value);
    return { transform: [{ scale: 0.55 + t * 0.45 }], opacity: 0.5 + t * 0.5 };
  });
  const dotFill = useAnimatedStyle(() => ({ opacity: interpolate(reach(y.value), [0.6, 1], [0, 1], Extrapolation.CLAMP) }));
  const x = wide ? RAIL + 6 : RAIL;
  const numeral = wide ? 64 : 44;
  return (
    <View onLayout={(e) => (rowY.value = e.nativeEvent.layout.y)} style={{ flexDirection: "row", paddingBottom: last ? 0 : wide ? 56 : 44 }}>
      <View style={{ width: x * 2 + 1, alignItems: "center", paddingTop: wide ? 20 : 14 }}>
        <Animated.View style={[{ width: 15, height: 15, borderRadius: 8, borderWidth: 1.5, borderColor: p.accent, backgroundColor: p.bg, alignItems: "center", justifyContent: "center" }, dot]}>
          <Animated.View style={[{ width: 7, height: 7, borderRadius: 4, backgroundColor: p.accent }, dotFill]} />
        </Animated.View>
      </View>
      <Animated.View style={[{ flex: 1, flexDirection: wide ? "row" : "column", gap: wide ? 28 : 4, paddingLeft: wide ? 18 : 12 }, body]}>
        <Text style={{ fontFamily: fonts.display, fontSize: numeral, lineHeight: numeral * 1.05, letterSpacing: -numeral * 0.04, color: p.accent, width: wide ? 96 : undefined }}>{stage.number}</Text>
        <View style={{ flex: wide ? 1 : undefined, gap: 8, paddingTop: wide ? 12 : 0 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: wide ? 30 : 23, lineHeight: wide ? 36 : 28, letterSpacing: wide ? -1 : -0.6, color: p.text }}>{stage.title}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: wide ? 15.5 : 14, lineHeight: wide ? 25 : 22, color: p.muted, maxWidth: 440 }}>{stage.copy}</Text>
          {current ? (
            <Pressable accessibilityRole="link" onPress={() => router.push("/course/tuhfatul-atfaal")} hitSlop={8} style={{ alignSelf: "flex-start", marginTop: 6, flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1, borderColor: p.line, ...Platform.select({ web: { cursor: "pointer" } as object, default: {} }) }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: p.accent }} />
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13, color: p.text }}>Tuhfatul Atfaal · running now</Text>
              <Feather name="arrow-up-right" size={13} color={p.text} />
            </Pressable>
          ) : null}
        </View>
      </Animated.View>
    </View>
  );
}

/** Closing note and the one action: talk to us about your level. */
export function RoadmapClose() {
  const p = useSite();
  const { vw, ww } = useCraft();
  const wide = vw >= 700;
  return (
    <View style={{ paddingHorizontal: readablePad(ww, 920, wide ? 40 : 24), paddingTop: wide ? 56 : 44, gap: 18 }}>
      <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: p.line }} />
      <Text style={{ fontFamily: fonts.display, fontSize: wide ? 40 : 28, lineHeight: wide ? 46 : 33, letterSpacing: wide ? -1.6 : -0.9, color: p.text, marginTop: 18 }}>
        Not sure where{"\n"}you <Text style={{ color: p.accent }}>begin?</Text>
      </Text>
      <Text style={{ fontFamily: fonts.body, fontSize: wide ? 15.5 : 14, lineHeight: wide ? 25 : 22, color: p.muted, maxWidth: 460 }}>
        These pathways outline progression; they don’t confirm enrolment or course availability. Tell us your level and goals and we’ll place you.
      </Text>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.navigate("/contact")}
        style={(({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => ({ alignSelf: "flex-start", marginTop: 8, minHeight: 50, paddingHorizontal: 24, flexDirection: "row", alignItems: "center", gap: 22, backgroundColor: p.action, opacity: pressed ? 0.85 : 1, transform: [{ translateY: hovered ? -2 : 0 }] })) as never}
      >
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: p.onAction }}>Discuss your level with us</Text>
        <Feather name="arrow-up-right" size={18} color={p.onAction} />
      </Pressable>
    </View>
  );
}
