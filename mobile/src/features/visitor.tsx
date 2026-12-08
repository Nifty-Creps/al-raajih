/**
 * Visitor (signed-out) home, matched to the institute's website (al-raajih.replit.app):
 * charcoal and pale-grey bands, Playfair headlines with a slate-blue second line,
 * tiny Martian Mono section labels, square buttons and hairline rows.
 * Motion: staggered hero entrance, scroll reveals and a slow orbit in the closing band.
 */
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import Animated, {
  Easing,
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
import { tap } from "@/components/ui";
import { YouTube } from "@/components/youtube";
import { images, INSTITUTE, publicCourses, scholars } from "@/lib/content";
import { fonts } from "@/theme";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");
export const PAD = 22;

/** The website's palette. */
export const site = {
  night: "#111518",
  charcoal: "#1B1B1B",
  card: "#292929",
  grey: "#DEDEDE",
  paper: "#E9E9E9",
  paperCard: "#F3F3F3",
  ice: "#D7E0E4",
  slate: "#ADBFCA",
  slateDeep: "#455D6B",
  textOnDark: "#E9EEF0",
  mutedOnDark: "#BBC4C9",
  textOnLight: "#252525",
  mutedOnLight: "#626262",
  ink: "#1B2226",
};

/* ------------------------------------------------------------- Scroll reveal */

const ScrollCtx = createContext<SharedValue<number> | null>(null);

export function RevealProvider({ y, children }: { y: SharedValue<number>; children: ReactNode }) {
  return <ScrollCtx.Provider value={y}>{children}</ScrollCtx.Provider>;
}

/**
 * Fades and lifts its content into place the first time it scrolls into view.
 * `offset` is the y of the band it sits in, since onLayout reports y relative to its parent.
 */
export function Reveal({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const y = useContext(ScrollCtx);
  const band = useContext(BandCtx);
  const top = useSharedValue(-1);
  const shown = useSharedValue(0);
  useAnimatedReaction(
    () => (y && top.value >= 0 && band.value >= 0 ? y.value + screenHeight * 0.9 > top.value + band.value : false),
    (visible) => {
      if (visible && shown.value === 0) shown.value = withTiming(1, { duration: 750 + delay, easing: Easing.out(Easing.cubic) });
    },
  );
  const animated = useAnimatedStyle(() => ({
    opacity: y ? shown.value : 1,
    transform: [{ translateY: y ? interpolate(shown.value, [0, 1], [26, 0]) : 0 }],
  }));
  return (
    <Animated.View style={[style, animated]} onLayout={(e) => (top.value = e.nativeEvent.layout.y)}>
      {children}
    </Animated.View>
  );
}

/** A full-width section that tells the reveals inside it where it starts. */
const BandCtx = createContext<SharedValue<number>>({ value: 0 } as SharedValue<number>);

function Band({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const top = useSharedValue(-1);
  return (
    <BandCtx.Provider value={top}>
      <View style={style} onLayout={(e) => (top.value = e.nativeEvent.layout.y)}>
        {children}
      </View>
    </BandCtx.Provider>
  );
}

/* ------------------------------------------------------------- Type */

const mono = (color: string, size = 9.5): TextStyle => ({ fontFamily: fonts.mono, fontSize: size, letterSpacing: 1.5, color, textTransform: "uppercase" });

/** "01   KNOWLEDGE & TRANSMISSION" */
function SectionLabel({ index, children, dark, center }: { index: string; children: string; dark?: boolean; center?: boolean }) {
  return (
    <Text style={[mono(dark ? "#8D969B" : site.mutedOnLight), center && { textAlign: "center" }]}>
      <Text style={{ color: dark ? site.slate : site.slateDeep }}>{index}</Text>
      {"   "}
      {children}
    </Text>
  );
}

/** Playfair headline: first line in the band's text colour, second in slate. */
function Title({ lead, second, dark, size = 46 }: { lead: string; second: string; dark?: boolean; size?: number }) {
  return (
    <Text style={{ fontFamily: fonts.display, fontSize: size, lineHeight: size * 1.02, letterSpacing: -size * 0.045, color: dark ? site.textOnDark : site.textOnLight }}>
      {lead}
      {"\n"}
      <Text style={{ color: dark ? site.slate : site.slateDeep }}>{second}</Text>
    </Text>
  );
}

/** Square-cornered button from the website. */
function SiteButton({ label, onPress, tone }: { label: string; onPress: () => void; tone: "ice" | "white" | "ink" }) {
  const bg = tone === "ice" ? site.ice : tone === "white" ? "#F7F7F5" : site.ink;
  const fg = tone === "ink" ? site.textOnDark : site.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => ({ minHeight: 50, paddingHorizontal: 22, flexDirection: "row", alignItems: "center", gap: 22, backgroundColor: bg, borderRadius: 3, opacity: pressed ? 0.85 : 1, transform: [{ translateY: pressed ? 1 : 0 }] })}
    >
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14.5, letterSpacing: 0.2, color: fg }}>{label}</Text>
      <Feather name="arrow-up-right" size={17} color={fg} />
    </Pressable>
  );
}

