/**
 * Landing page acts (scroll-craft): a layered hero over the site's charcoal ground,
 * and the course lineup as a rail that slides sideways while the visitor scrolls down.
 */
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { Extrapolation, FadeInDown, interpolate, useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { YouTube } from "@/components/youtube";
import { arabicTeachers as teachers, images, INSTITUTE, publicCourses } from "@/lib/content";
import { fonts } from "@/theme";
import { Pinned, Plane, useCraft } from "./scroll-craft";
import { ActionButton, PRIVATE_LESSON_PRICE, useSite } from "./visitor";

const shadow = Platform.select({ web: { boxShadow: "0 28px 56px rgba(0,0,0,0.45)" } as object, default: { shadowColor: "#000", shadowOpacity: 0.45, shadowRadius: 28, shadowOffset: { width: 0, height: 18 } } });

function Frame({ source, w, rotate, style }: { source: number; w: number; rotate: string; style?: object }) {
  return (
    <View style={[{ width: w, height: w * 1.3, borderRadius: 6, overflow: "hidden", borderWidth: 1, borderColor: "rgba(233,238,240,0.32)", transform: [{ rotate }] }, shadow, style]}>
      <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
    </View>
  );
}

/**
 * Hero, as on al-raajih.replit.app: a centred column over charcoal with a faint slate
 * light and a hairline down the middle; the eyebrow, "Nurturing / Quranic Heritage" in
 * Playfair, the lede and one square button; then the institute's video in a framed card.
 * Scroll-craft: the copy lifts away and fades while the video card rises over it.
 */
export function LandingHero() {
  const { vw, vh } = useCraft();
  const wide = vw >= 700;
  const size = wide ? Math.min(96, Math.max(60, vw * 0.11)) : Math.min(58, Math.max(44, vw * 0.13));
  const range = Math.max(560, vh * 0.8);
  return (
    <View style={{ backgroundColor: HERO.bg, overflow: "hidden", paddingTop: wide ? 64 : 40, paddingBottom: wide ? 72 : 52, paddingHorizontal: wide ? 40 : 16, alignItems: "center" }}>
      <LinearGradient pointerEvents="none" colors={["rgba(169,189,200,0)", "rgba(169,189,200,0.075)", "rgba(169,189,200,0)"]} locations={[0, 0.3, 0.62]} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 1, backgroundColor: "rgba(233,238,240,0.055)" }} />
      <Plane rate={0.18} fade={[0.12, 0.55]} range={range} style={{ width: "100%", maxWidth: 870, alignItems: "center" }}>
        <Animated.View entering={FadeInDown.duration(600).delay(60)}>
          <Pressable accessibilityRole="link" onPress={() => router.navigate("/roadmap")} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={{ width: 27, height: 1, backgroundColor: "#9EB3BF" }} />
            <Text style={{ fontFamily: fonts.mono, fontSize: wide ? 10.5 : 9, letterSpacing: wide ? 2.4 : 1.8, color: "#C5D0D5" }}>EXPLORE THE STUDY ROADMAP</Text>
            <Feather name="arrow-right" size={12} color="#A9BDC8" />
          </Pressable>
        </Animated.View>
        <Animated.View entering={FadeInDown.duration(800).delay(160)} style={{ marginTop: wide ? 30 : 24, alignItems: "center" }}>
          <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: size, lineHeight: Math.round(size * 1.04), letterSpacing: -size * 0.052, color: HERO.text, textAlign: "center" }}>
            Nurturing{"\n"}
            <Text style={{ color: HERO.slate }}>Quranic Heritage</Text>
          </Text>
        </Animated.View>
        <Animated.Text entering={FadeInDown.duration(700).delay(300)} style={{ fontFamily: fonts.body, fontSize: wide ? 16 : 14.5, lineHeight: wide ? 28 : 25, color: "#BBC4C9", textAlign: "center", maxWidth: 480, marginTop: 20 }}>
          Authentic Quranic education, where traditional systems meet modern learning methods.
        </Animated.Text>
        <Animated.View entering={FadeInDown.duration(700).delay(420)} style={{ marginTop: 26 }}>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.navigate("/contact")}
            style={(({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => ({ minHeight: 50, paddingHorizontal: 24, flexDirection: "row", alignItems: "center", gap: 22, borderWidth: 1, borderColor: "#D7E0E4", backgroundColor: hovered ? "transparent" : "#D7E0E4", transform: [{ translateY: hovered || pressed ? -2 : 0 }] })) as never}
          >
            {((st: { hovered?: boolean }) => { const hovered = st.hovered; return (
              <>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, letterSpacing: 0.2, color: hovered ? HERO.text : "#1B2226" }}>Begin Your Journey</Text>
                <Feather name="arrow-up-right" size={18} color={hovered ? HERO.text : "#1B2226"} />
              </>
            ); }) as unknown as React.ReactNode}
          </Pressable>
        </Animated.View>
      </Plane>
      <Plane rate={-0.08} range={range} style={{ width: "100%", maxWidth: 980, marginTop: wide ? 46 : 36 }}>
        <Animated.View entering={FadeInDown.duration(850).delay(260)} style={[{ padding: wide ? 13 : 9, borderWidth: 1, borderColor: "rgba(207,220,226,0.19)", borderTopColor: "rgba(207,220,226,0.42)", backgroundColor: "#1E2529" }, shadow]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginLeft: 2, marginBottom: 11 }}>
            <View style={{ width: 25, height: 1, backgroundColor: "#A9BDC8" }} />
            <Text style={{ fontFamily: fonts.mono, fontSize: wide ? 9.5 : 8.5, letterSpacing: 1.7, color: "#C4CFD4" }}>A NOTE FROM THE INSTITUTE</Text>
          </View>
          <View style={{ backgroundColor: "#242C30", borderWidth: 1, borderColor: "rgba(225,233,237,0.18)" }}>
            <YouTube square id={INSTITUTE.introVideoId} title="Introduction to Al-Raajih Institute" />
          </View>
        </Animated.View>
        <Animated.View entering={FadeInDown.duration(850).delay(380)} style={{ marginTop: wide ? 18 : 14 }}>
          <PrivateFrame wide={wide} />
        </Animated.View>
      </Plane>
    </View>
  );
}

