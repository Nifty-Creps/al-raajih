import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/components/theme";
import { Button, Glass, Screen, Txt, success, tap, type IconName } from "@/components/ui";
import { dailyNewFor, type HifzLevel, type HifzRemind, type HifzWhy, useHifz } from "@/features/hifz-store";
import { askNudgePermission } from "@/features/hifz-nudges";
import { JUZ, juzMemorised, SURAHS } from "@/lib/quran";
import { radius, space } from "@/theme";

type Option<T> = { value: T; label: string; note?: string; icon: IconName };

const WHY: Option<HifzWhy>[] = [
  { value: "allah", label: "To draw closer to Allah", icon: "heart" },
  { value: "salah", label: "To recite more in my ṣalāh", icon: "sunrise" },
  { value: "hafiz", label: "To become a ḥāfiẓ", icon: "award" },
  { value: "family", label: "For my family and future children", icon: "home" },
];
const LEVEL: Option<HifzLevel>[] = [
  { value: "new", label: "I’m just starting", note: "We’ll begin with an-Nās", icon: "feather" },
  { value: "short", label: "A few short sūrahs", note: "Al-Fātiḥah and al-ʿAṣr to an-Nās", icon: "book" },
  { value: "amma", label: "Juz ʿAmma", note: "The 30th juz", icon: "book-open" },
  { value: "more", label: "More than one juz", note: "Fine-tune your sūrahs after", icon: "layers" },
];
const MINUTES: Option<number>[] = [
  { value: 10, label: "10 minutes", note: "A gentle start", icon: "clock" },
  { value: 20, label: "20 minutes", note: "Steady and sustainable", icon: "clock" },
  { value: 30, label: "30 minutes", note: "Real momentum", icon: "clock" },
  { value: 45, label: "45 minutes or more", note: "Serious pace", icon: "zap" },
];
const DAYS: Option<number>[] = [
  { value: 7, label: "Every day", icon: "calendar" },
  { value: 5, label: "Five days a week", icon: "calendar" },
  { value: 3, label: "Three days a week", icon: "calendar" },
];

const REMIND: Option<HifzRemind>[] = [
  { value: "fajr", label: "After Fajr", note: "Around 6:30 am", icon: "sunrise" },
  { value: "morning", label: "Morning", note: "Around 8:30 am", icon: "sun" },
  { value: "afternoon", label: "After Ẓuhr", note: "Around 1:30 pm", icon: "cloud" },
  { value: "evening", label: "Evening", note: "Around 7:30 pm", icon: "moon" },
  { value: "off", label: "No reminders", icon: "bell-off" },
];

const STEPS = [
  { kicker: "Your intention", title: "Why are you memorising the Qur’an?", options: WHY },
  { kicker: "Where you are", title: "How much do you know by heart?", options: LEVEL },
  { kicker: "Your time", title: "How long can you give each day?", options: MINUTES },
  { kicker: "Your rhythm", title: "How often will you sit with it?", options: DAYS },
  { kicker: "A gentle nudge", title: "When should we remind you?", options: REMIND },
] as const;

const WHY_LINE: Record<HifzWhy, string> = {
  allah: "Every āyah you carry is a step closer to Him.",
  salah: "Each new sūrah brings fresh words to your prayer.",
  hafiz: "One portion at a time, the whole muṣḥaf.",
  family: "What you carry today, they will hear from you.",
};

function paceLabel(days: number) {
  if (days < 14) return `about ${Math.max(1, Math.round(days))} days`;
  if (days < 70) return `about ${Math.round(days / 7)} weeks`;
  if (days < 730) return `about ${Math.round(days / 30)} months`;
  return `about ${(days / 365).toFixed(1).replace(/\.0$/, "")} years`;
}

function Choice<T>({ option, active, onPress, delay }: { option: Option<T>; active: boolean; onPress: () => void; delay: number }) {
  const c = useColors();
  return (
    <Animated.View entering={FadeInDown.duration(380).delay(delay)}>
      <Pressable accessibilityRole="radio" accessibilityState={{ selected: active }} onPress={() => { tap(); onPress(); }}
        style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.985 : 1 }] })}>
        <Glass rim={active ? c.accent : undefined} fill={active ? c.accentSoft : undefined} style={{ borderRadius: radius.lg, padding: space.lg, flexDirection: "row", alignItems: "center", gap: space.lg }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: c.accentSoft }}>
            <Feather name={option.icon} size={17} color={c.accent} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="bodyStrong">{option.label}</Txt>
            {option.note ? <Txt variant="small" muted>{option.note}</Txt> : null}
          </View>
          {active ? <Feather name="check" size={18} color={c.accent} /> : null}
        </Glass>
      </Pressable>
    </Animated.View>
  );
}

