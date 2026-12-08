/**
 * Visitor (signed-out) home: an image-led, quiet landing page with gentle motion.
 * Inspired by editorial landing pages: one big photograph, a serif headline,
 * small labels, generous space and very little copy.
 */
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { useColors } from "@/components/theme";
import { Txt, tap } from "@/components/ui";
import { images, publicCourses, scholars } from "@/lib/content";
import { courseAccents, fonts, goldGradient, radius, space } from "@/theme";

const ivory = "#F6F2E9";
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

/* ------------------------------------------------------------- Scroll reveal */

const ScrollCtx = createContext<{ y: SharedValue<number>; h: number } | null>(null);

export function RevealProvider({ y, children }: { y: SharedValue<number>; children: ReactNode }) {
  return <ScrollCtx.Provider value={{ y, h: screenHeight }}>{children}</ScrollCtx.Provider>;
}

/** Fades and lifts its content into place the first time it scrolls into view. */
export function Reveal({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const ctx = useContext(ScrollCtx);
  const top = useSharedValue(-1);
  const shown = useSharedValue(0);
  useAnimatedReaction(
    () => (ctx && top.value >= 0 ? ctx.y.value + ctx.h * 0.92 > top.value : false),
    (visible) => {
      if (visible && shown.value === 0) shown.value = withTiming(1, { duration: 700 + delay, easing: Easing.out(Easing.cubic) });
    },
  );
  const animated = useAnimatedStyle(() => ({
    opacity: ctx ? shown.value : 1,
    transform: [{ translateY: ctx ? interpolate(shown.value, [0, 1], [28, 0]) : 0 }],
  }));
  return (
    <Animated.View style={[style, animated]} onLayout={(e) => (top.value = e.nativeEvent.layout.y)}>
      {children}
    </Animated.View>
  );
}

/* ------------------------------------------------------------- Small pieces */

/** Tiny uppercase label with a hairline, used to open each section. */
export function Label({ children, light }: { children: string; light?: boolean }) {
  const c = useColors();
  const color = light ? "rgba(246,242,233,0.78)" : c.muted;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <View style={{ width: 18, height: 1, backgroundColor: light ? "rgba(246,242,233,0.5)" : c.lineStrong }} />
      <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.6, color, textTransform: "uppercase" }}>{children}</Text>
    </View>
  );
}

function Pill({ label, icon, onPress, filled }: { label: string; icon?: keyof typeof Feather.glyphMap; onPress: () => void; filled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => ({ borderRadius: radius.pill, overflow: "hidden", opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] })}
    >
      {filled ? <LinearGradient colors={goldGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /> : null}
      <View
        style={{
          height: 50,
          paddingHorizontal: 22,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          borderRadius: radius.pill,
          borderWidth: filled ? 0 : 1,
          borderColor: "rgba(246,242,233,0.38)",
          backgroundColor: filled ? "transparent" : "rgba(246,242,233,0.1)",
        }}
      >
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: filled ? "#1C1406" : ivory }}>{label}</Text>
        {icon ? <Feather name={icon} size={16} color={filled ? "#1C1406" : ivory} /> : null}
      </View>
    </Pressable>
  );
}

/* ------------------------------------------------------------- Hero */

