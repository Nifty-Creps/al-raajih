import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import { readJson, writeJson } from "@/lib/storage";
import { schemes, type Scheme, type ThemeColors, type Tone } from "@/theme";

export type SchemeMode = "system" | "light" | "dark";

const ToneContext = createContext<Tone>("night");
const SchemeContext = createContext<{ mode: SchemeMode; scheme: Scheme; setMode: (mode: SchemeMode) => void }>({
  mode: "system",
  scheme: "dark",
  setMode: () => {},
});

const MODE_KEY = "al-raajih.scheme";

/** Light / dark / follow-the-device appearance, remembered on this device. */
export function SchemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<SchemeMode>("system");
  useEffect(() => {
    readJson<SchemeMode>(MODE_KEY, "system").then(setModeState);
  }, []);
  const setMode = useCallback((next: SchemeMode) => {
    setModeState(next);
    void writeJson(MODE_KEY, next);
  }, []);
  const scheme: Scheme = mode === "system" ? (system === "light" ? "light" : "dark") : mode;
  const value = useMemo(() => ({ mode, scheme, setMode }), [mode, scheme, setMode]);
  return <SchemeContext.Provider value={value}>{children}</SchemeContext.Provider>;
}

export function useScheme() {
  return useContext(SchemeContext);
}

export function ToneProvider({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <ToneContext.Provider value={tone}>{children}</ToneContext.Provider>;
}

export function useTone(): Tone {
  return useContext(ToneContext);
}

export function useColors(): ThemeColors {
  return schemes[useContext(SchemeContext).scheme];
}
