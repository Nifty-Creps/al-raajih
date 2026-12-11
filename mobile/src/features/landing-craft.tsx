/**
 * Landing page acts (scroll-craft): a layered hero over the site's charcoal ground,
 * and the course lineup as a rail that slides sideways while the visitor scrolls down.
 */
import { HeroVideo } from "@/components/hero-video";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, Extrapolation, FadeInDown, interpolate, runOnJS, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withTiming, type SharedValue } from "react-native-reanimated";
import { useColors } from "@/components/theme";
import { YouTube } from "@/components/youtube";
import { arabicTeachers as teachers, images, INSTITUTE, publicCourses, scholars } from "@/lib/content";
import { fonts } from "@/theme";
import { Cue, Pinned, Plane, useCraft } from "./scroll-craft";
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
  const HERO = useHero();
  const { vw, vh } = useCraft();
  const wide = vw >= 700;
  const size = wide ? Math.min(vw >= 1100 ? 112 : 96, Math.max(60, vw * 0.11)) : Math.min(48, Math.max(38, vw * 0.112));
  const range = Math.max(560, vh * 0.8);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const light = HERO === HERO_SCHEMES.light;
  const { y, still } = useCraft();
  // The hero opens on the words alone. A second and a half in, the words fade out as the film
  // fades in with its sound (as soon as the browser allows sound). After that the film keeps
  // plays (with sound) while the words are away. A tap or click turns the sound on where the
  // browser held it back; a scroll brings the words back and the film steps aside.
  // Only when the film is really playing: a phone that blocks autoplay just keeps the words.
  const [quiet, setQuiet] = useState(false);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const live = useRef(false);
  live.current = playing && !still;
  const wake = (wait = 7000) => {
    setQuiet(false);
    if (timer.current) clearTimeout(timer.current);
    if (live.current) timer.current = setTimeout(() => setQuiet(true), wait);
  };
  const started = useRef(Date.now());
  useEffect(() => {
    // First time round, count the reading time from when the page opened.
    wake(Math.max(300, 1500 - (Date.now() - started.current)));
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, playing]);
  const onMove = () => wake();
  useAnimatedReaction(
    () => Math.round(y.value / 12),
    (now, before) => {
      if (before !== null && now !== before) runOnJS(onMove)();
    },
  );
  const words = useAnimatedStyle(() => ({ opacity: withTiming(quiet ? 0 : 1, { duration: quiet ? 1400 : 450 }) }));
  // The film fills the hero edge to edge: it eases in (fade + a gentle settle from slightly
  // larger) a beat after the words start to leave, and slips away quickly when they return.
  const film = useAnimatedStyle(() => ({
    opacity: withDelay(quiet ? 400 : 0, withTiming(quiet ? 1 : 0, { duration: quiet ? 1600 : 380 })),
    transform: [{ scale: withDelay(quiet ? 400 : 0, withTiming(quiet ? 1 : 1.04, { duration: quiet ? 2400 : 380 })) }],
  }));
  // Phones (portrait): the film runs full width at its own 16:9 shape so the whole verse
  // shows, centred in the hero, with its edges melting into the background.
  const portrait = box.height > box.width * 1.1;
  const filmH = portrait ? Math.round(box.width * 0.62) : box.height;
  return (
    <View onLayout={(e) => setBox({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })} style={{ backgroundColor: HERO.bg, overflow: "hidden", minHeight: wide ? Math.min(vw >= 1100 ? 860 : 680, vh - 90) : Math.max(460, vh - 170), justifyContent: "center", paddingTop: wide ? 72 : 56, paddingBottom: wide ? 80 : 64, paddingHorizontal: wide ? 40 : 24, alignItems: "center" }}>
      {box.width ? (
        <Animated.View pointerEvents="none" style={[portrait ? { position: "absolute", left: 0, right: 0, top: (box.height - filmH) / 2, height: filmH } : StyleSheet.absoluteFill, film]}>
          <HeroVideo id={INSTITUTE.introVideoId} width={box.width} height={filmH} zoom={portrait ? 1.06 : 1.2} onPlaying={setPlaying} sound={quiet} />
          {/* A finishing layer: a soft shade under the header, a gentle vignette, and the
              film melting into the page below (on phones, into the hero above and below). */}
          <LinearGradient
            pointerEvents="none"
            colors={portrait ? [HERO.bg, `${HERO.bg}00`, `${HERO.bg}00`, HERO.bg] : ["rgba(8,10,12,0.55)", "rgba(8,10,12,0.10)", "rgba(8,10,12,0.08)", HERO.bg]}
            locations={portrait ? [0, 0.24, 0.76, 1] : [0, 0.28, 0.72, 1]}
            style={StyleSheet.absoluteFill}
          />
          {Platform.OS === "web" ? (
            <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundImage: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" } as object]} />
          ) : null}
        </Animated.View>
      ) : null}
      <Plane rate={0.18} fade={[0.12, 0.55]} range={range} style={{ width: "100%", maxWidth: 870, alignItems: "center" }}>
        <Animated.View pointerEvents={quiet ? "none" : "auto"} style={[{ width: "100%", alignItems: "center" }, words]}>
        <Animated.View entering={FadeInDown.duration(600).delay(60)}>
          <Pressable accessibilityRole="link" onPress={() => router.navigate("/roadmap")} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={{ width: 27, height: 1, backgroundColor: HERO.rule }} />
            <Text style={{ fontFamily: fonts.mono, fontSize: wide ? 10.5 : 9, letterSpacing: wide ? 2.4 : 1.8, color: HERO.eyebrow }}>EXPLORE THE STUDY ROADMAP</Text>
            <Feather name="arrow-right" size={12} color={HERO.arrow} />
          </Pressable>
        </Animated.View>
        <Animated.View entering={FadeInDown.duration(800).delay(160)} style={{ marginTop: wide ? 30 : 28, alignItems: "center" }}>
          <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: size, lineHeight: Math.round(size * 1.04), letterSpacing: -size * 0.052, color: HERO.text, textAlign: "center" }}>
            Nurturing{"\n"}
            <Text style={{ color: HERO.slate }}>Quranic Heritage</Text>
          </Text>
        </Animated.View>
        <Animated.Text entering={FadeInDown.duration(700).delay(300)} style={{ fontFamily: fonts.body, fontSize: wide ? 16 : 14, lineHeight: wide ? 28 : 24, color: HERO.lede, textAlign: "center", maxWidth: wide ? 480 : 300, marginTop: wide ? 20 : 22 }}>
          Authentic Quranic education, where traditional systems meet modern learning methods.
        </Animated.Text>
        <Animated.View entering={FadeInDown.duration(700).delay(420)} style={{ marginTop: wide ? 26 : 32 }}>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.navigate("/contact")}
            style={(({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => ({ minHeight: 50, paddingHorizontal: 24, flexDirection: "row", alignItems: "center", gap: 22, borderWidth: 1, borderColor: HERO.button, backgroundColor: hovered ? "transparent" : HERO.button, transform: [{ translateY: hovered || pressed ? -2 : 0 }] })) as never}
          >
            {((st: { hovered?: boolean }) => { const hovered = st.hovered; return (
              <>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, letterSpacing: 0.2, color: hovered ? HERO.text : HERO.buttonText }}>Begin Your Journey</Text>
                <Feather name="arrow-up-right" size={18} color={hovered ? HERO.text : HERO.buttonText} />
              </>
            ); }) as unknown as React.ReactNode}
          </Pressable>
        </Animated.View>
        </Animated.View>
      </Plane>
    </View>
  );
}

