/**
 * Visitor (signed-out) experience in the website's palette (al-raajih.replit.app):
 * charcoal / pale grey, slate-blue accents, Playfair headlines, Martian Mono labels,
 * laid out as an app: rounded cards, quick actions and swipeable rows.
 */
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import { Dimensions, Linking, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import Animated, { Easing, FadeInDown, interpolate, useAnimatedReaction, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { useColors } from "@/components/theme";
import { tap } from "@/components/ui";
import { YouTube } from "@/components/youtube";
import { arabicTeachers as teachers, images, INSTITUTE, publicCourses, scholars, whatsappUrl } from "@/lib/content";
import { fonts } from "@/theme";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");
export const PAD = 18;

export const PRIVATE_LESSON_PRICE = "£10";
export const privateLessonMessage = "Assalamu alaykum, I’d like to book private lessons (£10 per session).";

/* ------------------------------------------------------------- Palette */

export type SitePalette = {
  light: boolean;
  bg: string;
  card: string;
  cardHi: string;
  line: string;
  /** Opaque-ish fill for Android, where there is no blur. */
  solid: string;
  sheen: string;
  text: string;
  muted: string;
  accent: string;
  /** Strong action: ice on dark, ink on light. */
  action: string;
  onAction: string;
};

export function useSite(): SitePalette {
  const light = useColors().scheme === "light";
  return light
    ? { light, bg: "#E9EDEF", card: "rgba(255,255,255,0.5)", cardHi: "rgba(255,255,255,0.6)", line: "rgba(255,255,255,0.85)", solid: "rgba(255,255,255,0.92)", sheen: "rgba(255,255,255,0.65)", text: "#1B2226", muted: "#5F6A70", accent: "#455D6B", action: "#1B2226", onAction: "#F3F5F6" }
    : { light, bg: "#0E1215", card: "rgba(32,39,44,0.42)", cardHi: "rgba(40,48,54,0.5)", line: "rgba(233,238,240,0.13)", solid: "rgba(26,31,35,0.95)", sheen: "rgba(255,255,255,0.08)", text: "#E9EEF0", muted: "#97A2A8", accent: "#ADBFCA", action: "#D7E0E4", onAction: "#1B2226" };
}

/* ------------------------------------------------------------- Glass */

const canBlur = Platform.OS !== "android";

/** Frosted layer: drop it in as the first child of a rounded card with overflow hidden. */
export function GlassFill() {
  const p = useSite();
  return (
    <>
      {canBlur ? <BlurView pointerEvents="none" tint={p.light ? "light" : "dark"} intensity={p.light ? 55 : 45} style={StyleSheet.absoluteFill} /> : <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: p.solid }]} />}
      <LinearGradient pointerEvents="none" colors={[p.sheen, "rgba(255,255,255,0)"]} style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70 }} />
    </>
  );
}

const orb = require("../../assets/images/orb.png");

function Orb({ color, size, x, y, dx, dy, duration, opacity }: { color: string; size: number; x: number; y: number; dx: number; dy: number; duration: number; opacity: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [t, duration]);
  const drift = useAnimatedStyle(() => ({ transform: [{ translateX: t.value * dx }, { translateY: t.value * dy }, { scale: 1 + t.value * 0.08 }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: "absolute", left: x, top: y, width: size, height: size, opacity }, drift]}>
      <Image source={orb} tintColor={color} style={{ width: size, height: size }} contentFit="contain" />
    </Animated.View>
  );
}

/** Soft, slowly drifting light behind the glass. */
export function SiteBackdrop() {
  const p = useSite();
  const W = screenWidth;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: p.bg, overflow: "hidden" }]}>
      {p.light ? (
        <>
          <Orb color="#9FB6C4" size={W * 1.3} x={-W * 0.55} y={-W * 0.35} dx={40} dy={30} duration={14000} opacity={0.75} />
          <Orb color="#E7D7BC" size={W * 1.1} x={W * 0.35} y={W * 0.55} dx={-50} dy={40} duration={17000} opacity={0.7} />
          <Orb color="#B9CBD4" size={W * 1.2} x={-W * 0.3} y={W * 1.4} dx={60} dy={-40} duration={19000} opacity={0.6} />
        </>
      ) : (
        <>
          <Orb color="#4C6877" size={W * 1.3} x={-W * 0.55} y={-W * 0.35} dx={40} dy={30} duration={14000} opacity={0.55} />
          <Orb color="#6D5E45" size={W * 1.1} x={W * 0.35} y={W * 0.6} dx={-50} dy={40} duration={17000} opacity={0.35} />
          <Orb color="#36505D" size={W * 1.2} x={-W * 0.3} y={W * 1.4} dx={60} dy={-40} duration={19000} opacity={0.5} />
        </>
      )}
    </View>
  );
}

