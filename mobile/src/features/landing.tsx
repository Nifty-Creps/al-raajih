/**
 * Public landing page: an editorial composition in the institute's charcoal and slate.
 * Big serif type, a mihrab-arch window onto the manuscript, a slow ticker of the
 * disciplines, the course library as an index, and a quiet, confident close.
 * Copy follows the original al-raajih.replit.app wording.
 */
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { YouTube } from "@/components/youtube";
import { arabicTeachers as teachers, images, INSTITUTE, publicCourses, scholars, whatsappUrl } from "@/lib/content";
import { fonts } from "@/theme";
import { Appear, Breathe, Marquee, RiseLine } from "./motion";
import { PRIVATE_LESSON_PRICE, useSite } from "./visitor";

const PAD = 22;
const COLUMN = 820;

function useLayout() {
  const { width } = useWindowDimensions();
  const w = Math.min(width, COLUMN);
  return { w, wide: w >= 640 };
}

function Label({ children, color }: { children: string; color: string }) {
  return <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 2.4, textTransform: "uppercase", color }}>{children}</Text>;
}

function Arrow({ label, onPress, solid, color, fill }: { label: string; onPress: () => void; solid?: boolean; color: string; fill: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        height: 52,
        paddingHorizontal: 22,
        borderRadius: 26,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        backgroundColor: solid ? fill : "transparent",
        borderWidth: solid ? 0 : 1,
        borderColor: color,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: solid ? (fill === "#1B2226" ? "#F3F5F6" : "#1B2226") : color }}>{label}</Text>
      <Feather name="arrow-up-right" size={16} color={solid ? (fill === "#1B2226" ? "#F3F5F6" : "#1B2226") : color} />
    </Pressable>
  );
}

/* ---------------------------------------------------------------- Hero */

function Hero() {
  const p = useSite();
  const { w, wide } = useLayout();
  const size = wide ? Math.min(112, w * 0.12) : Math.min(76, w * 0.19);
  const lh = Math.round(size * 1.02);
  const archW = wide ? 250 : Math.min(170, w * 0.42);
  return (
    <View style={{ paddingHorizontal: PAD, paddingTop: wide ? 48 : 28, paddingBottom: wide ? 72 : 48 }}>
      <Appear delay={50}>
        <Label color={p.muted}>{"Al-Raajih · London · Qur’an · Arabic"}</Label>
      </Appear>
      <View style={{ marginTop: wide ? 36 : 26 }}>
        <RiseLine height={lh} delay={120}>
          <Text style={{ fontFamily: fonts.display, fontSize: size, lineHeight: lh, letterSpacing: -size * 0.045, color: p.text }}>Nurturing</Text>
        </RiseLine>
        <RiseLine height={lh} delay={230}>
          <Text style={{ fontFamily: fonts.displayItalic, fontSize: size, lineHeight: lh, letterSpacing: -size * 0.04, color: p.accent }}>Quranic</Text>
        </RiseLine>
        <RiseLine height={lh} delay={340}>
          <Text style={{ fontFamily: fonts.display, fontSize: size, lineHeight: lh, letterSpacing: -size * 0.045, color: p.text }}>Heritage.</Text>
        </RiseLine>
      </View>

      {wide ? <HeroArch archW={archW} /> : null}

      <Appear delay={520} style={{ marginTop: wide ? 34 : 26, maxWidth: wide ? 380 : 300 }}>
        <Text style={{ fontFamily: fonts.body, fontSize: wide ? 17 : 15.5, lineHeight: wide ? 27 : 24, color: p.muted }}>
          Authentic Quranic education, where traditional systems meet modern learning methods.
        </Text>
      </Appear>
      <Appear delay={620} style={{ flexDirection: "row", gap: 10, marginTop: 28, flexWrap: "wrap" }}>
        <Arrow label="Begin your journey" onPress={() => router.navigate("/contact")} solid color={p.text} fill={p.action} />
        <Arrow label="Roadmap" onPress={() => router.navigate("/roadmap")} color={p.light ? "rgba(27,34,38,0.35)" : "rgba(233,238,240,0.3)"} fill={p.action} />
      </Appear>
      {wide ? null : <HeroArch archW={w - PAD * 2} phone />}
    </View>
  );
}

