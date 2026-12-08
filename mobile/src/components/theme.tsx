import { createContext, useContext, type ReactNode } from "react";
import { tones, type ThemeColors, type Tone } from "@/theme";

const ToneContext = createContext<Tone>("night");

export function ToneProvider({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <ToneContext.Provider value={tone}>{children}</ToneContext.Provider>;
}

export function useTone(): Tone {
  return useContext(ToneContext);
}

export function useColors(): ThemeColors {
  return tones[useContext(ToneContext)];
}
