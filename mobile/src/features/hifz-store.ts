import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useSyncExternalStore } from "react";
import { useAuth } from "@/providers/auth";
import { JUZ, juzMemorised, SURAHS, TOTAL_AYAHS } from "@/lib/quran";

/**
 * Hifz progress, kept on this device per signed-in learner. The three daily parts follow the
 * classical system, named in the app as Lesson (sabaq, new memorisation), Close lesson (sabqī,
 * recent lessons) and Revision (manzil, older portions).
 */
export type Part = "sabaq" | "sabqi" | "manzil";
export type DayLog = { sabaq?: boolean; sabqi?: boolean; manzil?: boolean; added?: number; addedTo?: number };
export type HifzState = {
  memorised: Record<number, number>; // surah -> first N ayahs memorised
  current: number; // surah being memorised now
  dailyNew: number; // ayahs per sabaq
  log: Record<string, DayLog>; // yyyy-mm-dd -> parts done
  /** Answers from the first-time onboarding; absent until the learner builds a plan. */
  profile?: HifzProfile;
  /** The onboarding has been shown once on Home (so it isn't pushed again). */
  offered?: boolean;
};

export type HifzWhy = "allah" | "salah" | "hafiz" | "family";
export type HifzLevel = "new" | "short" | "amma" | "more";
export type HifzRemind = "fajr" | "morning" | "afternoon" | "evening" | "off";
export type HifzProfile = { why: HifzWhy; level: HifzLevel; minutes: number; days: number; remind?: HifzRemind; at: string };

const DEFAULT: HifzState = { memorised: {}, current: 78, dailyNew: 5, log: {} };

/** Short sūrahs most learners already know: al-Fātiḥah and al-ʿAṣr to an-Nās. */
const SHORT = [1, ...Array.from({ length: 12 }, (_, i) => 103 + i)];
const AMMA = [1, ...Array.from({ length: 37 }, (_, i) => 78 + i)];

/** Āyāt of new memorisation per sitting, from the time a learner can give and where they are. */
export function dailyNewFor(minutes: number, level: HifzLevel) {
  const base = minutes >= 45 ? 8 : minutes >= 30 ? 5 : minutes >= 20 ? 3 : 2;
  return level === "new" ? Math.max(1, Math.round(base * 0.6)) : base;
}

let state: HifzState = DEFAULT;
let loadedFor: string | null = null;
let ready = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const storageKey = (uid: string) => `al-raajih.hifz.${uid}`;

async function load(uid: string) {
  if (loadedFor === uid) return;
  loadedFor = uid;
  ready = false;
  try {
    const raw = await AsyncStorage.getItem(storageKey(uid));
    state = raw ? { ...DEFAULT, ...(JSON.parse(raw) as HifzState) } : { ...DEFAULT };
  } catch {
    state = { ...DEFAULT };
  }
  ready = true;
  emit();
}

function set(next: HifzState) {
  state = next;
  emit();
  if (loadedFor) void AsyncStorage.setItem(storageKey(loadedFor), JSON.stringify(next)).catch(() => undefined);
}