function TextLink({ label, onPress, color, icon = "arrow-right", underline }: { label: string; onPress: () => void; color: string; icon?: keyof typeof Feather.glyphMap; underline?: boolean }) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, alignSelf: "flex-start", borderBottomWidth: underline ? 1 : 0, borderBottomColor: color, opacity: pressed ? 0.6 : 1 })}
    >
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14.5, color }}>{label}</Text>
      <Feather name={icon} size={16} color={color} />
    </Pressable>
  );
}

/* ------------------------------------------------------------- Hero */

export function Hero() {
  const c = useColors();
  const light = c.scheme === "light";
  const text = light ? site.ink : site.textOnDark;
  const second = light ? site.slateDeep : site.slate;
  const muted = light ? "#4F5A60" : site.mutedOnDark;
  const label = light ? "#4F5A60" : "#C5D0D5";
  return (
    <View style={{ paddingHorizontal: PAD, paddingTop: 40, paddingBottom: 30, overflow: "hidden" }}>
      <LinearGradient pointerEvents="none" colors={light ? ["rgba(173,191,202,0.32)", "rgba(173,191,202,0)"] : ["rgba(173,191,202,0.09)", "rgba(173,191,202,0)"]} style={{ position: "absolute", left: 0, right: 0, top: 0, height: 420 }} />
      <View pointerEvents="none" style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 1, backgroundColor: light ? "rgba(27,34,38,0.06)" : "rgba(233,238,240,0.055)" }} />

      <Animated.View entering={FadeInDown.duration(700).delay(80)}>
        <Pressable accessibilityRole="link" onPress={() => router.navigate("/roadmap")} style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12 }}>
          <View style={{ width: 27, height: 1, backgroundColor: second }} />
          <Text style={mono(label, 9.5)}>Explore the study roadmap</Text>
          <Feather name="arrow-right" size={12} color={second} />
        </Pressable>
      </Animated.View>

      <View style={{ marginTop: 26 }}>
        <Animated.Text entering={FadeInDown.duration(800).delay(200)} style={[styles.hero, { color: text }]}>
          Nurturing
        </Animated.Text>
        <Animated.Text entering={FadeInDown.duration(800).delay(320)} style={[styles.hero, { color: second }]}>
          Quranic Heritage
        </Animated.Text>
      </View>
      <Animated.Text entering={FadeInDown.duration(800).delay(440)} style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 25, color: muted, textAlign: "center", marginTop: 18, alignSelf: "center", maxWidth: 330 }}>
        Authentic Quranic education, where traditional systems meet modern learning methods.
      </Animated.Text>
      <Animated.View entering={FadeInDown.duration(800).delay(560)} style={{ alignItems: "center", marginTop: 24 }}>
        <SiteButton label="Begin Your Journey" tone={light ? "ink" : "ice"} onPress={() => router.navigate("/contact")} />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(900).delay(720)} style={{ marginTop: 38, borderWidth: 1, borderColor: light ? "rgba(27,34,38,0.14)" : "rgba(233,238,240,0.14)", padding: 10, backgroundColor: light ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.02)" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 4, paddingTop: 4, paddingBottom: 12 }}>
          <View style={{ width: 27, height: 1, backgroundColor: second }} />
          <Text style={mono(label, 9)}>A note from the institute</Text>
        </View>
        <YouTube id={INSTITUTE.introVideoId} title="Introduction to Al-Raajih Institute" />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(800).delay(900)} style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 26 }}>
        <Text style={mono(label, 9.5)}>Scroll to explore</Text>
        <Feather name="arrow-down" size={13} color={label} />
      </Animated.View>
    </View>
  );
}