/** Mihrab-arch window onto the manuscript: beside the type on wide screens, a tall arch under it on phones. */
function HeroArch({ archW, phone }: { archW: number; phone?: boolean }) {
  const p = useSite();
  const h = phone ? archW * 1.05 : archW * 1.45;
  return (
    <Appear delay={phone ? 700 : 420} lift={40} style={phone ? { marginTop: 40 } : { position: "absolute", right: PAD, top: 70 }}>
      <View style={{ width: archW, height: h, borderTopLeftRadius: archW / 2, borderTopRightRadius: archW / 2, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, overflow: "hidden", backgroundColor: "#1B2226" }}>
        <Breathe style={StyleSheet.absoluteFill}>
          <Image source={images.manuscript} style={StyleSheet.absoluteFill} contentFit="cover" />
        </Breathe>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(14,18,21,0.12)" }]} />
      </View>
      <Text style={{ fontFamily: fonts.arabic, fontSize: phone ? 15 : 17, lineHeight: phone ? 28 : 30, color: p.muted, textAlign: "center", marginTop: 8, writingDirection: "rtl" }}>معهد الراجح</Text>
    </Appear>
  );
}

/* ---------------------------------------------------------------- Ticker */

const DISCIPLINES = ["Qur’an", "Tajwīd", "Hifz", "Qirā’āt", "Arabic", "Balāghah", "Ijāzah"];

function Ticker() {
  const p = useSite();
  const { wide } = useLayout();
  return (
    <View style={{ borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: p.light ? "rgba(27,34,38,0.18)" : "rgba(233,238,240,0.16)", paddingVertical: wide ? 22 : 16 }}>
      <Marquee seconds={38}>
        {DISCIPLINES.map((d) => (
          <View key={d} style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={{ fontFamily: fonts.displayItalic, fontSize: wide ? 44 : 32, lineHeight: wide ? 54 : 40, color: p.text, paddingHorizontal: wide ? 26 : 18 }}>{d}</Text>
            <View style={{ width: 7, height: 7, transform: [{ rotate: "45deg" }], backgroundColor: p.accent }} />
          </View>
        ))}
      </Marquee>
    </View>
  );
}

/* ---------------------------------------------------------------- Statement */

function Statement() {
  const p = useSite();
  const { wide } = useLayout();
  const size = wide ? 46 : 32;
  return (
    <View style={{ paddingHorizontal: PAD, paddingVertical: wide ? 110 : 80 }}>
      <Appear>
        <Text style={{ fontFamily: fonts.display, fontSize: size, lineHeight: size * 1.18, letterSpacing: -size * 0.025, color: p.text }}>
          Traditional texts. Guided study.{" "}
          <Text style={{ fontFamily: fonts.displayItalic, color: p.muted }}>A living relationship with knowledge.</Text>
        </Text>
      </Appear>
    </View>
  );
}

/* ---------------------------------------------------------------- Course index */

const courseStatus: Record<string, string> = {
  "tuhfatul-atfaal": "Live weekly lessons · Begins 17 October",
  jazariyyah: "Further course details forthcoming",
  "shatibiyya-durrah": "Further course details forthcoming",
};

