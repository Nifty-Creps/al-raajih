/**
 * Course page sections. Nothing follows the scroll: the hero is still, and sections
 * animate once as they come into view (see ./motion), so the page scrolls natively and
 * smoothly in Safari, Chrome and the app.
 */
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/components/theme";
import { fonts } from "@/theme";
import { Appear, Breathe, InkIn, RiseLine } from "./motion";

const ivory = "#E9EEF0";
const mist = "rgba(233,238,240,0.74)";
const MAX = 820;

function useW() {
  const { width, height } = useWindowDimensions();
  const w = Math.min(width, MAX);
  return { w, vh: height, wide: w >= 600 };
}

function BackButton() {
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="All courses"
      onPress={() => (router.canGoBack() ? router.back() : router.replace("/courses"))}
      style={{ position: "absolute", zIndex: 10, top: insets.top + 14, left: 18, flexDirection: "row", alignItems: "center", gap: 6, height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: "rgba(14,18,21,0.5)", borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(233,238,240,0.25)" }}
    >
      <Feather name="chevron-left" size={17} color={ivory} />
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13.5, color: ivory }}>Courses</Text>
    </Pressable>
  );
}

/** Full-bleed photograph with a slow push-in, the title rising out of its baseline. */
export function CourseHero({ title, arabic, teacher, plate, detail, cta, onCta }: { title: string; arabic?: string; teacher: string; plate: number; detail: number; cta: string; onCta: () => void }) {
  const { vh, wide } = useW();
  const insets = useSafeAreaInsets();
  const h = Math.max(560, Math.min(vh * 0.92, 860));
  const frameW = wide ? 210 : 118;
  const size = wide ? 76 : 50;
  const lines = title.split(" + ");
  return (
    <View style={{ height: h, overflow: "hidden", backgroundColor: "#0E1215" }}>
      <Breathe style={StyleSheet.absoluteFill}>
        <Image source={plate} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
      </Breathe>
      <LinearGradient colors={["rgba(14,18,21,0.6)", "rgba(14,18,21,0.25)", "rgba(14,18,21,0.97)"]} locations={[0, 0.42, 1]} style={StyleSheet.absoluteFill} />
      {arabic ? (
        <Appear delay={200} duration={1600} lift={0} style={{ position: "absolute", top: insets.top + h * 0.1, right: -12, left: 0, alignItems: "flex-end" }}>
          <Text numberOfLines={1} style={{ fontFamily: fonts.arabic, fontSize: wide ? 140 : 88, lineHeight: wide ? 220 : 146, color: "rgba(233,238,240,0.12)", writingDirection: "rtl" }}>{arabic}</Text>
        </Appear>
      ) : null}
      <Appear delay={500} lift={60} duration={1200} style={{ position: "absolute", top: insets.top + h * (wide ? 0.2 : 0.25), right: wide ? 44 : 22 }}>
        <View style={{ width: frameW, height: frameW * 1.3, borderTopLeftRadius: frameW / 2, borderTopRightRadius: frameW / 2, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, overflow: "hidden", borderWidth: 1, borderColor: "rgba(233,238,240,0.35)", ...Platform.select({ web: { boxShadow: "0 30px 60px rgba(0,0,0,0.55)" } as object, default: { shadowColor: "#000", shadowOpacity: 0.5, shadowRadius: 30, shadowOffset: { width: 0, height: 20 } } }) }}>
          <Image source={detail} style={StyleSheet.absoluteFill} contentFit="cover" />
        </View>
      </Appear>
      <View style={{ position: "absolute", left: 22, right: 22, bottom: 40, gap: 14, maxWidth: 600 }}>
        <View>
          {lines.map((l, i) => (
            <RiseLine key={l} height={Math.round(size * 1.06)} delay={150 + i * 110}>
              <Text style={{ fontFamily: fonts.display, fontSize: size, lineHeight: Math.round(size * 1.06), letterSpacing: wide ? -2 : -1.2, color: ivory }}>{i ? `+ ${l}` : l}</Text>
            </RiseLine>
          ))}
        </View>
        <Appear delay={450}>
          <Text style={{ fontFamily: fonts.body, fontSize: 16.5, lineHeight: 25, color: mist }}>A course with {teacher}.</Text>
        </Appear>
        <Appear delay={560}>
          <Pressable accessibilityRole="button" onPress={onCta} style={{ alignSelf: "flex-start", marginTop: 10, flexDirection: "row", alignItems: "center", gap: 10, height: 50, paddingHorizontal: 22, borderRadius: 25, backgroundColor: "#D7E0E4" }}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: "#1B2226" }}>{cta}</Text>
            <Feather name="arrow-down" size={16} color="#1B2226" />
          </Pressable>
        </Appear>
      </View>
      <BackButton />
    </View>
  );
}