/* ------------------------------------------------------------- Scroll reveal */

const ScrollCtx = createContext<SharedValue<number> | null>(null);

export function RevealProvider({ y, children }: { y: SharedValue<number>; children: ReactNode }) {
  return <ScrollCtx.Provider value={y}>{children}</ScrollCtx.Provider>;
}

/** Fades and lifts a top-level section into place the first time it scrolls into view. */
export function Reveal({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const y = useContext(ScrollCtx);
  const top = useSharedValue(-1);
  const shown = useSharedValue(0);
  useAnimatedReaction(
    () => (y && top.value >= 0 ? y.value + screenHeight * 0.92 > top.value : false),
    (visible) => {
      if (visible && shown.value === 0) shown.value = withTiming(1, { duration: 650 + delay, easing: Easing.out(Easing.cubic) });
    },
  );
  const animated = useAnimatedStyle(() => ({
    opacity: y ? shown.value : 1,
    transform: [{ translateY: y ? interpolate(shown.value, [0, 1], [22, 0]) : 0 }],
  }));
  return (
    <Animated.View style={[style, animated]} onLayout={(e) => (top.value = e.nativeEvent.layout.y)}>
      {children}
    </Animated.View>
  );
}

/* ------------------------------------------------------------- Primitives */

export const mono = (color: string, size = 9.5): TextStyle => ({ fontFamily: fonts.mono, fontSize: size, letterSpacing: 1.4, color, textTransform: "uppercase" });

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Card that gently sinks when pressed. */
export function PressCard({ children, onPress, style, label }: { children: ReactNode; onPress: () => void; style?: StyleProp<ViewStyle>; label: string }) {
  const s = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPressIn={() => (s.value = withSpring(0.97, { damping: 18, stiffness: 320 }))}
      onPressOut={() => (s.value = withSpring(1, { damping: 14, stiffness: 260 }))}
      onPress={() => {
        tap();
        onPress();
      }}
      style={[style, anim]}
    >
      {children}
    </AnimatedPressable>
  );
}

export function ActionButton({ label, onPress, kind = "solid", icon = "arrow-up-right", style }: { label: string; onPress: () => void; kind?: "solid" | "outline" | "plain"; icon?: keyof typeof Feather.glyphMap | null; style?: StyleProp<ViewStyle> }) {
  const p = useSite();
  const fg = kind === "solid" ? p.onAction : p.text;
  return (
    <PressCard
      label={label}
      onPress={onPress}
      style={[
        { height: 48, paddingHorizontal: 16, borderRadius: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
        kind === "solid" && { backgroundColor: p.action },
        kind === "outline" && { borderWidth: 1, borderColor: p.line, backgroundColor: p.cardHi },
        style,
      ]}
    >
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14.5, color: fg }}>{label}</Text>
      {icon ? <Feather name={icon} size={16} color={fg} /> : null}
    </PressCard>
  );
}

export function SectionHead({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const p = useSite();
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: PAD, marginBottom: 12 }}>
      <Text style={{ fontFamily: fonts.display, fontSize: 23, letterSpacing: -0.6, color: p.text }}>{title}</Text>
      {action && onAction ? (
        <Pressable accessibilityRole="link" onPress={onAction} hitSlop={10} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 13.5, color: p.accent }}>{action}</Text>
          <Feather name="chevron-right" size={15} color={p.accent} />
        </Pressable>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------- Hero */