function CourseIndex() {
  const p = useSite();
  const { wide } = useLayout();
  const line = p.light ? "rgba(27,34,38,0.16)" : "rgba(233,238,240,0.14)";
  const thumb = wide ? 96 : 64;
  return (
    <View style={{ paddingHorizontal: PAD }}>
      <Appear style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: wide ? 28 : 20 }}>
        <View style={{ gap: 12 }}>
          <Label color={p.muted}>The course library</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: wide ? 44 : 34, lineHeight: wide ? 48 : 38, letterSpacing: -1, color: p.text }}>
            Selected <Text style={{ fontFamily: fonts.displayItalic, color: p.accent }}>courses.</Text>
          </Text>
        </View>
        <Pressable accessibilityRole="link" onPress={() => router.navigate("/courses")} style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingBottom: 6 }}>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 14, color: p.muted }}>View all</Text>
          <Feather name="arrow-right" size={15} color={p.muted} />
        </Pressable>
      </Appear>
      {publicCourses.map((c, i) => (
        <Appear key={c.id} delay={i * 90}>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`${c.title} with ${c.teacher}`}
            onPress={() => router.push(`/course/${c.id}`)}
            style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: wide ? 24 : 14, paddingVertical: wide ? 26 : 20, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: i === publicCourses.length - 1 ? StyleSheet.hairlineWidth : 0, borderColor: line, opacity: pressed ? 0.75 : 1 })}
          >
            <View style={{ width: thumb, height: thumb * 1.3, borderTopLeftRadius: thumb / 2, borderTopRightRadius: thumb / 2, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, overflow: "hidden", backgroundColor: "#1B2226" }}>
              <Image source={images.covers[c.id]} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 2, color: p.muted }}>{c.number}</Text>
              <Text style={{ fontFamily: fonts.display, fontSize: wide ? 40 : 27, lineHeight: wide ? 44 : 31, letterSpacing: -0.8, color: p.text }}>{c.title}</Text>
              <Text style={{ fontFamily: fonts.body, fontSize: wide ? 15 : 13.5, lineHeight: 20, color: p.muted }}>{c.teacher} · {courseStatus[c.id]}</Text>
            </View>
            {wide && c.arabic ? <Text style={{ fontFamily: fonts.arabic, fontSize: 26, lineHeight: 44, color: p.muted, writingDirection: "rtl" }}>{c.arabic}</Text> : null}
            <View style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: line, alignItems: "center", justifyContent: "center" }}>
              <Feather name="arrow-up-right" size={18} color={p.text} />
            </View>
          </Pressable>
        </Appear>
      ))}
    </View>
  );
}

/* ---------------------------------------------------------------- Private lessons */

function Private() {
  const p = useSite();
  const { wide } = useLayout();
  const fg = p.onAction;
  const soft = p.light ? "rgba(243,245,246,0.72)" : "rgba(27,34,38,0.68)";
  return (
    <Appear style={{ marginHorizontal: PAD }}>
      <Pressable accessibilityRole="link" accessibilityLabel={`Private lessons, ${PRIVATE_LESSON_PRICE} per session`} onPress={() => router.push("/private-lessons")} style={{ borderRadius: 28, backgroundColor: p.action, padding: wide ? 40 : 26, overflow: "hidden" }}>
        <Label color={soft}>One-to-one</Label>
        <View style={{ flexDirection: wide ? "row" : "column", justifyContent: "space-between", alignItems: wide ? "flex-end" : "flex-start", gap: 18, marginTop: 18 }}>
          <View style={{ gap: 10, maxWidth: 380 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: wide ? 46 : 36, lineHeight: wide ? 50 : 40, letterSpacing: -1, color: fg }}>
              Private <Text style={{ fontFamily: fonts.displayItalic }}>lessons.</Text>
            </Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 15.5, lineHeight: 23, color: soft }}>Qur’an, tajwid, hifz or Arabic with an institute teacher, at times that suit you.</Text>
          </View>
          <View style={{ alignItems: wide ? "flex-end" : "flex-start" }}>
            <Text style={{ fontFamily: fonts.display, fontSize: wide ? 96 : 72, lineHeight: wide ? 100 : 76, letterSpacing: -3, color: fg }}>{PRIVATE_LESSON_PRICE}</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 14, color: soft }}>per session</Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 26 }}>
          <View style={{ flexDirection: "row" }}>
            {teachers.slice(0, 4).map((t, i) => (
              <Image key={t.name} source={t.image} style={{ width: 36, height: 36, borderRadius: 18, marginLeft: i ? -10 : 0, borderWidth: 2, borderColor: p.action }} contentFit="cover" />
            ))}
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: fg }}>See how it works</Text>
            <Feather name="arrow-right" size={17} color={fg} />
          </View>
        </View>
      </Pressable>
    </Appear>
  );
}

