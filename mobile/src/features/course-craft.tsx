/**
 * Course page acts (scroll-craft): a layered hero, the Arabic title that writes itself
 * in right to left while the frame holds (the page's signature move), a rail of study
 * chapters that slides sideways under vertical scroll, and quiet typographic facts.
 */
import { BrandBar } from "@/components/brand";
import { useFrame } from "./frame";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/components/theme";
import { fonts, radius } from "@/theme";
import { useHero } from "./landing-craft";
import { Cue, Pinned, Plane, useCraft } from "./scroll-craft";

const ivory = "#E9EEF0";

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
 * Course hero in the landing page's language: a centred column over charcoal with a
 * hairline down the middle (eyebrow, Arabic title, Playfair title, one square button),
 * then a single photograph in a framed card that rises over the copy as you scroll.
 */
export function CourseHero({ title, arabic, teacher, plate, cta, onCta }: { title: string; arabic?: string; teacher: string; plate: number; detail?: number; cta: string; onCta: () => void }) {
  const H = useHero();
  const { vh, vw } = useCraft();
  const { siteNav } = useFrame();
  const insets = useSafeAreaInsets();
  const wide = vw >= 700;
  const size = wide ? Math.min(88, Math.max(56, vw * 0.1)) : Math.min(54, Math.max(42, vw * 0.12));
  const range = Math.max(560, vh * 0.8);
  return (
    <View style={{ backgroundColor: H.bg, overflow: "hidden", paddingTop: insets.top + (wide ? 96 : 78), paddingBottom: wide ? 64 : 44, paddingHorizontal: wide ? 40 : 16, alignItems: "center" }}>
      <LinearGradient pointerEvents="none" colors={H.glow as unknown as [string, string, string]} locations={[0, 0.3, 0.62]} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 1, backgroundColor: H.hairline }} />
      <Plane rate={0.18} fade={[0.12, 0.55]} range={range} style={{ width: "100%", maxWidth: 820, alignItems: "center" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ width: 27, height: 1, backgroundColor: H.rule }} />
          <Text style={{ fontFamily: fonts.mono, fontSize: wide ? 10.5 : 9, letterSpacing: wide ? 2.4 : 1.8, color: H.eyebrow }}>{`A COURSE WITH ${teacher.toUpperCase()}`}</Text>
        </View>
        {arabic ? <Text style={{ fontFamily: fonts.arabic, fontSize: wide ? 40 : 30, lineHeight: wide ? 72 : 56, color: H.slate, writingDirection: "rtl", marginTop: wide ? 22 : 16 }}>{arabic}</Text> : null}
        <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: size, lineHeight: Math.round(size * 1.04), letterSpacing: -size * 0.05, color: H.text, textAlign: "center", marginTop: arabic ? 2 : 26 }}>{title}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={onCta}
          style={{ marginTop: 28, minHeight: 50, paddingHorizontal: 24, flexDirection: "row", alignItems: "center", gap: 22, borderWidth: 1, borderColor: H.button, backgroundColor: H.button }}
        >
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, letterSpacing: 0.2, color: H.buttonText }}>{cta}</Text>
          <Feather name="arrow-down" size={17} color={H.buttonText} />
        </Pressable>
      </Plane>
      <Plane rate={-0.08} range={range} style={{ width: "100%", maxWidth: 980, marginTop: wide ? 46 : 36 }}>
        <View style={{ padding: wide ? 13 : 9, borderWidth: 1, borderColor: H.cardLine, borderTopColor: H.cardTop, backgroundColor: H.card }}>
          <View style={{ aspectRatio: wide ? 16 / 8 : 4 / 3, backgroundColor: H.frame, borderWidth: 1, borderColor: H.frameLine, overflow: "hidden" }}>
            <Image source={plate} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
          </View>
        </View>
      </Plane>
      {siteNav ? (
        <View style={{ position: "absolute", top: insets.top, left: 0, right: 0, zIndex: 10 }}>
          <BrandBar />
        </View>
      ) : (
        <BackButton />
      )}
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
  const { vw, vh, gutter } = useCraft();
  const stageH = Math.min(vh, 820);
  return (
    <Pinned span={topics.length * 0.9 + 0.6} height={stageH}>
      {(p, still) => <RailStage p={p} still={still} intro={intro} topics={topics} vw={vw} gutter={gutter} c={c} />}
    </Pinned>
  );
}

function RailStage({ p, still, intro, topics, vw, gutter, c }: { p: SharedValue<number>; still: boolean; intro: string; topics: { label: string; title: string; copy: string }[]; vw: number; gutter: number; c: ReturnType<typeof useColors> }) {
  const xl = vw >= 1100;
  const side = (xl ? 32 : 22) + gutter;
  const panel = xl ? Math.round((vw - 64 - 16) / 2.2) : vw >= 700 ? Math.round((vw - 60) * 0.62) : vw - 44;
  const { ww } = useCraft();
  // Pan until the last card meets the right edge of the content.
  const travel = Math.max(0, topics.length * (panel + 16) - 16 - (ww - side * 2));
  const rail = useAnimatedStyle(() => ({ transform: [{ translateX: -interpolate(p.value, [0.12, 0.92], [0, travel], Extrapolation.CLAMP) }] }));
  const head = (
    <View style={{ paddingHorizontal: side, gap: 10, maxWidth: 600 + side * 2 }}>
      <Text style={{ fontFamily: fonts.display, fontSize: xl ? 56 : 40, lineHeight: xl ? 62 : 44, letterSpacing: xl ? -1.8 : -0.8, color: c.text }}>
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
  if (still) return <View style={{ gap: 28, paddingVertical: 64 }}>{head}<View style={{ paddingHorizontal: side, gap: 16 }}>{topics.map(card)}</View></View>;
  return (
    <View style={{ flex: 1, justifyContent: "center", gap: 36 }}>
      {head}
      <Animated.View style={[{ flexDirection: "row", gap: 16, paddingHorizontal: side }, rail]}>{topics.map(card)}</Animated.View>
      <View style={{ flexDirection: "row", gap: 6, paddingHorizontal: side }}>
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
  const { vw, gutter } = useCraft();
  const row = vw >= 900;
  return (
    <View style={{ paddingHorizontal: (vw >= 1100 ? 32 : 22) + gutter, paddingVertical: 72, gap: 28 }}>
      <View style={{ flexDirection: row ? "row" : "column", gap: row ? 32 : 28 }}>
      {items.map((f) => (
        <View key={f.label} style={row ? { flex: 1, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.lineStrong, paddingTop: 18, gap: 10 } : { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.lineStrong, paddingTop: 16, gap: 16 }}>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 14, color: c.muted }}>{f.label}</Text>
          <Text style={{ fontFamily: fonts.display, fontSize: row ? 48 : 38, lineHeight: row ? 54 : 44, letterSpacing: -0.6, color: c.text }}>{f.value}</Text>
        </View>
      ))}
      </View>
      <Text style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: c.muted }}>
        Taught live by <Text style={{ fontFamily: fonts.bodyBold, color: c.text }}>{teacher}</Text>.
      </Text>
    </View>
  );
}

