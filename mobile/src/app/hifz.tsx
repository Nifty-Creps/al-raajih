import { Feather } from "@/components/icon";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useColors } from "@/components/theme";
import { Button, Glass, Gap, Notice, ProgressBar, Screen, Section, Sheet, TopBar, Txt, tap } from "@/components/ui";
import { HifzHero, JuzMap, MilestoneTrack, RevisionCalendar, TodayPlan } from "@/features/hifz";
import { useHifz } from "@/features/hifz-store";
import { askNudgePermission } from "@/features/hifz-nudges";
import { PortionSheet } from "@/features/quran-reader";
import { JUZ, SURAHS, type Surah } from "@/lib/quran";
import { fonts, palette, radius, space } from "@/theme";
import { t } from "@/lib/i18n";

function Stepper({ value, onChange, max }: { value: number; onChange: (n: number) => void; max: number }) {
  const c = useColors();
  const btn = (label: string, delta: number) => (
    <Pressable key={label} accessibilityRole="button" accessibilityLabel={`${delta > 0 ? "Add" : "Remove"} ${Math.abs(delta)}`} onPress={() => { tap(); onChange(Math.max(0, Math.min(max, value + delta))); }} style={({ pressed }) => [{ width: 52, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: pressed ? c.raised : c.surface, borderWidth: 1, borderColor: c.line }]}>
      <Txt variant="bodyStrong">{label}</Txt>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
      {btn("−5", -5)}
      {btn("−1", -1)}
      <View style={{ flex: 1, alignItems: "center" }}>
        <Txt variant="display" style={{ fontSize: 34, lineHeight: 40 }}>{value}</Txt>
        <Txt variant="caption" faint>of {max} āyāt</Txt>
      </View>
      {btn("+1", 1)}
      {btn("+5", 5)}
    </View>
  );
}

function SurahSheet({ surah, onClose }: { surah: Surah; onClose: () => void }) {
  const h = useHifz();
  const done = h.memorised[surah.number] ?? 0;
  const isCurrent = h.current === surah.number;
  const [reading, setReading] = useState(false);
  return (
    <Sheet visible onClose={onClose} kicker={`Sūrah ${surah.number} · ${surah.ayahs} āyāt`} title={surah.name}>
      <Txt variant="quran" accent>{`سورة ${surah.arabic}`}</Txt>
      <Glass style={{ borderRadius: radius.lg, padding: space.lg, gap: space.md }}>
        <Txt variant="kicker" faint>Memorised from the start</Txt>
        <Stepper value={done} max={surah.ayahs} onChange={(n) => h.setSurah(surah.number, n)} />
        <ProgressBar value={(done / surah.ayahs) * 100} />
      </Glass>
      <View style={{ flexDirection: "row", gap: space.sm }}>
        <Button label="Whole sūrah" icon="check" kind="secondary" style={{ flex: 1 }} onPress={() => h.setSurah(surah.number, surah.ayahs)} />
        <Button label="Reset" icon="rotate-ccw" kind="ghost" onPress={() => h.setSurah(surah.number, 0)} />
      </View>
      <Button label="Read & listen" icon="headphones" kind="soft" onPress={() => setReading(true)} />
      {isCurrent ? (
        <Notice tone="success">This is the sūrah for your current lesson.</Notice>
      ) : (
        <Button label="Make this my lesson sūrah" icon="bookmark" onPress={() => { h.setCurrent(surah.number); onClose(); }} />
      )}
      {reading ? <PortionSheet surah={surah.number} from={1} to={surah.ayahs} title="Read & listen" onClose={() => setReading(false)} /> : null}
    </Sheet>
  );
}