/* ------------------------------------------------------------- Scholars */

export function Scholars() {
  const cardW = Math.min(screenWidth - PAD * 2 - 18, 380);
  return (
    <Band style={{ backgroundColor: site.grey, paddingVertical: 56, gap: 22 }}>
      <Reveal style={{ paddingHorizontal: PAD, gap: 16 }}>
        <SectionLabel index="01">Knowledge & transmission</SectionLabel>
        <Text style={{ fontFamily: fonts.display, fontSize: 40, lineHeight: 42, letterSpacing: -1.8, color: site.textOnLight }}>
          Endorsed by leading scholars<Text style={{ color: site.slateDeep }}>.</Text>
        </Text>
      </Reveal>
      <View style={{ paddingHorizontal: PAD, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={mono(site.mutedOnLight, 9)}>Swipe to explore</Text>
        <Text style={mono(site.mutedOnLight, 9)}>01—03</Text>
      </View>
      <Reveal>
        <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={cardW + 12} decelerationRate="fast" contentContainerStyle={{ gap: 12, paddingHorizontal: PAD }}>
          {scholars.map((s) => (
            <Pressable
              key={s.index}
              accessibilityRole="link"
              accessibilityLabel={`${s.name}, ${s.field}`}
              onPress={() => {
                tap();
                router.push("/about");
              }}
              style={{ width: cardW, borderRadius: 10, overflow: "hidden", backgroundColor: "#172126" }}
            >
              <View style={{ height: cardW * 1.08 }}>
                <Image source={s.image} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={250} />
                <LinearGradient colors={["rgba(23,33,38,0)", "rgba(23,33,38,0.25)", "#172126"]} locations={[0.45, 0.7, 1]} style={StyleSheet.absoluteFill} />
                <View style={{ position: "absolute", top: 16, left: 16, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "rgba(23,33,38,0.72)", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 }}>
                  <Text style={mono("#E9EEF0", 9)}>{s.index}</Text>
                  <View style={{ width: 12, height: 1, backgroundColor: "#E9EEF0" }} />
                  <Text style={mono("#E9EEF0", 9)}>{s.field}</Text>
                </View>
                <View style={{ position: "absolute", left: 18, right: 18, bottom: 10 }}>
                  <Text style={{ fontFamily: fonts.display, fontSize: 25, lineHeight: 30, letterSpacing: -0.6, color: "#F4F5F2" }}>{s.name}</Text>
                  <Text style={{ fontFamily: fonts.arabic, fontSize: 17, lineHeight: 30, color: "rgba(244,245,242,0.8)", textAlign: "right" }}>{s.arabic}</Text>
                </View>
              </View>
              <View style={{ marginHorizontal: 18, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "rgba(244,245,242,0.25)", paddingTop: 14, paddingBottom: 20 }}>
                <Text style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: "rgba(244,245,242,0.82)" }}>{s.description}</Text>
              </View>
            </Pressable>
          ))}
        </Animated.ScrollView>
      </Reveal>
    </Band>
  );
}

/* ------------------------------------------------------------- Pathways */

const PATHS = [
  { stages: "07 stages", name: "The Qur’an", detail: "From Qaaidah Essentials to the Complete Ijazah Program.", path: "quran" },
  { stages: "03 stages", name: "Arabic", detail: "From foundational essentials to advanced study.", path: "arabic" },
] as const;

