import type { HifzRemind } from "./hifz-store";

export const REMIND_TIMES: Record<Exclude<HifzRemind, "off">, [number, number]> = {
  fajr: [6, 30],
  morning: [8, 30],
  afternoon: [13, 30],
  evening: [19, 30],
};

/** Daily reminders are a phone-app feature; the web app does nothing here. */
export async function askNudgePermission(): Promise<boolean> {
  return false;
}

export async function planNudges(_: { remind: HifzRemind | undefined; lesson: string; streak: number; doneToday: boolean }) {}

export function useNudgeTaps(_open: (url: string) => void) {}