/* ---------------------------------------------------------------- Scholars */

function Scholars() {
  const p = useSite();
  const { w, wide } = useLayout();
  const card = wide ? Math.floor((w - PAD * 2 - 32) / 3) : 200;
  const items = scholars.map((s, i) => (
    <Appear key={s.index} delay={i * 110} style={{ width: card }}>
      <Pressable accessibilityRole="link" accessibilityLabel={`${s.name}, ${s.field}`} onPress={() => router.push("/about")}>
        <View style={{ width: card, height: card * 1.32, borderTopLeftRadius: card / 2, borderTopRightRadius: card / 2, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, overflow: "hidden", backgroundColor: p.light ? "#D5DDE1" : "#1B2226" }}>
          <Image source={s.image} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={250} />
        </View>
        <Text style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 1.8, color: p.muted, marginTop: 14 }}>{s.field}</Text>
        <Text style={{ fontFamily: fonts.display, fontSize: 20, lineHeight: 25, color: p.text, marginTop: 6 }}>{s.name}</Text>
      </Pressable>
    </Appear>
  ));
  return (
    <View>
      <Appear style={{ paddingHorizontal: PAD, gap: 12, marginBottom: 28 }}>
        <Label color={p.muted}>{"Knowledge & transmission"}</Label>
        <Text style={{ fontFamily: fonts.display, fontSize: wide ? 44 : 34, lineHeight: wide ? 48 : 38, letterSpacing: -1, color: p.text }}>
          Endorsed by <Text style={{ fontFamily: fonts.displayItalic, color: p.accent }}>leading scholars.</Text>
        </Text>
      </Appear>
      {wide ? (
        <View style={{ flexDirection: "row", gap: 16, paddingHorizontal: PAD }}>{items}</View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16, paddingHorizontal: PAD }}>{items}</ScrollView>
      )}
    </View>
  );
}

/* ---------------------------------------------------------------- Routes */

function Routes() {
  const p = useSite();
  const { wide } = useLayout();
  const line = p.light ? "rgba(27,34,38,0.16)" : "rgba(233,238,240,0.14)";
  const routes = [
    { path: "quran", name: "The Qur’an", arabic: "القرآن", stages: "Seven stages", detail: "From Qaaidah Essentials to the Complete Ijazah Program." },
    { path: "arabic", name: "Arabic", arabic: "العربية", stages: "Three stages", detail: "From foundational essentials to advanced study." },
  ];
  return (
    <View style={{ paddingHorizontal: PAD }}>
      <Appear style={{ gap: 12, marginBottom: 20 }}>
        <Label color={p.muted}>Study roadmaps</Label>
        <Text style={{ fontFamily: fonts.display, fontSize: wide ? 44 : 34, lineHeight: wide ? 48 : 38, letterSpacing: -1, color: p.text }}>
          Choose your <Text style={{ fontFamily: fonts.displayItalic, color: p.accent }}>study route.</Text>
        </Text>
      </Appear>
      {routes.map((r, i) => (
        <Appear key={r.path} delay={i * 90}>
          <Pressable accessibilityRole="link" accessibilityLabel={`${r.name} roadmap`} onPress={() => router.navigate({ pathname: "/roadmap", params: { path: r.path } })} style={({ pressed }) => ({ paddingVertical: wide ? 30 : 24, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: i === 1 ? StyleSheet.hairlineWidth : 0, borderColor: line, gap: 8, opacity: pressed ? 0.75 : 1 })}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={{ fontFamily: fonts.display, fontSize: wide ? 56 : 40, lineHeight: wide ? 62 : 46, letterSpacing: -1.5, color: p.text }}>{r.name}</Text>
              <Text style={{ fontFamily: fonts.arabic, fontSize: wide ? 34 : 26, lineHeight: wide ? 56 : 44, color: p.muted, writingDirection: "rtl" }}>{r.arabic}</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
              <Text style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: p.muted, flex: 1 }}>
                <Text style={{ fontFamily: fonts.bodyBold, color: p.text }}>{r.stages}.</Text> {r.detail}
              </Text>
              <Feather name="arrow-right" size={19} color={p.text} />
            </View>
          </Pressable>
        </Appear>
      ))}
    </View>
  );
}