/** The institute's introduction video, in its framed card, as its own quiet section lower on the page. */
export function InstituteVideo() {
  const HERO = useHero();
  const { vw, gutter } = useCraft();
  const wide = vw >= 700;
  const { p, onLayout } = useArrival();
  return (
    <View onLayout={onLayout} style={{ paddingHorizontal: (wide ? 32 : 24) + gutter, paddingBottom: wide ? 80 : 88, alignItems: "center" }}>
      <Arrive p={p} at={0} lift={36} style={{ width: "100%", maxWidth: 980 }}>
        <View style={[{ padding: wide ? 13 : 8, borderWidth: 1, borderColor: HERO.cardLine, borderTopColor: HERO.cardTop, backgroundColor: HERO.card }, shadow]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginLeft: 2, marginBottom: 11 }}>
            <View style={{ width: 25, height: 1, backgroundColor: HERO.rule }} />
            <Text style={{ fontFamily: fonts.mono, fontSize: wide ? 9.5 : 8.5, letterSpacing: 1.7, color: HERO.cardLabel }}>A NOTE FROM THE INSTITUTE</Text>
          </View>
          <View style={{ backgroundColor: HERO.frame, borderWidth: 1, borderColor: HERO.frameLine }}>
            <YouTube square id={INSTITUTE.introVideoId} title="Introduction to Al-Raajih Institute" />
          </View>
        </View>
      </Arrive>
    </View>
  );
}

/** The £10 private lessons offer as a standalone curved card, placed after the study routes. */
export function PrivateLessons() {
  const { vw, gutter } = useCraft();
  const wide = vw >= 700;
  const { p, onLayout } = useArrival();
  return (
    <View onLayout={onLayout} style={{ paddingHorizontal: (wide ? 32 : 24) + gutter, paddingTop: wide ? 0 : 8, paddingBottom: 56 }}>
      <Arrive p={p} at={0} lift={36}>
        <PrivateFrame wide={wide} />
      </Arrive>
    </View>
  );
}