export function Pathways() {
  return (
    <Band style={{ backgroundColor: site.charcoal, paddingHorizontal: PAD, paddingVertical: 60, gap: 30 }}>
      <Reveal style={{ gap: 16 }}>
        <SectionLabel index="02" dark>Study roadmaps</SectionLabel>
        <Title lead="Choose a" second="study route." dark />
      </Reveal>
      <View>
        {PATHS.map((p, i) => (
          <Reveal key={p.path} delay={i * 120}>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`Explore the ${p.name} roadmap, ${p.stages}`}
              onPress={() => {
                tap();
                router.navigate({ pathname: "/roadmap", params: { path: p.path } });
              }}
              style={({ pressed }) => ({ borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "rgba(245,245,245,0.28)", borderBottomWidth: i === PATHS.length - 1 ? StyleSheet.hairlineWidth : 0, borderBottomColor: "rgba(245,245,245,0.28)", paddingTop: 22, paddingBottom: 24, opacity: pressed ? 0.7 : 1 })}
            >
              <Text style={mono("#B5B5B5", 9.5)}>{p.stages}</Text>
              <View style={{ gap: 8, marginTop: 22 }}>
                <Text style={{ fontFamily: fonts.display, fontSize: 32, lineHeight: 36, letterSpacing: -1, color: "#F5F5F5" }}>{p.name}</Text>
                <Text style={{ fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20, color: "#BDBDBD" }}>{p.detail}</Text>
              </View>
              <Feather name="arrow-up-right" size={18} color="#F5F5F5" style={{ alignSelf: "flex-end", marginTop: 22 }} />
            </Pressable>
          </Reveal>
        ))}
      </View>
    </Band>
  );
}

/* ------------------------------------------------------------- Courses */

const courseDetail: Record<string, string> = {
  "tuhfatul-atfaal": "Live weekly lessons · Begins 17 October",
  jazariyyah: "Further course details forthcoming",
  "shatibiyya-durrah": "Further course details forthcoming",
};

export function Offerings() {
  return (
    <Band style={{ backgroundColor: site.paper, paddingHorizontal: PAD, paddingVertical: 60, gap: 30 }}>
      <Reveal style={{ gap: 16 }}>
        <SectionLabel index="03">The course library</SectionLabel>
        <Title lead="Study that" second="stays with you." />
        <View style={{ gap: 10, marginTop: 8 }}>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: site.textOnLight }}>Selected courses & explorations</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 13.5, lineHeight: 21, color: site.mutedOnLight }}>
            Traditional texts. Guided study.{"\n"}A living relationship with knowledge.
          </Text>
          <TextLink label="View all courses" icon="arrow-up-right" color={site.textOnLight} underline onPress={() => router.navigate("/courses")} />
        </View>
      </Reveal>
      <View style={{ gap: 18 }}>
        {publicCourses.map((course, i) => {
          const dark = i > 0;
          return (
            <Reveal key={course.id} delay={i * 80}>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`${course.title} with ${course.teacher}`}
                onPress={() => {
                  tap();
                  router.push(`/course/${course.id}`);
                }}
                style={({ pressed }) => ({ backgroundColor: dark ? site.card : site.paperCard, opacity: pressed ? 0.9 : 1 })}
              >
                <View style={{ aspectRatio: 1.72, overflow: "hidden", backgroundColor: "#222" }}>
                  <Image source={images.covers[course.id]} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
                  <Text style={[mono("#F3F3F3", 10), { position: "absolute", top: 18, left: 18 }]}>{course.number} / 03</Text>
                  <View style={{ position: "absolute", right: 16, bottom: 16, width: 46, height: 46, borderRadius: 23, backgroundColor: "#F7F7F5", alignItems: "center", justifyContent: "center" }}>
                    <Feather name="arrow-up-right" size={20} color={site.ink} />
                  </View>
                </View>
                <View style={{ padding: 18, paddingBottom: 26, gap: 22 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                    <Text style={{ fontFamily: fonts.body, fontSize: 12, color: dark ? "#B9B9B9" : site.mutedOnLight }}>{course.teacher}</Text>
                    <Text style={{ fontFamily: fonts.body, fontSize: 12, color: dark ? "#B9B9B9" : site.mutedOnLight, flexShrink: 1, textAlign: "right" }}>{courseDetail[course.id]}</Text>
                  </View>
                  <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 34, letterSpacing: -1, color: dark ? "#F3F3F3" : site.textOnLight }}>{course.title}</Text>
                </View>
              </Pressable>
            </Reveal>
          );
        })}
      </View>
    </Band>
  );
}