function SurahRow({ surah, first, onPress }: { surah: Surah; first: boolean; onPress: () => void }) {
  const c = useColors();
  const h = useHifz();
  const done = h.memorised[surah.number] ?? 0;
  const complete = done >= surah.ayahs;
  const current = h.current === surah.number;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${surah.name}, ${done} of ${surah.ayahs} memorised`} onPress={() => { tap(); onPress(); }} style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: 12, paddingHorizontal: space.lg, borderTopWidth: first ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.line, backgroundColor: pressed ? c.raised : "transparent" }]}>
      <View style={{ width: 36, height: 36, alignItems: "center", justifyContent: "center" }}>
        <View style={{ position: "absolute", width: 26, height: 26, borderRadius: 5, borderWidth: 1.2, borderColor: complete ? palette.gold : "rgba(255,255,255,0.18)", backgroundColor: complete ? "rgba(173,191,202,0.18)" : "transparent", transform: [{ rotate: "45deg" }] }} />
        <View style={{ position: "absolute", width: 26, height: 26, borderRadius: 5, borderWidth: 1.2, borderColor: complete ? palette.gold : "rgba(255,255,255,0.18)" }} />
        <Txt variant="caption" color={complete ? c.accent : c.muted} style={{ fontFamily: fonts.bodyBold, fontSize: 11 }}>{surah.number}</Txt>
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Txt variant="bodyStrong" numberOfLines={1}>{surah.name}</Txt>
          {current ? <View style={{ paddingHorizontal: 7, paddingVertical: 1, borderRadius: 8, backgroundColor: c.accentSoft }}><Txt variant="caption" accent style={{ fontSize: 10.5 }}>Lesson</Txt></View> : null}
        </View>
        {done && !complete ? <ProgressBar value={(done / surah.ayahs) * 100} height={3} /> : <Txt variant="caption" faint>{complete ? "Memorised" : `${surah.ayahs} āyāt`}</Txt>}
      </View>
      <Txt variant="arabic" color={complete ? c.accent : c.muted} style={{ fontSize: 19, lineHeight: 30 }}>{surah.arabic}</Txt>
    </Pressable>
  );
}

export default function HifzScreen() {
  const c = useColors();
  const h = useHifz();
  const [juz, setJuz] = useState(30);
  const [open, setOpen] = useState<Surah | null>(null);
  const span = JUZ[juz - 1];
  const prog = h.juzProgress[juz - 1];

  return (
    <Screen glow header={<TopBar title="Hifz" transparent />}>
      <Animated.View entering={FadeInDown.duration(400)} style={{ paddingTop: space.md }}>
        <HifzHero />
      </Animated.View>

      <Section title="Your path" style={{ marginTop: space.xl }}>
        <Glass style={{ borderRadius: radius.xl, padding: space.lg }}>
          <MilestoneTrack />
        </Glass>
      </Section>

      <Animated.View entering={FadeInDown.duration(400).delay(80)} style={{ marginTop: space.xl }}>
        <TodayPlan />
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: space.sm, paddingHorizontal: space.xs }}>
          <Feather name="sliders" size={13} color={c.faint} />
          <Txt variant="caption" faint style={{ flex: 1 }}>{t("New āyāt per day: {n}", { n: h.dailyNew })}</Txt>
          {[3, 5, 10].map((n) => (
            <Pressable key={n} onPress={() => { tap(); h.setDailyNew(n); }} style={{ paddingHorizontal: 10, height: 26, borderRadius: 13, justifyContent: "center", backgroundColor: h.dailyNew === n ? c.accentSoft : "transparent", borderWidth: 1, borderColor: h.dailyNew === n ? "rgba(173,191,202,0.45)" : c.line }}>
              <Txt variant="caption" color={h.dailyNew === n ? c.accent : c.muted}>{n}</Txt>
            </Pressable>
          ))}
        </View>
        {h.profile ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: space.sm, paddingHorizontal: space.xs }}>
            <Feather name="bell" size={13} color={c.faint} />
            <Txt variant="caption" faint style={{ flex: 1 }}>Daily reminder</Txt>
            {([["fajr", "Fajr"], ["evening", "Evening"], ["off", "Off"]] as const).map(([value, label]) => {
              const on = (h.profile?.remind ?? "evening") === value || (value === "evening" && (h.profile?.remind === "morning" || h.profile?.remind === "afternoon"));
              return (
                <Pressable key={value} onPress={() => { tap(); h.setRemind(value); if (value !== "off") void askNudgePermission(); }} style={{ paddingHorizontal: 10, height: 26, borderRadius: 13, justifyContent: "center", backgroundColor: on ? c.accentSoft : "transparent", borderWidth: 1, borderColor: on ? "rgba(173,191,202,0.45)" : c.line }}>
                  <Txt variant="caption" color={on ? c.accent : c.muted}>{label}</Txt>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </Animated.View>

      <Section title="Revision days" style={{ marginTop: space.xl }}>
        <RevisionCalendar />
      </Section>

      <Section title="The 30 ajzāʾ" style={{ marginTop: space.xl }}>
        <JuzMap selected={juz} onSelect={setJuz} />
      </Section>

      <Gap size={space.xl} />
      <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: space.md }}>
        <View>
          <Txt variant="title">Juz {juz}</Txt>
          <Txt variant="small" faint>{t("{n} of {total} āyāt memorised", { n: prog.done, total: prog.total })}</Txt>
        </View>
        <Txt variant="caption" accent style={{ fontFamily: fonts.bodyBold }}>{Math.round((prog.done / prog.total) * 100)}%</Txt>
      </View>
      <Glass style={{ borderRadius: radius.lg }}>
        {span.surahs.map((n, i) => <SurahRow key={n} surah={SURAHS[n - 1]} first={i === 0} onPress={() => setOpen(SURAHS[n - 1])} />)}
      </Glass>
      <Txt variant="caption" faint style={{ marginTop: space.md }}>
        Progress is saved on this device. Tap a sūrah to update it, or tick today’s lesson to add your new āyāt automatically.
      </Txt>
      {open ? <SurahSheet surah={open} onClose={() => setOpen(null)} /> : null}
    </Screen>
  );
}
