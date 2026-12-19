/**
 * The public course library in the landing page's language: the shared centred PageHero,
 * then the courses as the same photo cards used on the landing rail (one column on phones,
 * two on tablets, three on desktop), and a quiet closing note about Arabic.
 */
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { images, publicCourses } from "@/lib/content";
import { fonts } from "@/theme";
import { readablePad } from "./frame";
import { useCraft } from "./scroll-craft";
import { useSite } from "./visitor";

const courseLine: Record<string, string> = {
  "tuhfatul-atfaal": "Weekly, from 17 October · £45",
  jazariyyah: "Details coming soon",
  "shatibiyya-durrah": "Details coming soon",
  "bayna-yadayk": "Arabic language · Book 1",
};

export function CourseLibrary() {
  const { vw, ww } = useCraft();
  const wide = vw >= 700;
  const cols = vw >= 820 ? 3 : wide ? 2 : 1;
  const side = readablePad(ww, 1200, wide ? 40 : 24);
  const gap = wide ? 24 : 20;
  const cardW = (ww - side * 2 - gap * (cols - 1)) / cols;
  const cardH = cols === 1 ? Math.min(460, Math.max(380, cardW * 1.12)) : cols === 2 ? Math.min(440, cardW) : Math.min(500, Math.max(340, cardW * 1.3));
  return (
    <View style={{ paddingHorizontal: side, paddingTop: wide ? 24 : 16, flexDirection: "row", flexWrap: "wrap", gap }}>
      {publicCourses.map((c, i) => (
        <Animated.View key={c.id} entering={FadeInDown.duration(600).delay(120 + i * 90)} style={{ width: cardW }}>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`${c.title} with ${c.teacher}`}
            onPress={() => router.push(`/course/${c.id}`)}
            style={(({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) => ({ height: cardH, borderRadius: 18, overflow: "hidden", backgroundColor: "#1B2226", opacity: pressed ? 0.9 : 1, transform: [{ translateY: hovered ? -4 : 0 }] })) as never}
          >
            <Image source={images.covers[c.id]} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(14,18,21,0.25)" }]} />
            <LinearGradient colors={["rgba(14,18,21,0)", "rgba(14,18,21,0.94)"]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "66%" }} />
            <Text style={{ position: "absolute", top: 22, left: 22, fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 1.8, color: "rgba(233,238,240,0.85)" }}>COURSE {c.number}</Text>
            <View style={{ position: "absolute", top: 16, right: 16, width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(233,238,240,0.9)", alignItems: "center", justifyContent: "center" }}>
              <Feather name="arrow-up-right" size={17} color="#1B2226" />
            </View>
            <View style={{ position: "absolute", left: 22, right: 22, bottom: 24, gap: 6 }}>
              {c.arabic ? <Text style={{ fontFamily: fonts.arabic, fontSize: wide ? 24 : 22, lineHeight: wide ? 40 : 36, color: "rgba(233,238,240,0.7)", writingDirection: "rtl", alignSelf: "flex-start" }}>{c.arabic}</Text> : null}
              <Text style={{ fontFamily: fonts.display, fontSize: wide ? 30 : 28, lineHeight: wide ? 34 : 32, letterSpacing: -0.6, color: "#E9EEF0" }}>{c.title}</Text>
              <Text style={{ fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20, color: "rgba(233,238,240,0.78)" }}>{c.teacher}</Text>
              <Text style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 1.3, color: "rgba(233,238,240,0.6)", marginTop: 4 }}>{courseLine[c.id]?.toUpperCase()}</Text>
            </View>
          </Pressable>
        </Animated.View>
      ))}
    </View>
  );
}

function SquareButton({ label, onPress, solid }: { label: string; onPress: () => void; solid?: boolean }) {
  const p = useSite();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      style={(({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => ({ minHeight: 50, paddingHorizontal: 24, flexDirection: "row", alignItems: "center", gap: 22, borderWidth: 1, borderColor: solid ? p.action : p.line, backgroundColor: solid ? p.action : "transparent", opacity: pressed ? 0.85 : 1, transform: [{ translateY: hovered ? -2 : 0 }] })) as never}
    >
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: solid ? p.onAction : p.text }}>{label}</Text>
      <Feather name="arrow-up-right" size={18} color={solid ? p.onAction : p.text} />
    </Pressable>
  );
}

/** Closing note: Arabic courses are coming, with the way to the Arabic pathway and fees. */
export function CoursesClose() {
  const p = useSite();
  const { vw, ww } = useCraft();
  const wide = vw >= 700;
  return (
    <View style={{ paddingHorizontal: readablePad(ww, 1200, wide ? 40 : 24), paddingTop: wide ? 80 : 64, gap: 18 }}>
      <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: p.line }} />
      <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.8, color: p.muted, marginTop: 22 }}>ARABIC</Text>
      <Text style={{ fontFamily: fonts.display, fontSize: wide ? 40 : 28, lineHeight: wide ? 46 : 33, letterSpacing: wide ? -1.6 : -0.9, color: p.text }}>
        Looking for <Text style={{ color: p.accent }}>Arabic?</Text>
      </Text>
      <Text style={{ fontFamily: fonts.body, fontSize: wide ? 15.5 : 14, lineHeight: wide ? 25 : 22, color: p.muted, maxWidth: 480 }}>
        Arabic courses are on their way. Explore the Arabic pathway on the roadmap in the meantime.
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 8 }}>
        <SquareButton solid label="Arabic pathway" onPress={() => router.navigate({ pathname: "/roadmap", params: { path: "arabic" } })} />
        <SquareButton label="Plans & fees" onPress={() => router.push("/plans")} />
      </View>
    </View>
  );
}