/* ---------------------------------------------------------------- Note + close */

function Note() {
  const p = useSite();
  return (
    <Appear style={{ paddingHorizontal: PAD, gap: 16 }}>
      <Label color={p.muted}>A note from the institute</Label>
      <View style={{ borderRadius: 18, overflow: "hidden" }}>
        <YouTube id={INSTITUTE.introVideoId} title="Introduction to Al-Raajih Institute" />
      </View>
    </Appear>
  );
}

function Close() {
  const p = useSite();
  const { wide } = useLayout();
  const size = wide ? 96 : 58;
  return (
    <View style={{ paddingHorizontal: PAD, paddingTop: wide ? 120 : 90, paddingBottom: 30 }}>
      <Appear>
        <Label color={p.muted}>Begin where you are</Label>
      </Appear>
      <View style={{ marginTop: 22 }}>
        <RiseLine height={Math.round(size * 1.04)}>
          <Text style={{ fontFamily: fonts.display, fontSize: size, lineHeight: Math.round(size * 1.04), letterSpacing: -size * 0.04, color: p.text }}>The next step</Text>
        </RiseLine>
        <RiseLine height={Math.round(size * 1.1)} delay={110}>
          <Text style={{ fontFamily: fonts.display, fontSize: size, lineHeight: Math.round(size * 1.1), letterSpacing: -size * 0.04, color: p.text }}>
            starts <Text style={{ fontFamily: fonts.displayItalic, color: p.accent }}>here.</Text>
          </Text>
        </RiseLine>
      </View>
      <Appear delay={200} style={{ flexDirection: "row", gap: 10, marginTop: 32, flexWrap: "wrap" }}>
        <Arrow label="Begin your journey" onPress={() => router.navigate("/contact")} solid color={p.text} fill={p.action} />
        <Arrow label="Learner portal" onPress={() => router.navigate("/portal")} color={p.light ? "rgba(27,34,38,0.35)" : "rgba(233,238,240,0.3)"} fill={p.action} />
      </Appear>
      <View style={{ marginTop: wide ? 100 : 72, paddingTop: 22, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.light ? "rgba(27,34,38,0.16)" : "rgba(233,238,240,0.14)", flexDirection: wide ? "row" : "column", justifyContent: "space-between", gap: 14 }}>
        <Text style={{ fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20, color: p.muted }}>{INSTITUTE.addressLines.join(", ")}</Text>
        <View style={{ flexDirection: "row", gap: 20 }}>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(`mailto:${INSTITUTE.email}`)}>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13.5, color: p.text }}>{INSTITUTE.email}</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(whatsappUrl("Assalamu alaikum"))}>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13.5, color: p.text }}>WhatsApp</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export function Landing() {
  const { wide } = useLayout();
  const gap = wide ? 120 : 88;
  return (
    <View>
      <Hero />
      <Ticker />
      <Statement />
      <CourseIndex />
      <View style={{ height: gap }} />
      <Private />
      <View style={{ height: gap }} />
      <Scholars />
      <View style={{ height: gap }} />
      <Routes />
      <View style={{ height: gap }} />
      <Note />
      <Close />
    </View>
  );
}
