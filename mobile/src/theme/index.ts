import { Platform } from "react-native";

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
  ink: "#07090D",
  ink2: "#0E1117",
  ink3: "#151922",
  ink4: "#1D2230",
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

type Keys = "bg" | "surface" | "raised" | "elevated" | "sunken" | "line" | "lineStrong" | "text" | "muted" | "faint" | "accent" | "accentSoft" | "accentInk" | "onAccent" | "info" | "danger" | "success";
export type ThemeColors = Record<Keys, string> & { statusBar: "light" | "dark" };

const night: ThemeColors = {
  bg: palette.ink,
  surface: palette.ink2,
  raised: palette.ink3,
  elevated: palette.ink4,
  sunken: "#05070A",
  line: "rgba(255,255,255,0.07)",
  lineStrong: "rgba(255,255,255,0.14)",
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
};

export const tones: Record<Tone, ThemeColors> = {
  night,
  paper: { ...night, surface: "#0F1219", raised: "#161A23" },
};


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
  arabic: Platform.select({ ios: "Geeza Pro", default: undefined }),
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;

/** Bottom padding that keeps content clear of the floating tab bar. */
export const TAB_BAR_SPACE = 128;
