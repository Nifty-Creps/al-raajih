/**
 * Account pages, built to match al-raajih.replit.app's sign-in exactly: the institute's
 * dark #1B1B1B page with a faint slate light from the top, a rotating hadith in Amiri over
 * a Playfair italic translation, a centred Playfair title, DM Sans form text, slate labels,
 * square inputs and a full-width slate "Sign in to your study" button.
 */
import { Feather } from "@/components/icon";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { forwardRef, useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions, type TextInputProps } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hadiths, images } from "@/lib/content";
import { fonts } from "@/theme";
import { IS_WEB } from "@/lib/surface";

/** The original site's institute palette for account pages. */
export const auth = {
  bg: "#1B1B1B",
  text: "#F5F5F5",
  muted: "#BDBDBD",
  faint: "#8C8C8C",
  slate: "#B3C6D1",
  input: "#292929",
  inputLine: "rgba(179,198,209,0.3)",
  inputFocus: "rgba(179,198,209,0.75)",
  danger: "#E08A7A",
} as const;

const SUNNAH: Record<string, string> = {
  "Sahih al-Bukhari 5027": "https://sunnah.com/bukhari:5027",
  "Sahih Muslim 2699a": "https://sunnah.com/muslim:2699a",
  "Sahih al-Bukhari 71": "https://sunnah.com/bukhari:71",
};

function Hadith() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % hadiths.length), 9000);
    return () => clearInterval(t);
  }, []);
  const { width } = useWindowDimensions();
  const wide = width >= 700;
  const h = hadiths[i];
  const href = SUNNAH[h.citation];
  return (
    <Animated.View key={i} entering={FadeIn.duration(700)} style={{ alignItems: "center", gap: wide ? 10 : 8, maxWidth: wide ? 680 : 330, alignSelf: "center" }} accessibilityLabel="A rotating reminder from authentic hadith">
      <Text style={{ fontFamily: fonts.arabic, fontSize: wide ? 38 : 24, lineHeight: wide ? 64 : 44, color: auth.text, textAlign: "center", writingDirection: "rtl" }}>{h.arabic}</Text>
      <Text style={{ fontFamily: fonts.displayItalic, fontSize: wide ? 19 : 15, lineHeight: wide ? 28 : 23, color: auth.muted, textAlign: "center" }}>“{h.translation}”</Text>
      <View style={{ width: 28, height: 1, backgroundColor: "rgba(245,245,245,0.35)", marginTop: 4 }} />
      <Pressable accessibilityRole="link" onPress={() => href && void Linking.openURL(href)} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 11.5, letterSpacing: 0.4, color: auth.muted }}>{h.citation}</Text>
        <Feather name="external-link" size={11} color={auth.muted} />
      </Pressable>
    </Animated.View>
  );
}

/** Frame shared by every account screen. `title` and `em` are joined into one Playfair title. */
export function AuthShell({ title, em, intro, cardIntro, children, showHadith = true, footer = "YOUR AL-RAAJIH LEARNING SPACE" }: { kicker?: string; title: string; em?: string; intro?: string; cardIntro?: string; children: ReactNode; showHadith?: boolean; footer?: string }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 700;
  const heading = em ? `${title} ${em}` : title;
  return (
    <View style={{ flex: 1, backgroundColor: auth.bg }}>
      <StatusBar style="light" />
      <LinearGradient pointerEvents="none" colors={["rgba(179,198,209,0.10)", "rgba(179,198,209,0)"]} style={{ position: "absolute", top: 0, left: 0, right: 0, height: 620 }} />
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: wide ? 20 : 22, paddingBottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "rgba(245,245,245,0.08)" }}>
        <Pressable accessibilityRole="link" accessibilityLabel="Al-Raajih Institute home" disabled={!IS_WEB} onPress={() => router.navigate("/")}>
          <Image source={images.logo} style={{ width: 160, height: 42 }} contentFit="contain" />
        </Pressable>
        {IS_WEB || router.canGoBack() ? <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} style={({ pressed }) => ({ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: "rgba(245,245,245,0.18)", alignItems: "center", justifyContent: "center", opacity: pressed ? 0.7 : 1 })}>
          <Feather name="x" size={17} color={auth.text} />
        </Pressable> : null}
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingHorizontal: wide ? 18 : 26, paddingTop: wide ? 72 : 36, paddingBottom: insets.bottom + 28 }}>
          {showHadith ? <Hadith /> : null}
          <Animated.View entering={FadeInDown.duration(500)} style={{ alignItems: "center", marginTop: showHadith ? (wide ? 30 : 46) : 0, gap: wide ? 8 : 10 }}>
            <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: wide ? 52 : 38, lineHeight: wide ? 58 : 44, letterSpacing: wide ? -2.3 : -1.5, color: auth.text, textAlign: "center" }}>{heading}</Text>
            {intro ? <Text style={{ fontFamily: fonts.ui, fontSize: wide ? 14 : 13.5, lineHeight: 21, color: auth.muted, textAlign: "center", maxWidth: wide ? 420 : 330 }}>{intro}</Text> : null}
          </Animated.View>
          <Animated.View entering={FadeInDown.duration(500).delay(90)} style={{ width: "100%", maxWidth: 520, alignSelf: "center", marginTop: wide ? 30 : 40, gap: wide ? 16 : 20 }}>
            {cardIntro ? <Text style={{ fontFamily: fonts.ui, fontSize: 13.5, lineHeight: 22, color: auth.muted, marginBottom: wide ? 4 : 2 }}>{cardIntro}</Text> : null}
            {children}
          </Animated.View>
          <View style={{ flex: 1, minHeight: 48 }} />
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 14, marginTop: 24 }}>
            <Text style={footerText}>AL-RAAJIH INSTITUTE</Text>
            <View style={{ width: 22, height: 1, backgroundColor: "rgba(245,245,245,0.4)" }} />
            <Text style={footerText}>{footer}</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const footerText = { fontFamily: fonts.ui, fontSize: 8.5, letterSpacing: 1.4, color: auth.faint } as const;