export function HeroCard() {
  const p = useSite();
  return (
    <View style={{ marginHorizontal: PAD, borderRadius: 26, overflow: "hidden", backgroundColor: p.card, borderWidth: 1, borderColor: p.line, padding: 22, paddingTop: 26 }}>
      <GlassFill />
      <LinearGradient pointerEvents="none" colors={p.light ? ["rgba(173,191,202,0.32)", "rgba(173,191,202,0)"] : ["rgba(173,191,202,0.12)", "rgba(173,191,202,0)"]} style={{ position: "absolute", left: 0, right: 0, top: 0, height: 260 }} />
      <Image source={images.emblem} tintColor={p.accent} style={{ position: "absolute", right: -26, top: -6, width: 150, height: 168, opacity: p.light ? 0.08 : 0.07 }} contentFit="contain" />
      <Animated.View entering={FadeInDown.duration(600).delay(60)} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View style={{ width: 22, height: 1, backgroundColor: p.accent }} />
        <Text style={mono(p.muted, 9)}>Explore the study roadmap</Text>
      </Animated.View>
      <Animated.Text entering={FadeInDown.duration(700).delay(160)} style={[styles.hero, { color: p.text, marginTop: 18 }]}>
        Nurturing
      </Animated.Text>
      <Animated.Text entering={FadeInDown.duration(700).delay(260)} style={[styles.hero, { color: p.accent }]}>
        Quranic Heritage
      </Animated.Text>
      <Animated.Text entering={FadeInDown.duration(700).delay(360)} style={{ fontFamily: fonts.body, fontSize: 14.5, lineHeight: 22, color: p.muted, marginTop: 14, maxWidth: 300 }}>
        Authentic Quranic education, where traditional systems meet modern learning methods.
      </Animated.Text>
      <Animated.View entering={FadeInDown.duration(700).delay(460)} style={{ flexDirection: "row", gap: 10, marginTop: 20 }}>
        <ActionButton label="Begin your journey" onPress={() => router.navigate("/contact")} style={{ flex: 1.9, paddingHorizontal: 14 }} />
        <ActionButton label="Roadmap" kind="outline" icon={null} onPress={() => router.navigate("/roadmap")} style={{ flex: 1 }} />
      </Animated.View>
    </View>
  );
}

/* ------------------------------------------------------------- Quick actions */

const QUICK: { icon: keyof typeof Feather.glyphMap; label: string; go: () => void }[] = [
  { icon: "book-open", label: "Courses", go: () => router.navigate("/courses") },
  { icon: "user", label: "Private", go: () => router.push("/private-lessons") },
  { icon: "map", label: "Roadmap", go: () => router.navigate("/roadmap") },
  { icon: "message-circle", label: "Contact", go: () => router.navigate("/contact") },
];

export function QuickActions() {
  const p = useSite();
  return (
    <View style={{ flexDirection: "row", paddingHorizontal: PAD, gap: 10 }}>
      {QUICK.map((q, i) => (
        <Animated.View key={q.label} entering={FadeInDown.duration(600).delay(520 + i * 70)} style={{ flex: 1 }}>
          <PressCard label={q.label} onPress={q.go} style={{ alignItems: "center", gap: 8, paddingVertical: 14, borderRadius: 18, overflow: "hidden", backgroundColor: p.card, borderWidth: 1, borderColor: p.line }}>
            <GlassFill />
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: p.light ? "rgba(69,93,107,0.09)" : "rgba(173,191,202,0.1)", alignItems: "center", justifyContent: "center" }}>
              <Feather name={q.icon} size={18} color={p.accent} />
            </View>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 12.5, color: p.text }}>{q.label}</Text>
          </PressCard>
        </Animated.View>
      ))}
    </View>
  );
}

/* ------------------------------------------------------------- Private lessons */