/** Signature moment: the Arabic title is inked in right to left, then three lines follow. */
export function InkAct({ arabic, lines }: { arabic: string; lines: [string, string, string] }) {
  const c = useColors();
  const { wide } = useW();
  return (
    <View style={{ paddingVertical: wide ? 120 : 88, paddingHorizontal: 24, alignItems: "center", gap: 36 }}>
      <InkIn veil={c.bg} rule={c.accent}>
        <Text style={{ fontFamily: fonts.arabic, fontSize: wide ? 76 : 58, lineHeight: wide ? 140 : 112, color: c.text, writingDirection: "rtl", paddingHorizontal: 8 }}>{arabic}</Text>
      </InkIn>
      <View style={{ gap: 12, alignItems: "center" }}>
        {lines.map((l, i) => (
          <Appear key={l} delay={1500 + i * 260}>
            <Text style={{ fontFamily: fonts.displayItalic, fontSize: wide ? 28 : 23, lineHeight: wide ? 36 : 31, color: i === 1 ? c.text : c.muted, textAlign: "center", maxWidth: 540 }}>{l}</Text>
          </Appear>
        ))}
      </View>
    </View>
  );
}

/** What you'll study: a numbered editorial list, each row arriving as it scrolls in. */
export function StudyList({ intro, topics }: { intro: string; topics: { label: string; title: string; copy: string }[] }) {
  const c = useColors();
  const { wide } = useW();
  return (
    <View style={{ paddingHorizontal: 22, paddingVertical: 40, gap: 28 }}>
      <Appear style={{ gap: 12, maxWidth: 600 }}>
        <Text style={{ fontFamily: fonts.display, fontSize: wide ? 52 : 40, lineHeight: wide ? 56 : 44, letterSpacing: -1, color: c.text }}>
          What you’ll <Text style={{ fontFamily: fonts.displayItalic, color: c.accent }}>study.</Text>
        </Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: c.muted }}>{intro}</Text>
      </Appear>
      <View>
        {topics.map((t, i) => (
          <Appear key={t.title} delay={i * 90}>
            <View style={{ flexDirection: wide ? "row" : "column", gap: wide ? 28 : 10, paddingVertical: 26, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.lineStrong }}>
              <View style={{ flexDirection: "row", alignItems: "baseline", gap: 14, width: wide ? 260 : undefined }}>
                <Text style={{ fontFamily: fonts.display, fontSize: wide ? 44 : 34, lineHeight: wide ? 48 : 38, color: c.accent }}>{String(i + 1).padStart(2, "0")}</Text>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 11.5, letterSpacing: 1.6, color: c.muted, flexShrink: 1 }}>{t.label.toUpperCase()}</Text>
              </View>
              <View style={{ flex: wide ? 1 : undefined, gap: 8 }}>
                <Text style={{ fontFamily: fonts.display, fontSize: wide ? 30 : 26, lineHeight: wide ? 35 : 31, color: c.text }}>{t.title}</Text>
                <Text style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: c.muted, maxWidth: 480 }}>{t.copy}</Text>
              </View>
            </View>
          </Appear>
        ))}
      </View>
    </View>
  );
}

/** Plain facts, set as type rather than boxed into cards. */
export function Facts({ items, teacher }: { items: { label: string; value: string }[]; teacher: string }) {
  const c = useColors();
  return (
    <View style={{ paddingHorizontal: 22, paddingVertical: 64, gap: 28 }}>
      {items.map((f, i) => (
        <Appear key={f.label} delay={i * 110}>
          <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.lineStrong, paddingTop: 16, gap: 16 }}>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 14, color: c.muted }}>{f.label}</Text>
            <Text style={{ fontFamily: fonts.display, fontSize: 38, lineHeight: 44, letterSpacing: -0.6, color: c.text }}>{f.value}</Text>
          </View>
        </Appear>
      ))}
      <Appear>
        <Text style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: c.muted }}>
          Taught live by <Text style={{ fontFamily: fonts.bodyBold, color: c.text }}>{teacher}</Text>.
        </Text>
      </Appear>
    </View>
  );
}