/* ------------------------------------------------------------- Closing */

function Orbit({ size, duration, reverse, style }: { size: number; duration: number; reverse?: boolean; style: StyleProp<ViewStyle> }) {
  const spin = useSharedValue(0);
  useEffect(() => {
    spin.value = withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false);
  }, [spin, duration]);
  const rotating = useAnimatedStyle(() => ({ transform: [{ rotate: `${(reverse ? -1 : 1) * spin.value * 360}deg` }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: "absolute", width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: "rgba(233,238,240,0.12)" }, style, rotating]}>
      <View style={{ position: "absolute", top: -3, left: size / 2 - 3, width: 6, height: 6, borderRadius: 3, backgroundColor: site.slate, opacity: 0.7 }} />
    </Animated.View>
  );
}

export function Closing() {
  return (
    <Band style={{ backgroundColor: site.charcoal, paddingHorizontal: PAD, paddingTop: 72, paddingBottom: 44, overflow: "hidden", alignItems: "center" }}>
      <Orbit size={560} duration={90000} style={{ left: -380, top: -60 }} />
      <Orbit size={720} duration={140000} reverse style={{ right: -560, top: 40 }} />
      <Reveal style={{ alignItems: "center", gap: 22 }}>
        <SectionLabel index="04" dark center>Begin where you are</SectionLabel>
        <Text style={{ fontFamily: fonts.display, fontSize: 50, lineHeight: 50, letterSpacing: -2.4, color: "#F3F3F3", textAlign: "center" }}>
          The next step{"\n"}starts <Text style={{ color: "#B3C6D1" }}>here.</Text>
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 18, marginTop: 6, flexWrap: "wrap", justifyContent: "center" }}>
          <SiteButton label="Begin your journey" tone="white" onPress={() => router.navigate("/contact")} />
          <TextLink label="Learner portal" color="#F3F3F3" onPress={() => router.navigate("/portal")} />
        </View>
      </Reveal>
      <Text style={[mono("#7C7C7C", 8.5), { marginTop: 64, textAlign: "center" }]}>Al-Raajih · London · Qur’an · Arabic</Text>
    </Band>
  );
}

/* ------------------------------------------------------------- Footer */

export function SiteFooter({ bottom = 40 }: { bottom?: number }) {
  const links: [string, () => void][] = [
    ["About", () => router.push("/about")],
    ["Roadmap", () => router.navigate("/roadmap")],
    ["Courses", () => router.navigate("/courses")],
    ["Plans", () => router.push("/plans")],
    ["Contact", () => router.navigate("/contact")],
  ];
  return (
    <View style={{ backgroundColor: site.charcoal, paddingHorizontal: PAD, paddingTop: 26, paddingBottom: bottom, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "rgba(245,245,245,0.2)", gap: 18 }}>
      <Image source={images.logo} style={{ width: 170, height: 44 }} contentFit="contain" contentPosition="left" />
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
        <Text style={{ fontFamily: fonts.body, fontSize: 13, color: "#A8A8A8", flex: 1 }}>Authentic Qur’anic education, guided by tradition.</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 11.5, color: "#8A8A8A" }}>© Al-Raajih Institute</Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 20, rowGap: 8 }}>
        {links.map(([label, go]) => (
          <Pressable key={label} accessibilityRole="link" onPress={go}>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 14, color: "#E5E5E5" }}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { fontFamily: fonts.display, fontSize: 45, lineHeight: 46, letterSpacing: -2.2, textAlign: "center" },
});
