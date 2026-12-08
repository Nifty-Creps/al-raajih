/**
 * Al-Raajih design tokens: "Midnight & Gold".
 *
 * One consistent surface across the whole app: a deep blue-black night sky,
 * layered glass-like surfaces, warm illuminated-manuscript gold for actions,
 * and a per-course colour that tints that course's screens.
 *
 * `night` and `paper` are kept as tone names so screens can still ask for the
 * "study" tone, but both now resolve to the same midnight palette; `paper`
 * simply uses a slightly warmer surface for long-form reading.
 */
export const palette = {
  ink: "#070A12",
  ink2: "#0E1320",
  ink3: "#151B2A",
  ink4: "#1E2536",
  teal: "#4FC1B0",
  ivory: "#F6F2E9",
  mist: "#C8CCD6",
  fog: "#9BA2B0",
  smoke: "#646B7A",
  gold: "#E3C27D",
  goldBright: "#F3D9A0",
  goldDeep: "#B48D47",
  goldInk: "#1C1406",
  sky: "#8FB7EA",
  slate: "#8FB7EA",
  slateDeep: "#3E5F86",
  brass: "#E3C27D",
  // Legacy names (kept so older screens keep compiling); remapped to the new look.
  paper: "#F6F2E9",
  paper2: "#E9E3D6",
  paper3: "#D9D1C0",
  forest: "#121620",
  olive: "#E3C27D",
  oliveSoft: "rgba(227,194,125,0.14)",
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
};

const night: ThemeColors = {
  bg: palette.ink,
  /** Opaque panel colour for sheets and bars that must not show the background through. */
  solid: "#0B0F18",
  // Glass layers: translucent white over the ambient background.
  surface: "rgba(255,255,255,0.055)",
  raised: "rgba(255,255,255,0.085)",
  elevated: "rgba(255,255,255,0.13)",
  sunken: "rgba(0,0,0,0.28)",
  line: "rgba(255,255,255,0.10)",
  lineStrong: "rgba(255,255,255,0.18)",
  text: palette.ivory,
  muted: palette.fog,
  faint: palette.smoke,
  accent: palette.gold,
  accentSoft: "rgba(227,194,125,0.14)",
  accentInk: palette.gold,
  onAccent: palette.goldInk,
  info: palette.sky,
  danger: palette.danger,
  success: palette.success,
  statusBar: "light",
  scheme: "dark",
  blur: "dark",
  glassFallback: "rgba(18,23,36,0.92)",
  bar: "rgba(9,12,20,0.55)",
  barFallback: "rgba(11,15,24,0.96)",
  sheen: "rgba(255,255,255,0.09)",
  shadow: "rgba(0,0,0,0.5)",
};

/** "Parchment & Forest": the light scheme. Warm paper, the logo's forest ink, deepened gold. */
const day: ThemeColors = {
  bg: "#F6F1E8",
  solid: "#FFFCF6",
  surface: "rgba(255,255,255,0.66)",
  raised: "rgba(255,255,255,0.9)",
  elevated: "#FFFFFF",
  sunken: "rgba(23,42,34,0.05)",
  line: "rgba(23,42,34,0.10)",
  lineStrong: "rgba(23,42,34,0.18)",
  text: "#15241D",
  muted: "#5B655F",
  faint: "#8C928C",
  accent: "#9A712B",
  accentSoft: "rgba(154,113,43,0.11)",
  accentInk: "#80591C",
  onAccent: palette.goldInk,
  info: "#3B6AA3",
  danger: "#B9473A",
  success: "#2E7F55",
  statusBar: "dark",
  scheme: "light",
  blur: "light",
  glassFallback: "rgba(255,252,246,0.96)",
  bar: "rgba(250,246,238,0.72)",
  barFallback: "rgba(250,246,238,0.98)",
  sheen: "rgba(255,255,255,0.5)",
  shadow: "rgba(40,32,18,0.14)",
};

export const tones: Record<Tone, ThemeColors> = {
  night,
  paper: night,
};

export const schemes: Record<Scheme, ThemeColors> = { dark: night, light: day };

/** The logo's forest green, used for brand moments in the light scheme. */
export const forest = "#1F3B2E";


/** Gold gradient used for primary actions and highlights. */
export const goldGradient = ["#F4DCA6", "#E3C27D", "#C9A15A"] as const;

export const courseAccents = {
  "tuhfatul-atfaal": { accent: "#B9CF7A", deep: "#6E8237", soft: "rgba(185,207,122,0.14)", brass: "#B9CF7A", glow: "rgba(185,207,122,0.28)", label: "Olive" },
  jazariyyah: { accent: "#8FB7EA", deep: "#3E5F86", soft: "rgba(143,183,234,0.14)", brass: "#8FB7EA", glow: "rgba(143,183,234,0.28)", label: "Sky" },
  "shatibiyya-durrah": { accent: "#82D6B2", deep: "#3F7A62", soft: "rgba(130,214,178,0.14)", brass: "#82D6B2", glow: "rgba(130,214,178,0.28)", label: "Sage" },
} as const;

export function accentFor(courseId: string | undefined) {
  return courseAccents[courseId as keyof typeof courseAccents] ?? courseAccents["tuhfatul-atfaal"];
}

export const fonts = {
  display: "PlayfairDisplay_500Medium",
  displayItalic: "PlayfairDisplay_400Regular_Italic",
  displayBold: "PlayfairDisplay_600SemiBold",
  body: "FamiljenGrotesk_400Regular",
  bodyMedium: "FamiljenGrotesk_500Medium",
  bodyBold: "FamiljenGrotesk_600SemiBold",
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