/** The £10 private lessons offer, framed like the video card so the two read as a pair. */
function PrivateFrame({ wide }: { wide: boolean }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Private lessons, ${PRIVATE_LESSON_PRICE} per session`}
      onPress={() => router.push("/private-lessons")}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => ({ padding: wide ? 13 : 9, borderWidth: 1, borderColor: hovered ? "rgba(207,220,226,0.34)" : "rgba(207,220,226,0.19)", borderTopColor: "rgba(207,220,226,0.42)", backgroundColor: "#1E2529", transform: [{ translateY: hovered || pressed ? -2 : 0 }] }) as never}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginLeft: 2, marginBottom: 11 }}>
        <View style={{ width: 25, height: 1, backgroundColor: "#A9BDC8" }} />
        <Text style={{ fontFamily: fonts.mono, fontSize: wide ? 9.5 : 8.5, letterSpacing: 1.7, color: "#C4CFD4" }}>ONE-TO-ONE</Text>
      </View>
      <View style={{ backgroundColor: "#D7E0E4", padding: wide ? 30 : 20, flexDirection: wide ? "row" : "column", gap: wide ? 28 : 14, alignItems: wide ? "center" : "stretch" }}>
        <View style={{ flex: wide ? 1 : undefined, gap: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: wide ? 40 : 30, lineHeight: wide ? 44 : 34, letterSpacing: wide ? -1.6 : -1, color: "#1B2226" }}>Private lessons</Text>
            {wide ? null : <Price />}
          </View>
          <Text style={{ fontFamily: fonts.body, fontSize: wide ? 16 : 14.5, lineHeight: wide ? 25 : 22, color: "rgba(27,34,38,0.72)", maxWidth: 380 }}>Qur’an, tajwid, hifz or Arabic with an institute teacher, at times that suit you.</Text>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
            <View style={{ flexDirection: "row" }}>
              {teachers.slice(0, 4).map((t, i) => (
                <Image key={t.name} source={t.image} style={{ width: 32, height: 32, borderRadius: 16, marginLeft: i ? -8 : 0, borderWidth: 2, borderColor: "#D7E0E4" }} contentFit="cover" />
              ))}
            </View>
            {wide ? null : <SeeHow />}
          </View>
        </View>
        {wide ? (
          <View style={{ alignItems: "flex-end", gap: 18, paddingLeft: 28, borderLeftWidth: 1, borderLeftColor: "rgba(27,34,38,0.14)", alignSelf: "stretch", justifyContent: "space-between" }}>
            <Price big />
            <SeeHow />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

function Price({ big }: { big?: boolean }) {
  return (
    <View style={{ alignItems: "flex-end" }}>
      <Text style={{ fontFamily: fonts.display, fontSize: big ? 64 : 38, lineHeight: big ? 68 : 42, letterSpacing: big ? -2.4 : -1.2, color: "#1B2226" }}>{PRIVATE_LESSON_PRICE}</Text>
      <Text style={{ fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.4, color: "rgba(27,34,38,0.6)" }}>PER SESSION</Text>
    </View>
  );
}

function SeeHow() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, borderBottomWidth: 1, borderBottomColor: "#1B2226", paddingBottom: 3 }}>
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14.5, color: "#1B2226" }}>See how it works</Text>
      <Feather name="arrow-right" size={16} color="#1B2226" />
    </View>
  );
}

const HERO = { bg: "#111518", text: "#E9EEF0", slate: "#ADBFCA" } as const;

const courseLine: Record<string, string> = {
  "tuhfatul-atfaal": "Weekly, from 17 October",
  jazariyyah: "Details coming soon",
  "shatibiyya-durrah": "Details coming soon",
};

/** The three courses on a rail that travels sideways under vertical scroll. */
export function CoursePan() {
  const p = useSite();
  const { vw, vh } = useCraft();
  const stageH = Math.min(vh, 760);
  return (
    <Pinned span={2.3} height={stageH}>
      {(progress, still) => <CourseStage progress={progress} still={still} vw={vw} p={p} />}
    </Pinned>
  );
}

function CourseStage({ progress, still, vw, p }: { progress: SharedValue<number>; still: boolean; vw: number; p: ReturnType<typeof useSite> }) {
  const card = vw >= 700 ? Math.round((vw - 60) * 0.56) : Math.round(vw * 0.78);
  const gap = 14;
  const travel = Math.max(0, publicCourses.length * (card + gap) - gap + 44 - vw);
  const rail = useAnimatedStyle(() => ({ transform: [{ translateX: -interpolate(progress.value, [0.1, 0.9], [0, travel], Extrapolation.CLAMP) }] }));
  const head = (
    <View style={{ paddingHorizontal: 22, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
      <Text style={{ fontFamily: fonts.display, fontSize: 40, lineHeight: 44, letterSpacing: -1, color: p.text }}>
        Our <Text style={{ fontFamily: fonts.displayItalic, color: p.accent }}>courses.</Text>
      </Text>
      <Pressable accessibilityRole="link" onPress={() => router.navigate("/courses")} style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingBottom: 6 }}>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13.5, color: p.muted }}>See all</Text>
        <Feather name="chevron-right" size={15} color={p.muted} />
      </Pressable>
    </View>
  );
  const cards = publicCourses.map((c) => (
    <Pressable key={c.id} accessibilityRole="link" accessibilityLabel={`${c.title} with ${c.teacher}`} onPress={() => router.push(`/course/${c.id}`)} style={{ width: still ? undefined : card, height: still ? 300 : card * 1.05, maxHeight: 440, borderRadius: 22, overflow: "hidden", backgroundColor: "#1B2226" }}>
      <Image source={images.covers[c.id]} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(14,18,21,0.25)" }]} />
      <LinearGradient colors={["rgba(14,18,21,0)", "rgba(14,18,21,0.92)"]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "62%" }} />
      <View style={{ position: "absolute", left: 22, right: 22, bottom: 22, gap: 6 }}>
        {c.arabic ? <Text style={{ fontFamily: fonts.arabic, fontSize: 26, lineHeight: 42, color: "rgba(233,238,240,0.7)", writingDirection: "rtl", alignSelf: "flex-start" }}>{c.arabic}</Text> : null}
        <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 34, letterSpacing: -0.6, color: "#E9EEF0" }}>{c.title}</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 14, color: "rgba(233,238,240,0.75)" }}>{c.teacher} · {courseLine[c.id]}</Text>
      </View>
      <View style={{ position: "absolute", top: 18, right: 18, width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(233,238,240,0.9)", alignItems: "center", justifyContent: "center" }}>
        <Feather name="arrow-up-right" size={17} color="#1B2226" />
      </View>
    </Pressable>
  ));
  if (still) return <View style={{ gap: 24, paddingVertical: 48 }}>{head}<View style={{ paddingHorizontal: 22, gap: 14 }}>{cards}</View></View>;
  return (
    <View style={{ flex: 1, justifyContent: "center", gap: 28 }}>
      {head}
      <Animated.View style={[{ flexDirection: "row", gap, paddingHorizontal: 22 }, rail]}>{cards}</Animated.View>
    </View>
  );
}