function PrivateFrame({ wide }: { wide: boolean }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Private lessons, ${PRIVATE_LESSON_PRICE} per session`}
      onPress={() => router.push("/private-lessons")}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => ({ borderRadius: wide ? 32 : 28, overflow: "hidden", backgroundColor: "#D7E0E4", transform: [{ translateY: hovered || pressed ? -3 : 0 }], ...Platform.select({ web: { boxShadow: hovered ? "0 26px 60px rgba(0,0,0,0.38)" : "0 18px 44px rgba(0,0,0,0.28)", transition: "transform .25s ease, box-shadow .25s ease" } as object, default: { shadowColor: "#000", shadowOpacity: 0.28, shadowRadius: 24, shadowOffset: { width: 0, height: 14 } } }) }) as never}
    >
      {/* Soft curved arcs in the corner, echoing a mihrab, for depth without imagery. */}
      <View pointerEvents="none" style={{ position: "absolute", width: wide ? 420 : 300, height: wide ? 420 : 300, borderRadius: 999, borderWidth: 1, borderColor: "rgba(27,34,38,0.09)", right: wide ? -170 : -150, top: wide ? -200 : -170 }} />
      <View pointerEvents="none" style={{ position: "absolute", width: wide ? 300 : 210, height: wide ? 300 : 210, borderRadius: 999, borderWidth: 1, borderColor: "rgba(27,34,38,0.07)", right: wide ? -110 : -105, top: wide ? -120 : -100 }} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: wide ? 34 : 26, paddingTop: wide ? 28 : 26 }}>
        <View style={{ width: 22, height: 1, backgroundColor: "#455D6B" }} />
        <Text style={{ fontFamily: fonts.mono, fontSize: wide ? 9.5 : 8.5, letterSpacing: 1.7, color: "#455D6B" }}>ONE-TO-ONE</Text>
      </View>
      <View style={{ padding: wide ? 34 : 26, paddingTop: wide ? 14 : 14, flexDirection: wide ? "row" : "column", gap: wide ? 28 : 20, alignItems: wide ? "center" : "stretch" }}>
        <View style={{ flex: wide ? 1 : undefined, gap: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: wide ? 40 : 27, lineHeight: wide ? 44 : 31, letterSpacing: wide ? -1.6 : -0.8, color: "#1B2226" }}>Private lessons</Text>
            {wide ? null : <Price />}
          </View>
          <Text style={{ fontFamily: fonts.body, fontSize: wide ? 16 : 14, lineHeight: wide ? 25 : 22, color: "rgba(27,34,38,0.72)", maxWidth: 380 }}>Qur’an, tajwid, hifz or Arabic with an institute teacher, at times that suit you.</Text>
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

/** Hero colours for each theme: the original's charcoal hero at night, a pale slate version by day. */
const HERO_SCHEMES = {
  dark: {
    bg: "#111518", text: "#E9EEF0", slate: "#ADBFCA", lede: "#BBC4C9", eyebrow: "#C5D0D5", rule: "#9EB3BF", arrow: "#A9BDC8",
    glow: ["rgba(169,189,200,0)", "rgba(169,189,200,0.075)", "rgba(169,189,200,0)"] as const, hairline: "rgba(233,238,240,0.055)",
    button: "#D7E0E4", buttonText: "#1B2226", card: "#1E2529", cardLine: "rgba(207,220,226,0.19)", cardTop: "rgba(207,220,226,0.42)", frame: "#242C30", frameLine: "rgba(225,233,237,0.18)", cardLabel: "#C4CFD4",
  },
  light: {
    bg: "#E9EDEF", text: "#1B2226", slate: "#455D6B", lede: "#4F5D65", eyebrow: "#455D6B", rule: "#6F8794", arrow: "#6F8794",
    glow: ["rgba(255,255,255,0)", "rgba(255,255,255,0.55)", "rgba(255,255,255,0)"] as const, hairline: "rgba(27,34,38,0.07)",
    button: "#1B2226", buttonText: "#F3F5F6", card: "#FFFFFF", cardLine: "rgba(27,34,38,0.10)", cardTop: "rgba(27,34,38,0.18)", frame: "#DDE4E8", frameLine: "rgba(27,34,38,0.10)", cardLabel: "#455D6B",
  },
};
export function useHero() {
  return HERO_SCHEMES[useColors().scheme === "light" ? "light" : "dark"];
}

/** Section opening used across the landing page: "0N  LABEL" in mono, then a Playfair title. */
export function CraftHead({ n, label, lead, em, link, onLink, tone = "dark", style }: { n: string; label: string; lead: string; em?: string; link?: string; onLink?: () => void; tone?: "dark" | "pale"; style?: object }) {
  const p = useSite();
  const { vw, gutter } = useCraft();
  const wide = vw >= 700;
  const xl = vw >= 1100;
  const ink = tone === "pale" ? PALE.ink : p.text;
  const mute = tone === "pale" ? PALE.label : p.muted;
  const accent = tone === "pale" ? PALE.slate : p.accent;
  return (
    <View style={[{ paddingHorizontal: (wide ? 32 : 24) + gutter, gap: wide ? 12 : 10 }, style]}>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.8, color: accent }}>{n}</Text>
        <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.8, color: mute }}>{label}</Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
        <Text style={{ flex: 1, fontFamily: fonts.display, fontSize: xl ? 68 : wide ? 56 : 31, lineHeight: xl ? 74 : wide ? 62 : 36, letterSpacing: xl ? -3.4 : wide ? -2.8 : -1.2, color: ink }}>
          {lead}
          {em ? <Text style={{ color: accent }}>{em}</Text> : null}
        </Text>
        {link && onLink ? (
          <Pressable accessibilityRole="link" onPress={onLink} hitSlop={10} style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingBottom: wide ? 12 : 6, borderBottomWidth: 1, borderBottomColor: mute }}>
            <Text style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 1.4, color: ink }}>{link}</Text>
            <Feather name="arrow-right" size={13} color={ink} />
          </Pressable>
        ) : null}
      </View>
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
  const { vw, vh, ww, gutter } = useCraft();
  const stageH = Math.min(vw >= 700 ? vh - 70 : vh - 150, 760);
  return (
    <Pinned span={2.3} height={stageH}>
      {(progress, still) => <CourseStage progress={progress} still={still} vw={vw} ww={ww} gutter={gutter} p={p} />}
    </Pinned>
  );
}

function CourseStage({ progress, still, vw, ww, gutter, p }: { progress: SharedValue<number>; still: boolean; vw: number; ww: number; gutter: number; p: ReturnType<typeof useSite> }) {
  const xl = vw >= 1100;
  const card = xl ? Math.round((vw - 64 - 32) / 2.4) : vw >= 700 ? Math.round((vw - 60) * 0.56) : Math.round(vw * 0.74);
  const gap = xl ? 24 : 16;
  const side = (vw >= 700 ? 32 : 24) + gutter;
  // Pan until the last card lines up with the content's right edge (cards may bleed into the side margins).
  const travel = Math.max(0, publicCourses.length * (card + gap) - gap - (ww - side * 2));
  const rail = useAnimatedStyle(() => ({ transform: [{ translateX: -interpolate(progress.value, [0.1, 0.9], [0, travel], Extrapolation.CLAMP) }] }));
  const head = <CraftHead n="01" label="THE COURSE LIBRARY" lead="Our " em="courses." link="ALL COURSES" onLink={() => router.navigate("/courses")} />;
  const cards = publicCourses.map((c) => (
    <Pressable key={c.id} accessibilityRole="link" accessibilityLabel={`${c.title} with ${c.teacher}`} onPress={() => router.push(`/course/${c.id}`)} style={{ width: still ? undefined : card, height: still ? 300 : card * 1.05, maxHeight: xl ? 520 : 440, borderRadius: 18, overflow: "hidden", backgroundColor: "#1B2226" }}>
      <Image source={images.covers[c.id]} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(14,18,21,0.25)" }]} />
      <LinearGradient colors={["rgba(14,18,21,0)", "rgba(14,18,21,0.92)"]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "62%" }} />
      <View style={{ position: "absolute", left: 22, right: 22, bottom: 22, gap: 6 }}>
        {c.arabic ? <Text style={{ fontFamily: fonts.arabic, fontSize: vw >= 700 ? 26 : 22, lineHeight: vw >= 700 ? 42 : 36, color: "rgba(233,238,240,0.7)", writingDirection: "rtl", alignSelf: "flex-start" }}>{c.arabic}</Text> : null}
        <Text style={{ fontFamily: fonts.display, fontSize: vw >= 700 ? 30 : 26, lineHeight: vw >= 700 ? 34 : 30, letterSpacing: -0.6, color: "#E9EEF0" }}>{c.title}</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: "rgba(233,238,240,0.75)" }}>{c.teacher} · {courseLine[c.id]}</Text>
      </View>
      <View style={{ position: "absolute", top: 18, right: 18, width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(233,238,240,0.9)", alignItems: "center", justifyContent: "center" }}>
        <Feather name="arrow-up-right" size={17} color="#1B2226" />
      </View>
    </Pressable>
  ));
  if (still) return <View style={{ gap: 24, paddingVertical: 48 }}>{head}<View style={{ paddingHorizontal: side, gap: 16 }}>{cards}</View></View>;
  return (
    <View style={{ flex: 1, justifyContent: "center", gap: vw >= 700 ? 28 : 32 }}>
      {head}
      <Animated.View style={[{ flexDirection: "row", gap, paddingHorizontal: side }, rail]}>{cards}</Animated.View>
    </View>
  );
}

/* ---------------------------------------------------------------- Scholars */

const PALE = { bg: "#E0E0E0", card: "#F4F4F4", line: "rgba(27,27,27,0.08)", ink: "#1E1E1E", body: "#5A5D60", label: "#6E7378", slate: "#455D6B" } as const;

/** One-shot 0→1 progress that starts when the section first scrolls into view. */
function useArrival() {
  const { y, vh, still } = useCraft();
  const top = useSharedValue(-1);
  const p = useSharedValue(still ? 1 : 0);
  useAnimatedReaction(
    () => top.value >= 0 && y.value + vh * 0.85 > top.value,
    (seen) => {
      if (seen && p.value === 0) p.value = withTiming(1, { duration: 1700, easing: Easing.out(Easing.cubic) });
    },
  );
  return { p, onLayout: (e: { nativeEvent: { layout: { y: number } } }) => (top.value = e.nativeEvent.layout.y) };
}

/** A piece of the section that lifts in at its own moment in the arrival (`at` 0–1). */
function Arrive({ p, at, lift = 26, children, style }: { p: SharedValue<number>; at: number; lift?: number; children: React.ReactNode; style?: object }) {
  const a = useAnimatedStyle(() => {
    const t = interpolate(p.value, [at, Math.min(1, at + 0.45)], [0, 1], Extrapolation.CLAMP);
    return { opacity: t, transform: [{ translateY: (1 - t) * lift }] };
  });
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}

/** Photo that settles from a slight zoom while its card arrives. */
function Settle({ p, at, source, position = "top" }: { p: SharedValue<number>; at: number; source: number; position?: "top" | "center" }) {
  const a = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(p.value, [at, Math.min(1, at + 0.6)], [1.12, 1], Extrapolation.CLAMP) }] }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, a]}>
      <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={position} transition={250} />
    </Animated.View>
  );
}

function Field({ s, color }: { s: (typeof scholars)[number]; color: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.6, color }}>{s.index}</Text>
      <View style={{ width: 20, height: 1, backgroundColor: color }} />
      <Text numberOfLines={1} style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 1.4, color, flexShrink: 1 }}>{s.field}</Text>
    </View>
  );
}

/**
 * "Endorsed by leading scholars", as on al-raajih.replit.app: a pale band, a large
 * featured portrait with its text laid over a dark fade, and two side cards (portrait
 * left, details right). On arrival the heading, then each card, lift in one after the
 * other while the portraits settle from a slight zoom.
 */
function ScholarsGrid() {
  const { vw, gutter } = useCraft();
  const wide = vw >= 700;
  const { p, onLayout } = useArrival();
  const [lead, ...rest] = scholars;
  const pad = wide ? 32 : 18;
  const go = () => router.push("/about");
  return (
    <View onLayout={onLayout} style={{ backgroundColor: PALE.bg, paddingHorizontal: pad + gutter, paddingTop: wide ? 64 : 48, paddingBottom: wide ? 72 : 52 }}>
      <Arrive p={p} at={0}>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.8, color: PALE.slate }}>01</Text>
          <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.8, color: PALE.label }}>KNOWLEDGE & TRANSMISSION</Text>
        </View>
        <Text style={{ fontFamily: fonts.display, fontSize: wide ? 64 : 40, lineHeight: wide ? 70 : 46, letterSpacing: wide ? -3.2 : -1.9, color: PALE.ink, marginTop: 14 }}>
          Endorsed by leading scholars<Text style={{ color: PALE.slate }}>.</Text>
        </Text>
      </Arrive>
      <View style={{ flexDirection: wide ? "row" : "column", gap: wide ? 14 : 12, marginTop: wide ? 30 : 24 }}>
        <Arrive p={p} at={0.12} lift={40} style={{ flex: wide ? 1 : undefined }}>
          <Pressable accessibilityRole="link" accessibilityLabel={`${lead.name}, ${lead.field}`} onPress={go} style={{ height: wide ? 560 : 460, borderRadius: 4, overflow: "hidden", backgroundColor: "#2A2C2E" }}>
            <Settle p={p} at={0.12} source={lead.image} />
            <LinearGradient colors={["rgba(20,20,20,0)", "rgba(20,20,20,0.55)", "rgba(20,20,20,0.94)"]} locations={[0.42, 0.68, 1]} style={StyleSheet.absoluteFill} />
            <View style={{ position: "absolute", left: wide ? 32 : 20, right: wide ? 32 : 20, bottom: wide ? 32 : 22, gap: 10 }}>
              <Field s={lead} color="rgba(244,244,244,0.82)" />
              <Text style={{ fontFamily: fonts.display, fontSize: wide ? 32 : 30, lineHeight: wide ? 37 : 35, letterSpacing: -0.8, color: "#F4F4F4", marginTop: 4 }}>{lead.name}</Text>
              <Text style={{ fontFamily: fonts.arabic, fontSize: wide ? 20 : 18, lineHeight: wide ? 34 : 30, color: "rgba(244,244,244,0.85)", writingDirection: "rtl", alignSelf: "flex-start" }}>{lead.arabic}</Text>
              <Text numberOfLines={4} style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: "rgba(244,244,244,0.82)", maxWidth: 440 }}>{lead.description}</Text>
            </View>
          </Pressable>
        </Arrive>
        <View style={{ flex: wide ? 1 : undefined, gap: wide ? 14 : 12 }}>
          {rest.map((s, i) => (
            <Arrive key={s.index} p={p} at={0.28 + i * 0.14} lift={40} style={{ flex: wide ? 1 : undefined }}>
              <Pressable accessibilityRole="link" accessibilityLabel={`${s.name}, ${s.field}`} onPress={go} style={(({ hovered }: { hovered?: boolean }) => ({ flex: 1, flexDirection: "row", gap: 14, padding: 12, borderRadius: 4, backgroundColor: PALE.card, borderWidth: 1, borderColor: hovered ? "rgba(27,27,27,0.2)" : PALE.line })) as never}>
                <View style={{ width: wide ? 104 : 104, alignSelf: "stretch", minHeight: 150, overflow: "hidden", backgroundColor: "#DADADA" }}>
                  <Settle p={p} at={0.28 + i * 0.14} source={s.image} />
                </View>
                <View style={{ flex: 1, gap: 8, paddingVertical: 2 }}>
                  <Field s={s} color={PALE.label} />
                  <Text style={{ fontFamily: fonts.display, fontSize: 21, lineHeight: 26, letterSpacing: -0.5, color: PALE.ink }}>{s.name}</Text>
                  <Text style={{ fontFamily: fonts.arabic, fontSize: wide ? 16 : 15, lineHeight: wide ? 28 : 26, color: PALE.body, writingDirection: "rtl", alignSelf: "flex-start" }}>{s.arabic}</Text>
                  <Text numberOfLines={wide ? 6 : 4} style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: PALE.body }}>{s.description}</Text>
                  {i === rest.length - 1 ? (
                    <View style={{ flex: 1, justifyContent: "flex-end", alignItems: "flex-end", marginTop: 6 }}>
                      <View style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: "rgba(27,27,27,0.4)", alignItems: "center", justifyContent: "center" }}>
                        <Feather name="arrow-up-right" size={16} color={PALE.ink} />
                      </View>
                    </View>
                  ) : null}
                </View>
              </Pressable>
            </Arrive>
          ))}
        </View>
      </View>
    </View>
  );
}

/* Scroll-driven showcase ------------------------------------------------------ */

const N = scholars.length;
const seg = 1 / N;
/** Window of the pinned travel in which scholar `i` is on stage (the first shows from the start, the last holds). */
const win = (i: number): [number, number | undefined] => [i === 0 ? -0.1 : i * seg, i === N - 1 ? undefined : (i + 1) * seg + 0.04];

function Portrait({ p, i, source }: { p: SharedValue<number>; i: number; source: number }) {
  const [from, to] = win(i);
  const a = useAnimatedStyle(() => {
    const v = p.value;
    const fadeIn = interpolate(v, [from, from + 0.1], [0, 1], Extrapolation.CLAMP);
    const fadeOut = to === undefined ? 1 : interpolate(v, [to - 0.1, to], [1, 0], Extrapolation.CLAMP);
    const local = interpolate(v, [Math.max(0, from), to ?? 1], [0, 1], Extrapolation.CLAMP);
    return { opacity: Math.min(fadeIn, fadeOut), transform: [{ scale: 1.1 - local * 0.1 }] };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, a]}>
      <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={250} />
    </Animated.View>
  );
}

function Thumb({ p, i, source, onPress }: { p: SharedValue<number>; i: number; source: number; onPress: () => void }) {
  const a = useAnimatedStyle(() => {
    const at = Math.min(N - 1, Math.max(0, p.value * N - 0.0001));
    const on = Math.max(0, 1 - Math.abs(Math.floor(at) - i));
    return { opacity: 0.4 + on * 0.6, borderColor: on ? PALE.ink : "transparent" };
  });
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={scholars[i].name} onPress={onPress}>
      <Animated.View style={[{ width: 40, height: 48, borderRadius: 12, borderWidth: 1.5, padding: 2 }, a]}>
        <Image source={source} style={{ flex: 1, borderRadius: 9 }} contentFit="cover" contentPosition="top" />
      </Animated.View>
    </Pressable>
  );
}

function Rail({ p }: { p: SharedValue<number> }) {
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: Math.max(0.02, p.value) }] }));
  return (
    <View style={{ flex: 1, height: 1, backgroundColor: "rgba(27,27,27,0.14)", overflow: "hidden" }}>
      <Animated.View style={[{ height: 1, width: "100%", backgroundColor: PALE.ink, transformOrigin: "left" } as object, fill]} />
    </View>
  );
}

/**
 * "Endorsed by leading scholars": the band holds still while the visitor scrolls, and
 * each scholar takes the stage in turn. Portraits cross-fade and settle from a slight
 * zoom, their details rise in beside them, and a rail and thumbnails track the place.
 */
export function ScholarsSection() {
  const { vw, vh, still } = useCraft();
  if (still) return <ScholarsGrid />;
  const wide = vw >= 700;
  // Fit the stage between the brand bar and the tab bar so the rail and thumbnails stay in view.
  const stageH = Math.min(wide ? vh - 70 : vh - 150, 860);
  if (wide) {
    return (
      <Pinned span={N * 0.85 + 0.5} height={stageH} style={{ backgroundColor: PALE.bg }}>
        {(p) => <ScholarStage p={p} wide stageH={stageH} />}
      </Pinned>
    );
  }
  // Phones: the heading scrolls by on its own, so the pinned stage only has to fit
  // the portrait, the details and the rail, even on short screens.
  return (
    <>
      <View style={{ backgroundColor: PALE.bg, paddingTop: 44 }}>
        <CraftHead n="02" label="KNOWLEDGE & TRANSMISSION" lead="Endorsed by leading scholars" em="." tone="pale" />
      </View>
      <Pinned span={N * 0.85 + 0.5} height={stageH} style={{ backgroundColor: PALE.bg }}>
        {(p) => <ScholarStage p={p} wide={false} stageH={stageH} />}
      </Pinned>
    </>
  );
}

/** Phone stage: fixed room for the details, the portrait takes what's left. */
const PHONE_DETAILS_H = 168;
const PHONE_FOOTER_H = 44;

function ScholarStage({ p, wide, stageH }: { p: SharedValue<number>; wide: boolean; stageH: number }) {
  const { vw, gutter } = useCraft();
  const pad = (wide ? 32 : 24) + gutter;
  const xl = vw >= 1100;
  // Modest, rounded portrait: about a third of the column on wide screens, under half the width on phones.
  const phonePortraitH = stageH - 28 - 24 - 18 - PHONE_DETAILS_H - 22 - PHONE_FOOTER_H;
  const portraitW = wide ? Math.min(xl ? 360 : 300, vw * 0.34, stageH * 0.42) : Math.max(84, Math.min(220, vw * 0.56, phonePortraitH / 1.22));
  const go = () => router.push("/about");
  const head = <CraftHead n="02" label="KNOWLEDGE & TRANSMISSION" lead="Endorsed by leading scholars" em="." tone="pale" style={{ paddingHorizontal: 0 }} />;
  const portrait = (
    <Pressable accessibilityRole="link" accessibilityLabel="Our scholars" onPress={go} style={{ width: portraitW, height: portraitW * 1.22, borderRadius: wide ? 26 : 22, overflow: "hidden", backgroundColor: "#CFCFCF", borderWidth: 6, borderColor: "#F4F4F4", ...Platform.select({ web: { boxShadow: "0 18px 40px rgba(27,27,27,0.14)" } as object, default: { shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: 12 } } }) }}>
      {scholars.map((s, i) => <Portrait key={s.index} p={p} i={i} source={s.image} />)}
      <LinearGradient pointerEvents="none" colors={["rgba(20,20,20,0)", "rgba(20,20,20,0.35)"]} locations={[0.7, 1]} style={StyleSheet.absoluteFill} />
    </Pressable>
  );
  const details = (
    <View style={{ flex: 1, alignSelf: "stretch" }}>
      {scholars.map((s, i) => {
        const [from, to] = win(i);
        return (
          <Cue key={s.index} progress={p} from={from} to={to} lift={26} style={StyleSheet.absoluteFill}>
            <View style={{ flex: 1, justifyContent: wide ? "center" : "flex-start", alignItems: wide ? "flex-start" : "center", gap: wide ? 14 : 6, paddingTop: wide ? 0 : 2 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.6, color: PALE.slate }}>{s.index}</Text>
                <View style={{ width: 24, height: 1, backgroundColor: PALE.label }} />
                <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.6, color: PALE.label }}>{s.field}</Text>
              </View>
              <Text style={{ fontFamily: fonts.display, fontSize: xl ? 48 : wide ? 40 : 24, lineHeight: xl ? 54 : wide ? 46 : 29, letterSpacing: wide ? -1.4 : -0.6, color: PALE.ink, textAlign: wide ? "left" : "center" }}>{s.name}</Text>
              <Text style={{ fontFamily: fonts.arabic, fontSize: wide ? 21 : 16, lineHeight: wide ? 36 : 28, color: PALE.body, writingDirection: "rtl", alignSelf: wide ? "flex-start" : "center" }}>{s.arabic}</Text>
              <Text numberOfLines={wide ? 6 : 2} style={{ fontFamily: fonts.body, fontSize: wide ? 15 : 13.5, lineHeight: wide ? 24 : 21, color: PALE.body, maxWidth: wide ? 420 : 320, textAlign: wide ? "left" : "center" }}>{s.description}</Text>
            </View>
          </Cue>
        );
      })}
    </View>
  );
  const footer = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {scholars.map((s, i) => <Thumb key={s.index} p={p} i={i} source={s.image} onPress={go} />)}
      </View>
      <Rail p={p} />
      {vw >= 360 ? <Text numberOfLines={1} style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 1.4, color: PALE.label }}>SCROLL · 01—0{N}</Text> : null}
    </View>
  );
  return (
    <View style={{ height: stageH, paddingHorizontal: pad, paddingTop: wide ? 56 : 24, paddingBottom: wide ? 40 : 28, gap: wide ? 28 : 22 }}>
      {wide ? head : null}
      {wide ? (
        <View style={{ flex: 1, flexDirection: "row", gap: xl ? 72 : 40, alignItems: "center" }}>
          {portrait}
          {details}
        </View>
      ) : (
        <View style={{ flex: 1, gap: 18, alignItems: "center", justifyContent: "center" }}>
          {portrait}
          <View style={{ height: PHONE_DETAILS_H, alignSelf: "stretch" }}>{details}</View>
        </View>
      )}
      {footer}
    </View>
  );
}

/* ---------------------------------------------------------------- Study routes */

const ROUTES = [
  { n: "07", unit: "STAGES", name: "The Qur’an", arabic: "القرآن", detail: "From Qaaidah Essentials to the complete Ijazah programme.", path: "quran" },
  { n: "03", unit: "STAGES", name: "Arabic", arabic: "العربية", detail: "From foundational essentials to advanced study.", path: "arabic" },
] as const;

/** "Choose your study route": editorial rows on hairlines, each lifting in as the section arrives. */
export function RoutesSection() {
  const p = useSite();
  const { vw, gutter } = useCraft();
  const wide = vw >= 700;
  const { p: arrive, onLayout } = useArrival();
  return (
    <View onLayout={onLayout} style={{ paddingVertical: wide ? 72 : 80 }}>
      <Arrive p={arrive} at={0}>
        <CraftHead n="03" label="STUDY ROADMAPS" lead="Choose your " em="study route." link="ROADMAP" onLink={() => router.navigate("/roadmap")} />
      </Arrive>
      <View style={{ marginTop: wide ? 34 : 32, paddingHorizontal: (wide ? 32 : 24) + gutter }}>
        {ROUTES.map((r, i) => (
          <Arrive key={r.path} p={arrive} at={0.15 + i * 0.15}>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`${r.name} roadmap, ${r.n} stages`}
              onPress={() => router.navigate({ pathname: "/roadmap", params: { path: r.path } })}
              style={(({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) => ({ flexDirection: "row", alignItems: "center", gap: wide ? 28 : 20, paddingVertical: wide ? 28 : 30, borderTopWidth: 1, borderBottomWidth: i === ROUTES.length - 1 ? 1 : 0, borderColor: p.line, opacity: pressed ? 0.75 : 1, transform: [{ translateX: hovered ? 6 : 0 }] })) as never}
            >
              {wide ? (
                <View style={{ width: 96 }}>
                  <Text style={{ fontFamily: fonts.display, fontSize: 44, lineHeight: 48, letterSpacing: -1.2, color: p.accent }}>{r.n}</Text>
                  <Text style={{ fontFamily: fonts.mono, fontSize: 8.5, letterSpacing: 1.4, color: p.muted }}>{r.unit}</Text>
                </View>
              ) : null}
              <View style={{ flex: 1, gap: wide ? 6 : 8 }}>
                {wide ? null : <Text style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 1.6, color: p.accent }}>{r.n} {r.unit}</Text>}
                <Text style={{ fontFamily: fonts.display, fontSize: wide ? 34 : 26, lineHeight: wide ? 40 : 31, letterSpacing: -0.7, color: p.text }}>{r.name}</Text>
                <Text style={{ fontFamily: fonts.body, fontSize: wide ? 15 : 14, lineHeight: wide ? 23 : 21, color: p.muted, maxWidth: 420 }}>{r.detail}</Text>
              </View>
              <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: p.line, alignItems: "center", justifyContent: "center" }}>
                <Feather name="arrow-up-right" size={16} color={p.text} />
              </View>
            </Pressable>
          </Arrive>
        ))}
      </View>
    </View>
  );
}