export const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function streakOf(log: Record<string, DayLog>) {
  const done = (k: string) => {
    const l = log[k];
    return !!l && (l.sabaq || l.sabqi || l.manzil);
  };
  const d = new Date();
  if (!done(isoDay(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (done(isoDay(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const MILESTONES = [
  { label: "Juz ʿAmma", juz: 1 },
  { label: "5 Juz", juz: 5 },
  { label: "10 Juz", juz: 10 },
  { label: "20 Juz", juz: 20 },
  { label: "Ḥāfiẓ", juz: 30 },
];

export function useHifz() {
  const { user } = useAuth();
  const uid = user?.id ?? "guest";
  useEffect(() => {
    void load(uid);
  }, [uid]);
  const s = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );

  const memorisedAyahs = Object.values(s.memorised).reduce((a, b) => a + b, 0);
  const percent = (memorisedAyahs / TOTAL_AYAHS) * 100;
  const juzProgress = JUZ.map((j) => ({ juz: j.juz, done: juzMemorised(j, s.memorised), total: j.end - j.start }));
  const juzComplete = juzProgress.filter((j) => j.done >= j.total).length;
  const surahsComplete = SURAHS.filter((x) => (s.memorised[x.number] ?? 0) >= x.ayahs).length;
  const today = s.log[isoDay()] ?? {};
  const streak = streakOf(s.log);

  const cur = SURAHS[s.current - 1];
  const curDone = s.memorised[s.current] ?? 0;
  const sabaqFrom = Math.min(curDone + 1, cur.ayahs);
  const sabaqTo = Math.min(curDone + s.dailyNew, cur.ayahs);
  const sabqiFrom = Math.max(1, curDone - 19);
  // Revision (manzil) rotates daily through the juz you have started, a different one each day.
  const started = juzProgress.filter((j) => j.done > 0);
  const dayNumber = Math.floor(Date.now() / 86_400_000);
  const manzilJuz = started.length ? started[dayNumber % started.length].juz : null;

  const plan = {
    sabaq: curDone >= cur.ayahs ? `${cur.name} is complete. Choose your next sūrah.` : `${cur.name} ${sabaqFrom}–${sabaqTo}`,
    sabqi: curDone ? `${cur.name} ${sabqiFrom}–${curDone}` : "Your last memorised portion",
    manzil: manzilJuz ? `Juz ${manzilJuz}` : "Al-Fātiḥah and the short sūrahs you know",
  };

  const ranges = {
    sabaq: curDone < cur.ayahs ? { surah: s.current, from: sabaqFrom, to: sabaqTo } : null,
    sabqi: curDone ? { surah: s.current, from: sabqiFrom, to: curDone } : null,
  };

  const nextMilestone = MILESTONES.find((m) => juzComplete < m.juz) ?? MILESTONES[MILESTONES.length - 1];

  return {
    ...s,
    ready: ready && loadedFor === uid,
    memorisedAyahs,
    percent,
    juzProgress,
    juzComplete,
    surahsComplete,
    today,
    streak,
    plan,
    ranges,
    nextMilestone,
    setSurah: (n: number, count: number) => {
      const max = SURAHS[n - 1].ayahs;
      set({ ...state, memorised: { ...state.memorised, [n]: Math.max(0, Math.min(max, count)) } });
    },
    markOffered: () => set({ ...state, offered: true }),
    setRemind: (remind: HifzRemind) => state.profile && set({ ...state, profile: { ...state.profile, remind } }),
    /** Seed progress and pace from the onboarding answers. Existing progress is kept. */
    completeOnboarding: (answers: Omit<HifzProfile, "at">) => {
      const seed = answers.level === "short" ? SHORT : answers.level === "amma" || answers.level === "more" ? AMMA : [];
      const memorised = { ...state.memorised };
      for (const n of seed) memorised[n] = Math.max(memorised[n] ?? 0, SURAHS[n - 1].ayahs);
      const current = Object.keys(state.memorised).length
        ? state.current
        : answers.level === "new" ? 114 : answers.level === "short" ? 102 : 67;
      set({
        ...state,
        memorised,
        current,
        dailyNew: dailyNewFor(answers.minutes, answers.level),
        profile: { ...answers, at: isoDay() },
        offered: true,
      });
    },
    setCurrent: (n: number) => set({ ...state, current: n }),
    setDailyNew: (n: number) => set({ ...state, dailyNew: Math.max(1, Math.min(30, n)) }),
    toggle: (part: Part) => {
      const key = isoDay();
      const day = state.log[key] ?? {};
      const on = !day[part];
      let memorised = state.memorised;
      let extra: DayLog = {};
      // Completing the sabaq adds the day's new āyāt; undoing it takes exactly those back.
      if (part === "sabaq") {
        if (on) {
          const done = memorised[state.current] ?? 0;
          const added = Math.min(SURAHS[state.current - 1].ayahs, done + state.dailyNew) - done;
          memorised = { ...memorised, [state.current]: done + added };
          extra = { added, addedTo: state.current };
        } else if (day.added && day.addedTo) {
          memorised = { ...memorised, [day.addedTo]: Math.max(0, (memorised[day.addedTo] ?? 0) - day.added) };
          extra = { added: 0, addedTo: undefined };
        }
      }
      set({ ...state, memorised, log: { ...state.log, [key]: { ...day, ...extra, [part]: on } } });
    },
  };
}