export function Hero() {
  const zoom = useSharedValue(1);
  useEffect(() => {
    zoom.value = withRepeat(withTiming(1.12, { duration: 18000, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [zoom]);
  const kenBurns = useAnimatedStyle(() => ({ transform: [{ scale: zoom.value }, { translateY: interpolate(zoom.value, [1, 1.12], [0, -10]) }] }));
  const height = Math.min(Math.max(screenHeight * 0.68, 480), 640);
  return (
    <View style={{ height, borderRadius: 32, overflow: "hidden", backgroundColor: "#15110B" }}>
      <Animated.View style={[StyleSheet.absoluteFill, kenBurns]}>
        <Image source={images.covers["shatibiyya-durrah"]} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ left: "74%", top: "50%" }} transition={400} />
      </Animated.View>
      <LinearGradient colors={["rgba(10,8,5,0.35)", "rgba(10,8,5,0)", "rgba(10,8,5,0.25)", "rgba(10,8,5,0.88)"]} locations={[0, 0.25, 0.55, 1]} style={StyleSheet.absoluteFill} />

      <Animated.View entering={FadeIn.duration(900).delay(200)} style={{ position: "absolute", top: space.xl, left: space.xl, right: space.xl, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Label light>Explore the study roadmap</Label>
      </Animated.View>

      <View style={{ position: "absolute", left: space.xl, right: space.xl, bottom: space.xl, gap: space.lg }}>
        <View>
          <Animated.Text entering={FadeInDown.duration(800).delay(250)} style={styles.heroLine}>
            Nurturing
          </Animated.Text>
          <Animated.Text entering={FadeInDown.duration(800).delay(380)} style={[styles.heroLine, { fontFamily: fonts.displayItalic, color: "#F0D497" }]}>
            Quranic Heritage
          </Animated.Text>
          <Animated.Text entering={FadeInDown.duration(800).delay(500)} style={styles.heroCopy}>
            Authentic Quranic education, where traditional systems meet modern learning methods.
          </Animated.Text>
        </View>
        <Animated.View entering={FadeInDown.duration(800).delay(600)} style={{ flexDirection: "row", gap: space.sm, flexWrap: "wrap" }}>
          <Pill label="Begin your journey" icon="arrow-up-right" filled onPress={() => router.navigate("/contact")} />
          <Pill label="Roadmap" onPress={() => router.navigate("/roadmap")} />
        </Animated.View>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------- Marquee */

const WORDS = ["القرآن", "التجويد", "القراءات", "الحفظ", "العربية", "الإجازة"];

/** Slow, endless line of Arabic disciplines. */
export function Marquee() {
  const c = useColors();
  const [w, setW] = useState(0);
  const x = useSharedValue(0);
  useEffect(() => {
    if (!w) return;
    x.value = 0;
    x.value = withRepeat(withTiming(-w, { duration: w * 45, easing: Easing.linear }), -1, false);
  }, [w, x]);
  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const row = (key: string, measure?: boolean) => (
    <View key={key} onLayout={measure ? (e) => setW(e.nativeEvent.layout.width) : undefined} style={{ flexDirection: "row", alignItems: "center" }}>
      {WORDS.map((word) => (
        <View key={word} style={{ flexDirection: "row", alignItems: "center", gap: 22, paddingRight: 22 }}>
          <Text style={{ fontFamily: fonts.arabic, fontSize: 30, lineHeight: 52, color: c.text, opacity: 0.85 }}>{word}</Text>
          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: c.accent }} />
        </View>
      ))}
    </View>
  );
  return (
    <View style={{ marginHorizontal: -space.xl, overflow: "hidden", paddingVertical: space.sm }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[{ flexDirection: "row" }, moving]}>
        {row("a", true)}
        {row("b")}
      </Animated.View>
    </View>
  );
}

/* ------------------------------------------------------------- Paths */

function PathTile({ title, stages, onPress, tint }: { title: string; stages: string; onPress: () => void; tint: readonly [string, string] }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${title} roadmap, ${stages}`}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => ({ flex: 1, height: 210, borderRadius: 26, overflow: "hidden", borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, transform: [{ scale: pressed ? 0.98 : 1 }] })}
    >
      <LinearGradient colors={tint} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={{ flex: 1, padding: space.lg, justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.4, color: c.muted }}>STAGES</Text>
          <Feather name="arrow-up-right" size={18} color={c.text} />
        </View>
        <View style={{ flex: 1, justifyContent: "flex-end", gap: 6 }}>
          <Text style={{ fontFamily: fonts.displayItalic, fontSize: 56, lineHeight: 60, letterSpacing: -1.5, color: c.accent }}>{stages.slice(0, 2)}</Text>
          <Txt variant="title">{title}</Txt>
        </View>
      </View>
    </Pressable>
  );
}

export function Paths() {
  const c = useColors();
  const light = c.scheme === "light";
  const a = light ? (["#FFFFFF", "#F3EBDB"] as const) : (["rgba(227,194,125,0.14)", "rgba(227,194,125,0.03)"] as const);
  const b = light ? (["#FFFFFF", "#E6EDE6"] as const) : (["rgba(130,214,178,0.12)", "rgba(130,214,178,0.02)"] as const);
  return (
    <View style={{ flexDirection: "row", gap: space.md }}>
      <PathTile title="Qur’an" stages="07 STAGES" tint={a} onPress={() => router.navigate({ pathname: "/roadmap", params: { path: "quran" } })} />
      <PathTile title="Arabic" stages="03 STAGES" tint={b} onPress={() => router.navigate({ pathname: "/roadmap", params: { path: "arabic" } })} />
    </View>
  );
}

/* ------------------------------------------------------------- Courses */

export function CourseStrip() {
  const cardW = Math.min(screenWidth * 0.68, 300);
  return (
    <Animated.ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={cardW + space.md}
      decelerationRate="fast"
      style={{ marginHorizontal: -space.xl }}
      contentContainerStyle={{ gap: space.md, paddingHorizontal: space.xl }}
    >
      {publicCourses.map((course) => (
        <Pressable
          key={course.id}
          accessibilityRole="link"
          accessibilityLabel={`${course.title} with ${course.teacher}`}
          onPress={() => {
            tap();
            router.push(`/course/${course.id}`);
          }}
          style={({ pressed }) => ({ width: cardW, height: cardW * 1.3, borderRadius: 26, overflow: "hidden", backgroundColor: "#15110B", transform: [{ scale: pressed ? 0.98 : 1 }] })}
        >
          <Image source={images.covers[course.id]} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
          <LinearGradient colors={["rgba(8,7,5,0.1)", "rgba(8,7,5,0)", "rgba(8,7,5,0.86)"]} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />
          <View style={{ position: "absolute", top: space.lg, left: space.lg, right: space.lg, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: courseAccents[course.id].accent }} />
            <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.4, color: "rgba(246,242,233,0.8)" }}>{course.number} / 03</Text>
          </View>
          <View style={{ position: "absolute", left: space.lg, right: space.lg, bottom: space.lg, gap: 2 }}>
            {course.arabic ? <Text style={{ fontFamily: fonts.arabic, fontSize: 24, lineHeight: 42, color: "#F0D497", textAlign: "right" }}>{course.arabic}</Text> : null}
            <Text style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 29, color: ivory }}>{course.title}</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 13.5, color: "rgba(246,242,233,0.72)" }}>{course.teacher}</Text>
          </View>
        </Pressable>
      ))}
    </Animated.ScrollView>
  );
}

/* ------------------------------------------------------------- Scholars */

export function ScholarRow() {
  const c = useColors();
  return (
    <View style={{ gap: 0 }}>
      {scholars.map((s, i) => (
        <Pressable
          key={s.index}
          accessibilityRole="link"
          accessibilityLabel={`${s.name}, ${s.field}`}
          onPress={() => {
            tap();
            router.push("/about");
          }}
          style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: space.lg, paddingVertical: space.md, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: c.line, opacity: pressed ? 0.7 : 1 })}
        >
          <Image source={s.image} style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: c.sunken }} contentFit="cover" contentPosition="top" transition={200} />
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="heading" numberOfLines={1}>{s.name}</Txt>
            <Text style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 1.3, color: c.muted }}>{s.field}</Text>
          </View>
          <Feather name="arrow-up-right" size={17} color={c.muted} />
        </Pressable>
      ))}
    </View>
  );
}

/* ------------------------------------------------------------- Closing */

export function Closing() {
  const breathe = useSharedValue(0);
  useEffect(() => {
    breathe.value = withRepeat(withTiming(1, { duration: 6000, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [breathe]);
  const breathing = useAnimatedStyle(() => ({ opacity: interpolate(breathe.value, [0, 1], [0.1, 0.2]), transform: [{ scale: interpolate(breathe.value, [0, 1], [1, 1.05]) }] }));
  return (
    <View style={{ borderRadius: 32, overflow: "hidden", padding: space.xl, paddingVertical: space.xxl, backgroundColor: "#13241C", gap: space.lg }}>
      <LinearGradient colors={["rgba(227,194,125,0.18)", "rgba(227,194,125,0)"]} start={{ x: 1, y: 0 }} end={{ x: 0.2, y: 0.9 }} style={StyleSheet.absoluteFill} />
      <Animated.View pointerEvents="none" style={[{ position: "absolute", right: -30, top: -10 }, breathing]}>
        <Image source={images.emblem} style={{ width: 190, height: 214 }} contentFit="contain" />
      </Animated.View>
      <Label light>Begin where you are</Label>
      <Text style={styles.closing}>
        The next step{"\n"}starts <Text style={{ fontFamily: fonts.displayItalic, color: "#F0D497" }}>here.</Text>
      </Text>
      <View style={{ flexDirection: "row", gap: space.sm, flexWrap: "wrap" }}>
        <Pill label="Begin your journey" icon="arrow-up-right" filled onPress={() => router.navigate("/contact")} />
        <Pill label="Learner portal" onPress={() => router.navigate("/portal")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroLine: { fontFamily: fonts.display, fontSize: 42, lineHeight: 47, letterSpacing: -0.8, color: ivory },
  heroCopy: { fontFamily: fonts.body, fontSize: 15.5, lineHeight: 23, color: "rgba(246,242,233,0.82)", marginTop: space.md, maxWidth: 320 },
  closing: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38, letterSpacing: -0.5, color: ivory },
});
