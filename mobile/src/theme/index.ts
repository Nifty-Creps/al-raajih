import { Platform } from "react-native";

/**
 * Al-Raajih design tokens.
 *
 * Two surfaces, matching the web app's established treatments:
 * - `night`: the institute's near-black / cool-grey editorial palette with a muted
 *   slate-blue accent (public pages, sign-in, admin).
 * - `paper`: the warm study palette used inside the learner and teacher spaces.
 * Per-course accents keep each course's own colour family.
 */
export const palette = {
  ink: "#0E0F11",
  ink2: "#15171B",
  ink3: "#1D2025",
  ink4: "#272B31",
  ivory: "#F2F0EB",
  mist: "#C9CDD3",
  fog: "#9AA0A8",
  smoke: "#6C727B",
  slate: "#A9BBD0",
  slateDeep: "#4E6A87",
  brass: "#C8B58F",
  paper: "#F5F1E8",
  paper2: "#ECE6D8",
  paper3: "#E2DACA",
  forest: "#1E2A21",
  olive: "#5F6E34",
  oliveSoft: "#E4E6CF",
  danger: "#E0796B",
  dangerDeep: "#A8402F",
  success: "#8FB39A",
  successDeep: "#3E6B4B",
} as const;

export type Tone = "night" | "paper";

export const tones = {
  night: {
    bg: palette.ink,
    surface: palette.ink2,
    raised: palette.ink3,
    sunken: "#0A0B0D",
    line: "rgba(255,255,255,0.08)",
    lineStrong: "rgba(255,255,255,0.16)",
    text: palette.ivory,
    muted: palette.fog,
    faint: palette.smoke,
    accent: palette.slate,
    accentInk: palette.ink,
    onAccent: palette.ink,
    danger: palette.danger,
    success: palette.success,
    statusBar: "light" as const,
  },
  paper: {
    bg: palette.paper,
    surface: "#FBF8F2",
    raised: "#FFFFFF",
    sunken: palette.paper2,
    line: "rgba(30,42,33,0.10)",
    lineStrong: "rgba(30,42,33,0.22)",
    text: palette.forest,
    muted: "#5C6359",
    faint: "#8A8F82",
    accent: palette.olive,
    accentInk: palette.olive,
    onAccent: "#FBF8F2",
    danger: palette.dangerDeep,
    success: palette.successDeep,
    statusBar: "dark" as const,
  },
};

export type ThemeColors = (typeof tones)["night"] | (typeof tones)["paper"];

export const courseAccents = {
  "tuhfatul-atfaal": { accent: "#7B8A45", deep: "#5F6E34", soft: "#E4E6CF", brass: "#A88B53", label: "Olive" },
  jazariyyah: { accent: "#8EA6C2", deep: "#4E6A87", soft: "#DCE4EE", brass: "#8EA6C2", label: "Slate" },
  "shatibiyya-durrah": { accent: "#9AB197", deep: "#56715A", soft: "#DDE6DA", brass: "#9AB197", label: "Sage" },
} as const;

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

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 8, md: 14, lg: 20, xl: 28, pill: 999 } as const;
