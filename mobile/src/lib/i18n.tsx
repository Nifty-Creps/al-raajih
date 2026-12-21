import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Alert, I18nManager, Platform, StyleSheet, type StyleProp, type TextStyle } from "react-native";
import { useAuth } from "@/providers/auth";
import { AR, AR_PATTERNS } from "./i18n-ar";

/**
 * English / Arabic (Fuṣḥā) for the signed-in app. Signed-out pages stay English. Text components
 * translate their own string content through `tr`, so most screens need no changes; strings
 * built from data use `t("Due {date}", { date })` with a matching entry in i18n-ar.ts.
 */
export type Lang = "en" | "ar";
const KEY = "al-raajih.lang";

let current: Lang = "en";
const LangContext = createContext<{ lang: Lang; chosen: Lang; setLang: (l: Lang) => void }>({ lang: "en", chosen: "en", setLang: () => undefined });

/** Translate a whole string (exact match, surrounding spaces kept). Unknown strings stay English. */
export function tr(s: string, lang: Lang = current): string {
  if (lang !== "ar" || !s) return s;
  const hit = AR[s];
  if (hit !== undefined) return hit;
  const trimmed = s.trim();
  if (trimmed !== s) {
    const inner = AR[trimmed];
    if (inner !== undefined) return s.replace(trimmed, inner);
  }
  for (const [re, fn] of AR_PATTERNS) {
    const m = trimmed.match(re);
    const out = m ? fn(...m) : undefined;
    if (out) return s.replace(trimmed, out);
  }
  return s;
}

/** Translate a template such as "Due {date}", filling its {placeholders}. */
export function t(template: string, vars?: Record<string, string | number>, lang: Lang = current): string {
  const base = tr(template, lang);
  return vars ? base.replace(/\{(\w+)\}/g, (_, k: string) => (vars[k] === undefined ? `{${k}}` : String(vars[k]))) : base;
}

/** Translate React children made of strings (and leave anything else alone). */
export function trChildren(children: ReactNode, lang: Lang): ReactNode {
  if (lang !== "ar") return children;
  if (typeof children === "string") return tr(children, lang);
  if (Array.isArray(children)) {
    // A run of plain strings is joined first, so "Lesson" + " " + "1" style pieces match as one phrase.
    if (children.every((c) => typeof c === "string" || typeof c === "number")) {
      const joined = children.join("");
      const whole = tr(joined, lang);
      if (whole !== joined) return whole;
    }
    return children.map((c) => (typeof c === "string" ? tr(c, lang) : c));
  }
  return children;
}

/** Locale for dates and times: Arabic month and day names with Western digits. */
export function locale(lang: Lang = current) {
  return lang === "ar" ? "ar-u-nu-latn" : "en-GB";
}

export function isArabic() {
  return current === "ar";
}

const ARABIC_FONT: Record<string, string> = {
  PlayfairDisplay_400Regular: "Amiri_400Regular",
  PlayfairDisplay_400Regular_Italic: "Amiri_400Regular",
  PlayfairDisplay_500Medium: "Amiri_700Bold",
  PlayfairDisplay_600SemiBold: "Amiri_700Bold",
  FamiljenGrotesk_400Regular: "IBMPlexSansArabic_400Regular",
  FamiljenGrotesk_500Medium: "IBMPlexSansArabic_500Medium",
  FamiljenGrotesk_600SemiBold: "IBMPlexSansArabic_600SemiBold",
  DMSans_400Regular: "IBMPlexSansArabic_400Regular",
  DMSans_500Medium: "IBMPlexSansArabic_500Medium",
  DMSans_600SemiBold: "IBMPlexSansArabic_600SemiBold",
  MartianMono_400Regular: "IBMPlexSansArabic_500Medium",
  MartianMono_500Medium: "IBMPlexSansArabic_600SemiBold",
};

/**
 * Arabic letters join, so letter-spacing and capitals are dropped, Latin faces are swapped for
 * Arabic ones (Amiri for display, IBM Plex Sans Arabic for text) and lines get a little more air.
 */
export function arabicStyle(style: StyleProp<TextStyle>, lang: Lang): StyleProp<TextStyle> {
  if (lang !== "ar") return style;
  const flat = StyleSheet.flatten(style) ?? {};
  const family = flat.fontFamily ? ARABIC_FONT[flat.fontFamily] : undefined;
  if (!family && flat.fontFamily) return style; // already Arabic (Amiri, Amiri Quran)
  const size = flat.fontSize ?? 15;
  const display = family?.startsWith("Amiri");
  const lineHeight = flat.lineHeight ? Math.max(flat.lineHeight, Math.round(size * (display ? 1.55 : 1.5))) : undefined;
  return [style, { fontFamily: family ?? "IBMPlexSansArabic_400Regular", writingDirection: flat.textAlign === "center" ? undefined : "rtl", letterSpacing: 0, textTransform: "none", ...(lineHeight ? { lineHeight } : null), ...(display ? { fontSize: Math.round(size * 1.06) } : null) }];
}

function applyDirection(lang: Lang, ask: boolean) {
  const rtl = lang === "ar";
  if (Platform.OS === "web") {
    if (typeof document !== "undefined") {
      document.documentElement.dir = rtl ? "rtl" : "ltr";
      document.documentElement.lang = rtl ? "ar" : "en";
    }
    return;
  }
  if (I18nManager.isRTL !== rtl) {
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
    if (ask) {
      Alert.alert(rtl ? "أعد فتح التطبيق" : "Reopen the app", rtl ? "أغلق التطبيق ثم افتحه ليكتمل الاتجاه من اليمين إلى اليسار." : "Close and reopen the app to finish switching to left-to-right.");
    }
  }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [chosen, setChosen] = useState<Lang>("en");
  useEffect(() => {
    void AsyncStorage.getItem(KEY).then((v) => v === "ar" && setChosen("ar")).catch(() => undefined);
  }, []);
  // Public pages are English; the choice applies once someone is signed in.
  const lang: Lang = user ? chosen : "en";
  current = lang;
  useEffect(() => applyDirection(lang, false), [lang]);
  const value = useMemo(
    () => ({
      lang,
      chosen,
      setLang: (l: Lang) => {
        setChosen(l);
        void AsyncStorage.setItem(KEY, l).catch(() => undefined);
        current = user ? l : "en";
        applyDirection(current, true);
      },
    }),
    [lang, chosen, user],
  );
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/** `t` bound to the current language, re-rendering when it changes. */
export function useT() {
  const { lang } = useLang();
  return useMemo(() => (template: string, vars?: Record<string, string | number>) => t(template, vars, lang), [lang]);
}

// Native confirm dialogs pass plain English strings; translate them on the way out.
const nativeAlert = Alert.alert.bind(Alert);
Alert.alert = (title, message, buttons, options) =>
  nativeAlert(tr(title ?? ""), message ? tr(message) : message, buttons?.map((b) => ({ ...b, text: b.text ? tr(b.text) : b.text })), options);
