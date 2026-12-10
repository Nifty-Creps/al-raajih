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
import { images, publicCourses } from "@/lib/content";
import { fonts } from "@/theme";
import { Pinned, Plane, useCraft } from "./scroll-craft";
import { ActionButton, useSite } from "./visitor";

const shadow = Platform.select({ web: { boxShadow: "0 28px 56px rgba(0,0,0,0.45)" } as object, default: { shadowColor: "#000", shadowOpacity: 0.45, shadowRadius: 28, shadowOffset: { width: 0, height: 18 } } });

function Frame({ source, w, rotate, style }: { source: number; w: number; rotate: string; style?: object }) {
  return (
    <View style={[{ width: w, height: w * 1.3, borderRadius: 6, overflow: "hidden", borderWidth: 1, borderColor: "rgba(233,238,240,0.32)", transform: [{ rotate }] }, shadow, style]}>
      <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
    </View>
  );
}

/**
 * Hero in depth. Far: the drifting light of the site backdrop. Middle: "القرآن" as a vast,
 * faint plane. Near: two manuscript frames that rise faster than the page and cross the
 * Arabic. The original copy sits in front, readable from the first frame.
 */
export function LandingHero() {
  const p = useSite();
  const { vw, vh } = useCraft();
  const wide = vw >= 600;
  const h = wide ? Math.max(620, Math.min(vh * 0.86, 780)) : Math.max(560, vh - 176);
  const fw = wide ? 200 : 132;
  return (
    <View style={{ height: h, overflow: "visible" }}>
      <Plane rate={0.35} range={h} pointerEvents="none" style={{ position: "absolute", top: wide ? 0 : 24, right: 4, left: 0, alignItems: "flex-end" }}>
        <Text style={{ fontFamily: fonts.arabic, fontSize: wide ? 200 : 116, lineHeight: wide ? 300 : 190, color: p.light ? "rgba(27,34,38,0.07)" : "rgba(233,238,240,0.075)", writingDirection: "rtl" }}>القرآن</Text>
      </Plane>
      <Plane rate={-0.18} range={h} pointerEvents="none" style={{ position: "absolute", top: wide ? 60 : 30, right: wide ? 170 : 150 }}>
        <Animated.View entering={FadeInDown.duration(900).delay(200)}>
          <Frame source={images.covers.jazariyyah} w={fw * 0.82} rotate="-5deg" />
        </Animated.View>
      </Plane>
      <Plane rate={-0.42} range={h} pointerEvents="none" style={{ position: "absolute", top: wide ? 120 : 70, right: wide ? 44 : 22 }}>
        <Animated.View entering={FadeInDown.duration(900).delay(320)}>
          <Frame source={images.manuscript} w={fw} rotate="4deg" />
        </Animated.View>
      </Plane>
      <Plane rate={0.1} fade={[0.25, 0.7]} range={h} style={{ position: "absolute", left: 22, right: 22, bottom: wide ? 56 : 36 }}>
        <Animated.View entering={FadeInDown.duration(600).delay(60)} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View style={{ width: 22, height: 1, backgroundColor: p.accent }} />
          <Text style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 2.2, textTransform: "uppercase", color: p.muted }}>Explore the study roadmap</Text>
        </Animated.View>
        <Animated.Text entering={FadeInDown.duration(700).delay(160)} style={{ fontFamily: fonts.display, fontSize: wide ? 76 : 48, lineHeight: wide ? 78 : 50, letterSpacing: wide ? -2.6 : -1.8, color: p.text, marginTop: 20 }}>
          Nurturing
        </Animated.Text>
        <Animated.Text entering={FadeInDown.duration(700).delay(260)} style={{ fontFamily: fonts.displayItalic, fontSize: wide ? 76 : 48, lineHeight: wide ? 84 : 54, letterSpacing: wide ? -2.4 : -1.6, color: p.accent }}>
          Quranic Heritage
        </Animated.Text>
        <Animated.Text entering={FadeInDown.duration(700).delay(360)} style={{ fontFamily: fonts.body, fontSize: 15.5, lineHeight: 24, color: p.muted, marginTop: 16, maxWidth: 360 }}>
          Authentic Quranic education, where traditional systems meet modern learning methods.
        </Animated.Text>
        <Animated.View entering={FadeInDown.duration(700).delay(460)} style={{ flexDirection: "row", gap: 10, marginTop: 26, maxWidth: 460 }}>
          <ActionButton label="Begin your journey" onPress={() => router.navigate("/contact")} style={{ flex: 1.9, paddingHorizontal: 14 }} />
          <ActionButton label="Roadmap" kind="outline" icon={null} onPress={() => router.navigate("/roadmap")} style={{ flex: 1 }} />
        </Animated.View>
      </Plane>
    </View>
  );
}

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