export default function HifzStart() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const h = useHifz();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<{ why?: HifzWhy; level?: HifzLevel; minutes?: number; days?: number; remind?: HifzRemind }>(
    h.profile ? { why: h.profile.why, level: h.profile.level, minutes: h.profile.minutes, days: h.profile.days, remind: h.profile.remind } : {},
  );
  const keys = ["why", "level", "minutes", "days", "remind"] as const;
  const planStep = step === STEPS.length;

  const plan = useMemo(() => {
    if (!planStep || !answers.level || !answers.minutes || !answers.days) return null;
    const perSitting = dailyNewFor(answers.minutes, answers.level);
    const startSurah = answers.level === "new" ? 114 : answers.level === "short" ? 102 : 67;
    const goal = answers.level === "new" || answers.level === "short" ? { label: "Juz ʿAmma", juz: [30] } : { label: answers.level === "more" ? "Another juz" : "Juz Tabārak", juz: [29] };
    const assumed: Record<number, number> = {};
    const seed = answers.level === "short" ? [1, ...Array.from({ length: 12 }, (_, i) => 103 + i)] : answers.level === "new" ? [] : [1, ...Array.from({ length: 37 }, (_, i) => 78 + i)];
    for (const n of seed) assumed[n] = SURAHS[n - 1].ayahs;
    const remaining = goal.juz.reduce((sum, n) => {
      const j = JUZ[n - 1];
      return sum + (j.end - j.start) - juzMemorised(j, assumed);
    }, 0);
    const perDay = (perSitting * answers.days) / 7;
    return { perSitting, start: SURAHS[startSurah - 1].name, goal: goal.label, eta: paceLabel(remaining / perDay), weekly: perSitting * answers.days };
  }, [planStep, answers]);

  const choose = (value: unknown) => {
    const key = keys[step];
    setAnswers((a) => ({ ...a, [key]: value }));
    // Move on by itself, so the questions take seconds.
    setTimeout(() => setStep((s) => Math.min(STEPS.length, s + 1)), 260);
  };
  const back = () => (step ? setStep(step - 1) : router.back());
  const finish = () => {
    if (!answers.why || !answers.level || !answers.minutes || !answers.days) return;
    const remind = answers.remind ?? "evening";
    h.completeOnboarding({ why: answers.why, level: answers.level, minutes: answers.minutes, days: answers.days, remind });
    success();
    if (remind !== "off") void askNudgePermission();
    router.replace("/hifz");
  };

  return (
    <Screen glow edges={["top", "bottom"]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.lg, paddingTop: space.lg }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} onPress={() => { tap(); back(); }}>
          <Feather name="arrow-left" size={20} color={c.text} />
        </Pressable>
        <View style={{ flex: 1, flexDirection: "row", gap: 6 }}>
          {[...STEPS, null].map((_, i) => (
            <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i <= step ? c.accent : c.line }} />
          ))}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Skip for now" hitSlop={10} onPress={() => { h.markOffered(); router.back(); }}>
          <Txt variant="caption" faint>Skip</Txt>
        </Pressable>
      </View>

      {!planStep ? (
        <Animated.View key={step} entering={FadeIn.duration(300)} style={{ paddingTop: 48, gap: space.xl }}>
          <View style={{ gap: space.sm }}>
            <Txt variant="kicker" accent>{STEPS[step].kicker}</Txt>
            <Txt variant="display" style={{ fontSize: 32, lineHeight: 38 }}>{STEPS[step].title}</Txt>
          </View>
          <View style={{ gap: space.md }}>
            {(STEPS[step].options as readonly Option<unknown>[]).map((o, i) => (
              <Choice key={String(o.value)} option={o} delay={60 + i * 50} active={answers[keys[step]] === o.value} onPress={() => choose(o.value)} />
            ))}
          </View>
        </Animated.View>
      ) : plan ? (
        <Animated.View key="plan" entering={FadeIn.duration(350)} style={{ paddingTop: 48, gap: space.xl, paddingBottom: insets.bottom }}>
          <View style={{ gap: space.sm }}>
            <Txt variant="kicker" accent>Your plan</Txt>
            <Txt variant="display" style={{ fontSize: 32, lineHeight: 38 }}>{plan.perSitting} new āyāt a sitting</Txt>
            <Txt muted>{answers.why ? WHY_LINE[answers.why] : ""}</Txt>
          </View>
          <Animated.View entering={FadeInDown.duration(400).delay(80)}>
            <Glass rim="rgba(173,191,202,0.25)" style={{ borderRadius: radius.xl, paddingHorizontal: space.lg }}>
              {[
                ["Lesson", `${plan.perSitting} new āyāt, starting with ${plan.start}`],
                ["Close lesson", "Your last few lessons, read from memory"],
                ["Revision", "A rotating portion of what you already know"],
              ].map(([title, copy], i) => (
                <View key={title} style={{ flexDirection: "row", gap: space.lg, alignItems: "flex-start", paddingVertical: space.lg, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
                  <Txt variant="caption" accent style={{ width: 22, marginTop: 2 }}>{`0${i + 1}`}</Txt>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Txt variant="bodyStrong">{title}</Txt>
                    <Txt variant="small" muted>{copy}</Txt>
                  </View>
                </View>
              ))}
            </Glass>
          </Animated.View>
          <Animated.View entering={FadeInDown.duration(400).delay(160)}>
            <Glass style={{ borderRadius: radius.xl, padding: space.lg, gap: 4 }}>
              <Txt variant="caption" faint>At {plan.weekly} āyāt a week</Txt>
              <Txt variant="heading">{plan.goal} in {plan.eta}</Txt>
              {answers.remind && answers.remind !== "off" ? <Txt variant="small" muted>A gentle reminder each day, {REMIND.find((r) => r.value === answers.remind)?.label.toLowerCase()}.</Txt> : null}
            </Glass>
          </Animated.View>
          <Animated.View entering={FadeInDown.duration(400).delay(220)} style={{ gap: space.md }}>
            <Button label="Start my plan" iconRight="arrow-right" onPress={finish} />
            <Txt variant="caption" faint style={{ textAlign: "center" }}>You can change your sūrahs and pace any time in the tracker.</Txt>
          </Animated.View>
        </Animated.View>
      ) : null}
    </Screen>
  );
}