export function PrivateLessonsCard() {
  const p = useSite();
  const fg = p.onAction;
  return (
    <PressCard label={`Private lessons, ${PRIVATE_LESSON_PRICE} per session`} onPress={() => router.push("/private-lessons")} style={{ marginHorizontal: PAD, borderRadius: 24, backgroundColor: p.action, padding: 20, overflow: "hidden" }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ gap: 6, flex: 1 }}>
          <Text style={mono(p.light ? "rgba(243,245,246,0.6)" : "rgba(27,34,38,0.6)", 9)}>One-to-one</Text>
          <Text style={{ fontFamily: fonts.display, fontSize: 26, lineHeight: 30, letterSpacing: -0.7, color: fg }}>Private lessons</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 38, letterSpacing: -1, color: fg }}>{PRIVATE_LESSON_PRICE}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 12, color: p.light ? "rgba(243,245,246,0.7)" : "rgba(27,34,38,0.65)" }}>per session</Text>
        </View>
      </View>
      <Text style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: p.light ? "rgba(243,245,246,0.78)" : "rgba(27,34,38,0.75)", marginTop: 12, maxWidth: 260 }}>
        Qur’an, tajwid, hifz or Arabic with an institute teacher, at times that suit you.
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16 }}>
        <View style={{ flexDirection: "row" }}>
          {teachers.slice(0, 4).map((t, i) => (
            <Image key={t.name} source={t.image} style={{ width: 30, height: 30, borderRadius: 15, marginLeft: i ? -8 : 0, borderWidth: 2, borderColor: p.action }} contentFit="cover" />
          ))}
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: fg }}>See how it works</Text>
          <Feather name="arrow-right" size={16} color={fg} />
        </View>
      </View>
    </PressCard>
  );
}

/* ------------------------------------------------------------- Courses */

const courseDetail: Record<string, string> = {
  "tuhfatul-atfaal": "Live weekly · Begins 17 Oct",
  jazariyyah: "Details forthcoming",
  "shatibiyya-durrah": "Details forthcoming",
};

export function CourseRow() {
  const p = useSite();
  const w = Math.min(screenWidth * 0.66, 270);
  return (
    <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={w + 12} decelerationRate="fast" contentContainerStyle={{ gap: 12, paddingHorizontal: PAD }}>
      {publicCourses.map((course) => (
        <PressCard key={course.id} label={`${course.title} with ${course.teacher}`} onPress={() => router.push(`/course/${course.id}`)} style={{ width: w, borderRadius: 20, overflow: "hidden", backgroundColor: p.card, borderWidth: 1, borderColor: p.line }}>
          <GlassFill />
          <View style={{ height: w * 0.62, backgroundColor: "#222" }}>
            <Image source={images.covers[course.id]} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
            <View style={{ position: "absolute", top: 12, left: 12, backgroundColor: "rgba(17,21,24,0.6)", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5 }}>
              <Text style={mono("#E9EEF0", 9)}>{course.number} / 03</Text>
            </View>
          </View>
          <View style={{ padding: 14, gap: 4 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 20, letterSpacing: -0.4, color: p.text }} numberOfLines={1}>{course.title}</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 12.5, color: p.muted }} numberOfLines={1}>{course.teacher} · {courseDetail[course.id]}</Text>
          </View>
        </PressCard>
      ))}
    </Animated.ScrollView>
  );
}

/* ------------------------------------------------------------- Roadmaps */

export function RoadmapTiles() {
  const p = useSite();
  const tiles = [
    { n: "07", name: "The Qur’an", detail: "Qaaidah to Ijazah", path: "quran" },
    { n: "03", name: "Arabic", detail: "Essentials to advanced", path: "arabic" },
  ];
  return (
    <View style={{ flexDirection: "row", gap: 12, paddingHorizontal: PAD }}>
      {tiles.map((t) => (
        <PressCard key={t.path} label={`${t.name} roadmap, ${t.n} stages`} onPress={() => router.navigate({ pathname: "/roadmap", params: { path: t.path } })} style={{ flex: 1, borderRadius: 20, overflow: "hidden", backgroundColor: p.card, borderWidth: 1, borderColor: p.line, padding: 16, gap: 18 }}>
          <GlassFill />
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={mono(p.muted, 9)}>{t.n} stages</Text>
            <Feather name="arrow-up-right" size={16} color={p.accent} />
          </View>
          <View style={{ gap: 3 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 22, letterSpacing: -0.5, color: p.text }}>{t.name}</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 12.5, color: p.muted }}>{t.detail}</Text>
          </View>
        </PressCard>
      ))}
    </View>
  );
}

