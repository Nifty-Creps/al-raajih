import { FontAwesome5 } from "@expo/vector-icons";
import { Image } from "expo-image";
import qrcode from "qrcode-generator";
import { useEffect, useMemo } from "react";
import { Linking, Platform, Text, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from "react-native-reanimated";
import { Feather } from "@/components/icon";
import { useCraft } from "@/features/scroll-craft";
import { mono, PressCard, useSite } from "@/features/visitor";
import { ANDROID_APP_URL, SITE_URL } from "@/lib/surface";
import { fonts } from "@/theme";

const SCREENS = {
  home: require("../../assets/images/app/home.jpg"),
  hifz: require("../../assets/images/app/hifz.jpg"),
  arabic: require("../../assets/images/app/home-ar.jpg"),
};
const PHOTO = require("../../assets/images/app/manuscript-slate.jpg");

const PERKS: { icon: React.ComponentProps<typeof Feather>["name"]; label: string }[] = [
  { icon: "play-circle", label: "Lessons & quizzes" },
  { icon: "calendar", label: "Classes & homework" },
  { icon: "bell", label: "Daily hifz plan" },
  { icon: "message-circle", label: "Your teacher" },
  { icon: "globe", label: "English or العربية" },
];

/** A phone frame around a real screen from the app, drifting gently. */
function Phone({ source, width, tilt = 0, delay = 0, style }: { source: number; width: number; tilt?: number; delay?: number; style?: object }) {
  const drift = useSharedValue(0);
  useEffect(() => {
    drift.value = withDelay(delay, withRepeat(withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [delay, drift]);
  const float = useAnimatedStyle(() => ({ transform: [{ translateY: -10 * drift.value }, { rotate: `${tilt}deg` }] }));
  const height = Math.round(width * 2.164);
  const bezel = Math.max(6, Math.round(width * 0.03));
  return (
    <Animated.View style={[{ position: "absolute", width, height, borderRadius: width * 0.16, backgroundColor: "#07090A", padding: bezel, shadowColor: "#000", shadowOpacity: 0.5, shadowRadius: 40, shadowOffset: { width: 0, height: 24 }, elevation: 16 }, style, float]}>
      <View style={{ flex: 1, borderRadius: width * 0.16 - bezel, overflow: "hidden", backgroundColor: "#E9EDEF" }}>
        <Image source={source} style={{ width: "100%", height: "100%" }} contentFit="cover" contentPosition="top" />
      </View>
      <View style={{ position: "absolute", top: bezel + width * 0.03, alignSelf: "center", left: width / 2 - width * 0.14, width: width * 0.28, height: width * 0.075, borderRadius: 20, backgroundColor: "#07090A" }} />
    </Animated.View>
  );
}

/** Desktop visitors scan to open the download page on their phone. Points at /download, which never changes. */
function QrCard({ light, text, muted, line }: { light: boolean; text: string; muted: string; line: string }) {
  const uri = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(`${SITE_URL}/download`);
    qr.make();
    return qr.createDataURL(6, 2);
  }, []);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 16, paddingTop: 26, marginTop: 6, borderTopWidth: 1, borderTopColor: line, alignSelf: "flex-start" }}>
      <View style={{ padding: 6, backgroundColor: "#FFFFFF", borderRadius: 10, borderWidth: light ? 1 : 0, borderColor: line }}>
        <Image source={{ uri }} style={{ width: 84, height: 84 }} contentFit="contain" accessibilityLabel="QR code for the Al-Raajih app download page" />
      </View>
      <View style={{ gap: 4, flexShrink: 1 }}>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: text }}>On your computer?</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: muted }}>Scan with your phone’s camera to get the app there.</Text>
      </View>
    </View>
  );
}

function StoreBadge({ brand, small, label, onPress, compact }: { brand: "google-play" | "apple"; small: string; label: string; onPress?: () => void; compact?: boolean }) {
  const soon = !onPress;
  const body = (
    <>
      <FontAwesome5 name={brand} brand size={(brand === "apple" ? 26 : 22) * (compact ? 0.85 : 1)} color="#FFFFFF" />
      <View>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: compact ? 9 : 10.5, letterSpacing: 0.4, color: "rgba(255,255,255,0.78)", textTransform: "uppercase" }}>{small}</Text>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: compact ? 15.5 : 18, lineHeight: compact ? 19 : 21, color: "#FFFFFF" }}>{label}</Text>
      </View>
    </>
  );
  const shape = { height: compact ? 50 : 58, paddingLeft: compact ? 12 : 16, paddingRight: compact ? 14 : 22, borderRadius: 12, backgroundColor: "#0B0D0E", flexDirection: "row" as const, alignItems: "center" as const, gap: compact ? 9 : 12, minWidth: compact ? 0 : 182, opacity: soon ? 0.55 : 1 };
  if (soon) return <View accessibilityLabel={`${label}, ${small}`} style={shape}>{body}</View>;
  return <PressCard label={`${small} ${label}`} onPress={onPress!} style={shape}>{body}</PressCard>;
}

