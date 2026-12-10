/**
 * Al-Raajih design tokens: "Charcoal & Slate", the institute website's palette.
 *
 * One look across the whole app: charcoal (dark) or pale grey (light) surfaces,
 * frosted glass, slate-blue accents, and a per-course colour for course screens.
 *
 * Several names (gold, brass, forest...) are historic; they now resolve to the
 * charcoal and slate palette so older screens follow the new look.
 */
export const palette = {
  ink: "#0E1215",
  ink2: "#14191C",
  ink3: "#1B2226",
  ink4: "#242C31",
  teal: "#8FB7C4",
  ivory: "#E9EEF0",
  mist: "#C9D2D7",
  fog: "#97A2A8",
  smoke: "#68737A",
  gold: "#ADBFCA",
  goldBright: "#D7E0E4",
  goldDeep: "#7E95A3",
  goldInk: "#1B2226",
  sky: "#8FB7EA",
  slate: "#ADBFCA",
  slateDeep: "#455D6B",
  brass: "#ADBFCA",
  paper: "#E9EEF0",
  paper2: "#DDE3E6",
  paper3: "#C9D2D7",
  forest: "#1B2226",
  olive: "#ADBFCA",
  oliveSoft: "rgba(173,191,202,0.14)",
  danger: "#F28B7D",
  dangerDeep: "#F28B7D",
  success: "#7FD3A4",
  successDeep: "#7FD3A4",
} as const;

export type Tone = "night" | "paper";

export type Scheme = "dark" | "light";

type Keys = "bg" | "solid" | "surface" | "raised" | "elevated" | "sunken" | "line" | "lineStrong" | "text" | "muted" | "faint" | "accent" | "accentSoft" | "accentInk" | "onAccent" | "info" | "danger" | "success";
export type ThemeColors = Record<Keys, string> & {
  statusBar: "light" | "dark";
  scheme: Scheme;
  /** BlurView tint for glass surfaces. */
  blur: "dark" | "light";
  /** Opaque fill used where blur is not available (Android). */
  glassFallback: string;
  /** Translucent fill laid over blur for bars (headers, composers, tab bar). */
  bar: string;
  barFallback: string;
  sheen: string;
  shadow: string;
  /** Fill for primary actions (ice on dark, ink on light); text on it uses onAccent. */
  gradient: readonly [string, string, string];
};

const night: ThemeColors = {
  bg: palette.ink,
  /** Opaque panel colour for sheets and bars that must not show the background through. */
  solid: "#14191C",
  surface: "rgba(255,255,255,0.05)",
  raised: "rgba(255,255,255,0.08)",
  elevated: "rgba(255,255,255,0.12)",
  sunken: "rgba(0,0,0,0.28)",
  line: "rgba(233,238,240,0.11)",
  lineStrong: "rgba(233,238,240,0.19)",
  text: palette.ivory,
  muted: palette.fog,
  faint: palette.smoke,
  accent: "#ADBFCA",
  accentSoft: "rgba(173,191,202,0.14)",
  accentInk: "#ADBFCA",
  onAccent: "#1B2226",
  info: palette.sky,
  danger: palette.danger,
  success: palette.success,
  statusBar: "light",
  scheme: "dark",
  blur: "dark",
  glassFallback: "rgba(26,31,35,0.95)",
  bar: "rgba(14,18,21,0.55)",
  barFallback: "rgba(20,25,28,0.96)",
  sheen: "rgba(255,255,255,0.08)",
  shadow: "rgba(0,0,0,0.5)",
  gradient: ["#E6ECEF", "#D0DBE0", "#B3C3CB"],
};

/** Light scheme: the website's pale grey with charcoal ink and slate accents. */
const day: ThemeColors = {
  bg: "#E9EDEF",
  solid: "#F6F8F9",
  surface: "rgba(255,255,255,0.55)",
  raised: "rgba(255,255,255,0.85)",
  elevated: "#FFFFFF",
  sunken: "rgba(27,34,38,0.05)",
  line: "rgba(27,34,38,0.10)",
  lineStrong: "rgba(27,34,38,0.18)",
  text: "#1B2226",
  muted: "#5F6A70",
  faint: "#8A949A",
  accent: "#455D6B",
  accentSoft: "rgba(69,93,107,0.11)",
  accentInk: "#3A4F5B",
  onAccent: "#F3F5F6",
  info: "#3B6AA3",
  danger: "#B9473A",
  success: "#2E7F55",
  statusBar: "dark",
  scheme: "light",
  blur: "light",
  glassFallback: "rgba(246,248,249,0.96)",
  bar: "rgba(240,243,245,0.72)",
  barFallback: "rgba(240,243,245,0.98)",
  sheen: "rgba(255,255,255,0.55)",
  shadow: "rgba(27,34,38,0.12)",
  gradient: ["#2C373D", "#1F272B", "#161C1F"],
};

export const tones: Record<Tone, ThemeColors> = {
  night,
  paper: night,
};

export const schemes: Record<Scheme, ThemeColors> = { dark: night, light: day };

/** Ink used to tint the emblem and logo in the light scheme. */
export const forest = "#1B2226";


/** Ice gradient for highlights on dark surfaces (primary buttons use the scheme's `gradient`). */
export const goldGradient = ["#E6ECEF", "#D0DBE0", "#B3C3CB"] as const;

export const courseAccents = {
  "tuhfatul-atfaal": { accent: "#B9CF7A", deep: "#6E8237", soft: "rgba(185,207,122,0.14)", brass: "#B9CF7A", glow: "rgba(185,207,122,0.28)", label: "Olive" },
  jazariyyah: { accent: "#8FB7EA", deep: "#3E5F86", soft: "rgba(143,183,234,0.14)", brass: "#8FB7EA", glow: "rgba(143,183,234,0.28)", label: "Sky" },
  "shatibiyya-durrah": { accent: "#82D6B2", deep: "#3F7A62", soft: "rgba(130,214,178,0.14)", brass: "#82D6B2", glow: "rgba(130,214,178,0.28)", label: "Sage" },
} as const;

export function accentFor(courseId: string | undefined) {
  return courseAccents[courseId as keyof typeof courseAccents] ?? courseAccents["tuhfatul-atfaal"];
}

export const fonts = {
  /** Same faces as al-raajih.replit.app: Playfair Display 400, Familjen Grotesk, Martian Mono; DM Sans on account pages. */
  display: "PlayfairDisplay_400Regular",
  displayItalic: "PlayfairDisplay_400Regular_Italic",
  displayBold: "PlayfairDisplay_600SemiBold",
  body: "FamiljenGrotesk_400Regular",
  bodyMedium: "FamiljenGrotesk_500Medium",
  bodyBold: "FamiljenGrotesk_600SemiBold",
  ui: "DMSans_400Regular",
  uiMedium: "DMSans_500Medium",
  uiBold: "DMSans_600SemiBold",
  mono: "MartianMono_400Regular",
  monoMedium: "MartianMono_500Medium",
  arabic: "Amiri_400Regular",
  arabicBold: "Amiri_700Bold",
  quran: "AmiriQuran_400Regular",
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;

/** Bottom padding that keeps content clear of the floating tab bar. */
export const TAB_BAR_SPACE = 116;