type FieldProps = TextInputProps & { label: string; error?: string; hint?: string; secure?: boolean };

/** Square, quiet input with a small uppercase slate label, as on the original site. */
export const AuthField = forwardRef<React.ComponentRef<typeof TextInput>, FieldProps>(function AuthField({ label, error, hint, secure, style, editable = true, ...rest }, ref) {
  const [focus, setFocus] = useState(false);
  const [shown, setShown] = useState(false);
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 10.5, letterSpacing: 0.9, color: auth.slate }}>{label.toUpperCase()}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", minHeight: 54, borderWidth: 1, borderRadius: 2, borderColor: error ? auth.danger : focus ? auth.inputFocus : auth.inputLine, backgroundColor: editable ? auth.input : "#232323" }}>
        <TextInput
          ref={ref}
          {...rest}
          editable={editable}
          secureTextEntry={secure && !shown}
          placeholderTextColor={auth.faint}
          selectionColor={auth.slate}
          onFocus={(e) => { setFocus(true); rest.onFocus?.(e); }}
          onBlur={(e) => { setFocus(false); rest.onBlur?.(e); }}
          style={[{ flex: 1, paddingHorizontal: 15, paddingVertical: 14, fontFamily: fonts.ui, fontSize: 16, color: editable ? auth.text : auth.muted }, Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null, style]}
        />
        {secure ? (
          <Pressable accessibilityRole="button" accessibilityLabel={shown ? "Hide password" : "Show password"} onPress={() => setShown((s) => !s)} style={{ paddingHorizontal: 15, height: 52, justifyContent: "center" }}>
            <Feather name={shown ? "eye-off" : "eye"} size={16} color={auth.faint} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={{ fontFamily: fonts.ui, fontSize: 12, color: auth.danger }}>{error}</Text> : hint ? <Text style={{ fontFamily: fonts.ui, fontSize: 12, color: auth.faint }}>{hint}</Text> : null}
    </View>
  );
});

/**
 * Account-page button. primary: full-width slate block with uppercase DM Sans;
 * secondary: outlined; ghost: a small underlined link (right-aligned when `align` is "right").
 */
export function AuthButton({ label, onPress, loading, kind = "primary", align = "center" }: { label: string; onPress: () => void; loading?: boolean; kind?: "primary" | "secondary" | "ghost"; align?: "center" | "right" | "left"; compact?: boolean; iconRight?: string }) {
  if (kind === "ghost") {
    return (
      <Pressable accessibilityRole="link" onPress={onPress} style={{ alignSelf: align === "right" ? "flex-end" : align === "left" ? "flex-start" : "center", paddingVertical: 4 }}>
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 12.5, color: auth.text }}>{label}</Text>
      </Pressable>
    );
  }
  const primary = kind === "primary";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => ({ minHeight: 54, marginTop: 4, borderRadius: 2, borderWidth: 1, borderColor: auth.slate, backgroundColor: primary ? auth.slate : "transparent", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 10, opacity: loading ? 0.72 : pressed ? 0.88 : 1, transform: [{ translateY: pressed ? 1 : 0 }] })}
    >
      {loading ? <ActivityIndicator size="small" color={primary ? auth.bg : auth.slate} /> : null}
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 11.5, letterSpacing: 1.4, color: primary ? auth.bg : auth.slate }}>{loading ? "PLEASE WAIT…" : label.toUpperCase()}</Text>
    </Pressable>
  );
}

/** Small "Already have an account? Sign in" line. */
export function AuthSwitch({ lead, link, onPress }: { lead: string; link: string; onPress: () => void }) {
  return (
    <Text style={{ fontFamily: fonts.ui, fontSize: 12.5, lineHeight: 20, color: auth.faint, textAlign: "center", marginTop: 10 }}>
      {lead}{" "}
      <Text accessibilityRole="link" onPress={onPress} style={{ fontFamily: fonts.uiBold, color: auth.text, textDecorationLine: "underline" }}>{link}</Text>
    </Text>
  );
}

/** Inline message in the account-page style. */
export function AuthAlert({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "success" | "info" }) {
  const color = tone === "error" ? auth.danger : tone === "success" ? "#9FD0B0" : auth.slate;
  return (
    <View accessibilityRole={tone === "error" ? "alert" : undefined} style={{ borderLeftWidth: 2, borderLeftColor: color, backgroundColor: "rgba(255,255,255,0.03)", paddingVertical: 10, paddingHorizontal: 12 }}>
      <Text style={{ fontFamily: fonts.ui, fontSize: 13, lineHeight: 19, color: auth.text }}>{children}</Text>
    </View>
  );
}