/** Large faint rings behind the phones, like ripples spreading from the app. */
function Rings({ color, cx, cy }: { color: string; cx: number | string; cy: number | string }) {
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: cx as number, top: cy as number, width: 0, height: 0 }}>
      {[260, 420, 600, 800, 1020].map((d) => (
        <View key={d} style={{ position: "absolute", left: -d / 2, top: -d / 2, width: d, height: d, borderRadius: d / 2, borderWidth: 1, borderColor: color }} />
      ))}
    </View>
  );
}

/** "Get the app": the website's way into the learner portal, which lives only in the app. */
export function DownloadSection({ index = "05" }: { index?: string }) {
  const p = useSite();
  const { vw, gutter } = useCraft();
  const wide = vw >= 960;
  const narrow = vw < 700;
  const side = (narrow ? 16 : 40) + gutter;
  const desktop = Platform.OS === "web" && vw >= 900;
  const ring = p.light ? "rgba(69,93,107,0.14)" : "rgba(173,191,202,0.12)";
  const panel = p.light ? "#DDE5E9" : "#151B1F";
  const badges = (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: wide ? "flex-start" : "center" }}>
      <StoreBadge compact={narrow} brand="google-play" small="Get it for" label="Android" onPress={() => void Linking.openURL(ANDROID_APP_URL)} />
      <StoreBadge compact={narrow} brand="apple" small="Coming soon" label="App Store" />
    </View>
  );
  const perks = (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: wide ? "flex-start" : "center" }}>
      {PERKS.map((k) => (
        <View key={k.label} style={{ flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 12, height: 32, borderRadius: 16, backgroundColor: p.light ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.05)" }}>
          <Feather name={k.icon} size={13} color={p.accent} />
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13, color: p.text }}>{k.label}</Text>
        </View>
      ))}
    </View>
  );
  const kicker = (
    <Text style={[mono(p.muted, narrow ? 9 : 10), { textAlign: wide ? "left" : "center" }]}>
      <Text style={{ color: p.accent }}>{index}</Text>
      {"   "}The Al-Raajih app
    </Text>
  );
  const title = (
    <Text style={{ fontFamily: fonts.display, fontSize: narrow ? 40 : 58, lineHeight: narrow ? 45 : 64, letterSpacing: narrow ? -1.4 : -2.2, color: p.text, textAlign: wide ? "left" : "center" }}>
      Get the <Text style={{ fontFamily: fonts.displayItalic, color: p.accent }}>app.</Text>
    </Text>
  );
  const lede = (
    <Text style={{ fontFamily: fonts.body, fontSize: narrow ? 15.5 : 17, lineHeight: narrow ? 24 : 27, color: p.muted, maxWidth: 470, textAlign: wide ? "left" : "center", alignSelf: wide ? "flex-start" : "center" }}>
      Lessons, classes, homework and your daily hifz plan, in one place. Enrolled students and teachers sign in with the details the institute gave them.
    </Text>
  );

  if (wide) {
    return (
      <View nativeID="get-the-app" style={{ marginHorizontal: side, marginTop: 96, marginBottom: 8, borderRadius: 32, backgroundColor: panel, overflow: "hidden", flexDirection: "row", minHeight: 620 }}>
        <Rings color={ring} cx="40%" cy="60%" />
        <View style={{ flex: 1, paddingHorizontal: 64, paddingVertical: 64, gap: 22, justifyContent: "center" }}>
          {kicker}
          {title}
          {lede}
          {perks}
          <View style={{ marginTop: 10 }}>{badges}</View>
          {desktop ? <QrCard light={p.light} text={p.text} muted={p.muted} line={ring} /> : null}
        </View>
        <View style={{ flex: 0.95 }}>
          {/* A slate-toned photo strip on the right, with the phones standing across its edge. */}
          <Image source={PHOTO} style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: "74%" }} contentFit="cover" contentPosition="left center" />
          <Phone source={SCREENS.hifz} width={250} tilt={6} delay={900} style={{ left: "50%", marginLeft: -30, top: 130 }} />
          <Phone source={SCREENS.home} width={278} tilt={-4} style={{ left: "50%", marginLeft: -230, top: 70 }} />
        </View>
      </View>
    );
  }
  const phone = narrow ? 190 : 230;
  return (
    <View nativeID="get-the-app" style={{ marginHorizontal: side, marginTop: narrow ? 56 : 88, marginBottom: 8, borderRadius: narrow ? 26 : 32, backgroundColor: panel, overflow: "hidden", paddingTop: narrow ? 44 : 60 }}>
      <Rings color={ring} cx="50%" cy={narrow ? 560 : 640} />
      <View style={{ paddingHorizontal: narrow ? 22 : 48, gap: narrow ? 16 : 20 }}>
        {kicker}
        {title}
        {lede}
        <View style={{ marginTop: 6 }}>{badges}</View>
        {perks}
      </View>
      <View style={{ height: narrow ? 330 : 420, marginTop: narrow ? 26 : 36 }}>
        <Image source={PHOTO} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "78%" }} contentFit="cover" contentPosition="center" />
        <Phone source={SCREENS.home} width={phone} tilt={-14} style={{ left: "50%", marginLeft: -phone - (narrow ? 4 : 30), top: 34 }} />
        <Phone source={SCREENS.arabic} width={phone} tilt={14} delay={900} style={{ left: "50%", marginLeft: narrow ? 4 : 30, top: 34 }} />
      </View>
    </View>
  );
}