/* ------------------------------------------------------------- Scholars */

export function ScholarRow() {
  const p = useSite();
  const w = 168;
  return (
    <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={w + 12} decelerationRate="fast" contentContainerStyle={{ gap: 12, paddingHorizontal: PAD }}>
      {scholars.map((s) => (
        <PressCard key={s.index} label={`${s.name}, ${s.field}`} onPress={() => router.push("/about")} style={{ width: w, height: 232, borderRadius: 20, overflow: "hidden", backgroundColor: "#172126" }}>
          <Image source={s.image} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={250} />
          <LinearGradient colors={["rgba(23,33,38,0)", "rgba(23,33,38,0.92)"]} locations={[0.45, 1]} style={StyleSheet.absoluteFill} />
          <View style={{ position: "absolute", left: 12, right: 12, bottom: 12, gap: 4 }}>
            <Text style={mono("rgba(233,238,240,0.75)", 8)}>{s.field}</Text>
            <Text style={{ fontFamily: fonts.display, fontSize: 16.5, lineHeight: 20, color: "#F4F5F2" }} numberOfLines={2}>{s.name}</Text>
          </View>
        </PressCard>
      ))}
    </Animated.ScrollView>
  );
}

/* ------------------------------------------------------------- Video + closing */

export function NoteCard() {
  const p = useSite();
  return (
    <View style={{ marginHorizontal: PAD, borderRadius: 22, overflow: "hidden", backgroundColor: p.card, borderWidth: 1, borderColor: p.line, padding: 10 }}>
      <GlassFill />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 6, paddingBottom: 12 }}>
        <View style={{ width: 22, height: 1, backgroundColor: p.accent }} />
        <Text style={mono(p.muted, 9)}>A note from the institute</Text>
      </View>
      <View style={{ borderRadius: 14, overflow: "hidden" }}>
        <YouTube id={INSTITUTE.introVideoId} title="Introduction to Al-Raajih Institute" />
      </View>
    </View>
  );
}

export function ClosingCard() {
  return (
    <View style={{ marginHorizontal: PAD, borderRadius: 26, backgroundColor: "#1B1B1B", padding: 24, paddingTop: 30, overflow: "hidden", gap: 18 }}>
      <View pointerEvents="none" style={{ position: "absolute", width: 360, height: 360, borderRadius: 180, borderWidth: 1, borderColor: "rgba(233,238,240,0.1)", right: -200, top: -150 }} />
      <View pointerEvents="none" style={{ position: "absolute", width: 260, height: 260, borderRadius: 130, borderWidth: 1, borderColor: "rgba(233,238,240,0.08)", right: -150, top: -60 }} />
      <Text style={mono("#8D969B", 9)}>
        <Text style={{ color: "#ADBFCA" }}>04</Text>
        {"   "}Begin where you are
      </Text>
      <Text style={{ fontFamily: fonts.display, fontSize: 36, lineHeight: 38, letterSpacing: -1.4, color: "#F3F3F3" }}>
        The next step{"\n"}starts <Text style={{ color: "#B3C6D1" }}>here.</Text>
      </Text>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <PressCard label="Begin your journey" onPress={() => router.navigate("/contact")} style={{ flex: 1.4, height: 48, borderRadius: 14, backgroundColor: "#F3F3F3", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 }}>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14.5, color: "#1B2226" }}>Begin your journey</Text>
          <Feather name="arrow-up-right" size={16} color="#1B2226" />
        </PressCard>
        <PressCard label="Learner portal" onPress={() => router.navigate("/portal")} style={{ flex: 1, height: 48, borderRadius: 14, borderWidth: 1, borderColor: "rgba(243,243,243,0.25)", alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14.5, color: "#F3F3F3" }}>Learner portal</Text>
        </PressCard>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------- Private lessons screen pieces */

export function bookPrivateLesson() {
  void Linking.openURL(whatsappUrl(privateLessonMessage));
}

const styles = StyleSheet.create({
  hero: { fontFamily: fonts.display, fontSize: 40, lineHeight: 42, letterSpacing: -1.8 },
});
