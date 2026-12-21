import { Feather } from "@/components/icon";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useColors } from "@/components/theme";
import { Glass, Khatam, ProgressBar, Tappable, Txt, success, tap } from "@/components/ui";
import { TOTAL_AYAHS } from "@/lib/quran";
import { fonts, palette, radius, space } from "@/theme";
import { PortionSheet } from "./quran-reader";

/** Neutral ink for tracks and empty cells: white on dark, forest ink on light. */
const neutral = (c: { scheme: string }) => (c.scheme === "light" ? "23,42,34" : "255,255,255");
import { isoDay, MILESTONES, type DayLog, type Part, useHifz } from "./hifz-store";
import { t, tr } from "@/lib/i18n";

const GOLD = palette.gold;
const TEAL = "#4FC1B0";

/** Half-circle gauge built from ticks (no SVG needed): gold ticks fill left to right with progress. */
export function TickGauge({ percent, size = 260, ticks = 41 }: { percent: number; size?: number; ticks?: number }) {
  const c = useColors();
  const r = size / 2 - 10;
  const filled = Math.round((Math.min(100, percent) / 100) * (ticks - 1));
  return (
    <View style={{ width: size, height: size / 2 + 6 }}>
      {Array.from({ length: ticks }, (_, i) => {
        const angle = Math.PI - (i / (ticks - 1)) * Math.PI; // 180° → 0°
        const x = size / 2 + r * Math.cos(angle);
        const y = size / 2 - r * Math.sin(angle);
        const on = percent > 0 && i <= filled;
        const major = i % 10 === 0;
        return (
          <View
            key={i}
            style={{
              position: "absolute",
              left: x - 1.5,
              top: y - (major ? 9 : 7),
              width: 3,
              height: major ? 18 : 14,
              borderRadius: 2,
              backgroundColor: on ? GOLD : `rgba(${neutral(c)},0.07)`,
              transform: [{ rotate: `${90 - (angle * 180) / Math.PI}deg` }],
              shadowColor: GOLD,
              shadowOpacity: on ? 0.6 : 0,
              shadowRadius: 6,
            }}
          />
        );
      })}
    </View>
  );
}

export function HifzHero() {
  const c = useColors();
  const h = useHifz();
  const pct = h.percent;
  const label = pct === 0 ? "0" : pct < 1 ? pct.toFixed(2) : pct < 10 ? pct.toFixed(1) : Math.round(pct).toString();
  return (
    <Glass rim="rgba(173,191,202,0.28)" style={{ borderRadius: radius.xl, paddingTop: space.xl, paddingBottom: space.lg, alignItems: "center" }}>
      <LinearGradient pointerEvents="none" colors={["rgba(173,191,202,0.14)", "rgba(173,191,202,0)"]} style={[StyleSheet.absoluteFill, { height: 220 }]} />
      <View style={{ alignItems: "center" }}>
        <TickGauge percent={pct} />
        <View style={{ position: "absolute", bottom: 0, alignItems: "center" }}>
          <Txt variant="display" style={{ fontSize: 48, lineHeight: 54 }}>{label}<Txt variant="title" muted>%</Txt></Txt>
          <Txt variant="caption" faint>{t("{n} of {total} āyāt", { n: h.memorisedAyahs.toLocaleString("en"), total: TOTAL_AYAHS.toLocaleString("en") })}</Txt>
        </View>
      </View>
      <Txt variant="arabic" accent center style={{ fontSize: 20, lineHeight: 34, marginTop: space.sm }}>حفظ القرآن</Txt>
      <View style={{ flexDirection: "row", alignSelf: "stretch", marginTop: space.md, paddingHorizontal: space.md }}>
        {[
          { icon: "zap" as const, value: h.streak, label: h.streak === 1 ? "day streak" : "day streak", color: "#F2A65A" },
          { icon: "layers" as const, value: h.juzComplete, label: "juz complete", color: GOLD },
          { icon: "book-open" as const, value: h.surahsComplete, label: "sūrahs", color: TEAL },
        ].map((s, i) => (
          <View key={s.label} style={{ flex: 1, alignItems: "center", gap: 2, borderLeftWidth: i ? StyleSheet.hairlineWidth : 0, borderLeftColor: "rgba(173,191,202,0.25)" }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
              <Feather name={s.icon} size={13} color={s.color} />
              <Txt variant="title" style={{ fontSize: 22, lineHeight: 26 }}>{s.value}</Txt>
            </View>
            <Txt variant="caption" faint style={{ fontSize: 11.5 }}>{s.label}</Txt>
          </View>
        ))}
      </View>
    </Glass>
  );
}

/** Milestone track (Juz ʿAmma → Ḥāfiẓ) with the learner's position on it. */
export function MilestoneTrack() {
  const c = useColors();
  const h = useHifz();
  return (
    <View style={{ gap: space.md }}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {MILESTONES.map((m, i) => {
          const reached = h.juzComplete >= m.juz;
          const next = m === h.nextMilestone && !reached;
          return (
            <View key={m.label} style={{ flex: i === 0 ? 0 : 1, flexDirection: "row", alignItems: "center" }}>
              {i > 0 ? <View style={{ flex: 1, height: 2, borderRadius: 1, backgroundColor: reached ? GOLD : `rgba(${neutral(c)},0.10)` }} /> : null}
              <View style={{ width: next ? 26 : 18, height: next ? 26 : 18, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: reached ? GOLD : next ? "rgba(173,191,202,0.18)" : `rgba(${neutral(c)},0.08)`, borderWidth: next ? 1.5 : 0, borderColor: GOLD }}>
                {reached ? <Feather name="check" size={11} color={palette.goldInk} /> : next ? <Khatam size={11} /> : null}
              </View>
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        {MILESTONES.map((m) => (
          <Txt key={m.label} variant="caption" color={m === h.nextMilestone ? c.accent : c.faint} style={{ fontSize: 11, fontFamily: m === h.nextMilestone ? fonts.bodyBold : fonts.body }}>{m.label}</Txt>
        ))}
      </View>
    </View>
  );
}

const PARTS: { part: Part; title: string; hint: string; icon: React.ComponentProps<typeof Feather>["name"]; color: string }[] = [
  { part: "sabaq", title: "Lesson", hint: "New memorisation", icon: "plus-circle", color: GOLD },
  { part: "sabqi", title: "Close lesson", hint: "Recent lessons", icon: "rotate-ccw", color: TEAL },
  { part: "manzil", title: "Revision", hint: "Older portions", icon: "repeat", color: "#8FB7EA" },
];
/** Today's three-part plan as a checklist. Ticking the sabaq adds the new āyāt to your progress. */
export function TodayPlan({ compact }: { compact?: boolean }) {
  const c = useColors();
  const h = useHifz();
  const [reading, setReading] = useState<Part | null>(null);
  const range = reading === "sabaq" || reading === "sabqi" ? h.ranges[reading] : null;
  const done = PARTS.filter((p) => h.today[p.part]).length;
  return (
    <Glass style={{ borderRadius: radius.xl, padding: space.lg, gap: space.md }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Khatam size={12} />
          <Txt variant="kicker" accent>Today’s portion</Txt>
        </View>
        <Txt variant="caption" color={done === 3 ? c.success : c.faint} style={{ fontFamily: fonts.bodyBold }}>{done === 3 ? "Complete · ما شاء الله" : t("{n} of {total}", { n: done, total: 3 })}</Txt>
      </View>
      <ProgressBar value={(done / 3) * 100} height={4} />
      {PARTS.map((p) => {
        const on = !!h.today[p.part];
        return (
          <Pressable
            key={p.part}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityLabel={`${p.title}: ${h.plan[p.part]}`}
            onPress={() => {
              if (on) tap();
              else success();
              h.toggle(p.part);
            }}
            style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: space.md, padding: compact ? space.sm : space.md, borderRadius: radius.lg, backgroundColor: pressed ? c.raised : on ? `${p.color}12` : "transparent" }]}
          >
            <View style={{ width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", backgroundColor: on ? p.color : `${p.color}1F`, borderWidth: 1, borderColor: `${p.color}66` }}>
              <Feather name={on ? "check" : p.icon} size={17} color={on ? palette.goldInk : p.color} />
            </View>
            <View style={{ flex: 1, gap: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8 }}>
                <Txt variant="bodyStrong" style={{ textDecorationLine: on ? "line-through" : "none", opacity: on ? 0.7 : 1 }}>{p.title}</Txt>
                <Txt variant="caption" faint>{p.hint}</Txt>
              </View>
              <Txt variant="small" muted numberOfLines={1}>{h.plan[p.part]}</Txt>
            </View>
            {p.part !== "manzil" && h.ranges[p.part] ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`Read and listen to ${p.title}`} hitSlop={8} onPress={() => { tap(); setReading(p.part); }} style={({ pressed }) => [{ width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: pressed ? c.raised : c.surface, borderWidth: 1, borderColor: c.line }]}>
                <Feather name="headphones" size={15} color={p.color} />
              </Pressable>
            ) : null}
          </Pressable>
        );
      })}
      {range && reading ? <PortionSheet surah={range.surah} from={range.from} to={range.to} title={reading === "sabaq" ? "Today’s lesson" : "Today’s close lesson"} onClose={() => setReading(null)} /> : null}
    </Glass>
  );
}

/** Five-week heatmap of revision days, Monday first. */
export function RevisionCalendar() {
  const c = useColors();
  const h = useHifz();
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - 28);
  const count = (l?: DayLog) => (l ? [l.sabaq, l.sabqi, l.manzil].filter(Boolean).length : 0);
  const shades = [`rgba(${neutral(c)},0.06)`, "rgba(173,191,202,0.28)", "rgba(173,191,202,0.55)", GOLD];
  return (
    <Glass style={{ borderRadius: radius.xl, padding: space.lg, gap: 6 }}>
      <View style={{ flexDirection: "row", gap: 6, marginBottom: 2 }}>
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <Txt key={i} variant="caption" faint center style={{ flex: 1, fontSize: 11 }}>{d}</Txt>)}
      </View>
      {Array.from({ length: 5 }, (_, w) => (
        <View key={w} style={{ flexDirection: "row", gap: 6 }}>
          {Array.from({ length: 7 }, (_, d) => {
            const day = new Date(start);
            day.setDate(start.getDate() + w * 7 + d);
            const future = day > today;
            const n = count(h.log[isoDay(day)]);
            const isToday = isoDay(day) === isoDay(today);
            return (
              <View key={d} style={{ flex: 1, aspectRatio: 1, borderRadius: 8, backgroundColor: future ? "transparent" : shades[n], borderWidth: isToday ? 1.5 : future ? 1 : 0, borderColor: isToday ? c.accent : `rgba(${neutral(c)},0.05)`, alignItems: "center", justifyContent: "center" }}>
                <Txt variant="caption" color={n >= 2 ? palette.goldInk : n === 1 ? c.text : future ? `rgba(${neutral(c)},0.18)` : c.faint} style={{ fontSize: 10.5 }}>{day.getDate()}</Txt>
              </View>
            );
          })}
        </View>
      ))}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 4, marginTop: space.xs }}>
        <Txt variant="caption" faint style={{ fontSize: 10.5, marginRight: 4 }}>Less</Txt>
        {shades.map((s) => <View key={s} style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: s }} />)}
        <Txt variant="caption" faint style={{ fontSize: 10.5, marginLeft: 4 }}>More</Txt>
      </View>
    </Glass>
  );
}

/** 30 tiles, one per juz, each filling with gold as it is memorised. */
export function JuzMap({ selected, onSelect }: { selected: number; onSelect: (juz: number) => void }) {
  const c = useColors();
  const h = useHifz();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {h.juzProgress.map((j) => {
        const pct = j.done / j.total;
        const sel = j.juz === selected;
        return (
          <Tappable key={j.juz} accessibilityLabel={`Juz ${j.juz}, ${Math.round(pct * 100)}% memorised`} onPress={() => onSelect(j.juz)} scaleTo={0.92} style={{ width: "15.2%", aspectRatio: 0.9, borderRadius: 12, overflow: "hidden", backgroundColor: `rgba(${neutral(c)},0.05)`, borderWidth: sel ? 1.5 : 1, borderColor: sel ? c.accent : `rgba(${neutral(c)},0.07)`, alignItems: "center", justifyContent: "center" }}>
            <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(pct * 100)}%`, backgroundColor: pct >= 1 ? "rgba(173,191,202,0.75)" : "rgba(173,191,202,0.32)" }} />
            <Txt variant="bodyStrong" color={pct >= 1 ? palette.goldInk : sel ? c.accent : c.text} style={{ fontSize: 15 }}>{j.juz}</Txt>
          </Tappable>
        );
      })}
    </View>
  );
}

/** Small card for the student Today screen. */
export function HifzTodayCard() {
  const c = useColors();
  const h = useHifz();
  const done = PARTS.filter((p) => h.today[p.part]).length;
  if (h.ready && !h.profile) {
    return (
      <Tappable accessibilityLabel="Build your hifz plan" onPress={() => router.push("/hifz-start")} scaleTo={0.985}>
        <Glass rim="rgba(173,191,202,0.25)" style={{ borderRadius: radius.xl, padding: space.xl, gap: space.md }}>
          <Txt variant="kicker" accent>Hifz</Txt>
          <Txt variant="title" style={{ fontSize: 22, lineHeight: 28 }}>Build your memorisation plan</Txt>
          <Txt variant="small" muted>A few quick questions, then a daily plan made for you.</Txt>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: space.xs }}>
            <Txt variant="caption" accent>Start · under a minute</Txt>
            <Feather name="arrow-right" size={14} color={c.accent} />
          </View>
        </Glass>
      </Tappable>
    );
  }
  // Progress toward the next milestone in whole ajzāʾ, plus the share of the juz furthest along.
  const m = h.nextMilestone;
  const partial = Math.max(0, ...h.juzProgress.filter((j) => j.done < j.total).map((j) => j.done / j.total));
  const amma = h.juzProgress[29];
  const first = m.juz === 1;
  const goalPct = Math.min(100, first ? (amma.done / amma.total) * 100 : ((h.juzComplete + partial) / m.juz) * 100);
  const reached = h.juzComplete >= m.juz;
  return (
    <Tappable accessibilityLabel="Open your hifz journey" onPress={() => router.push("/hifz")} scaleTo={0.985}>
      <Glass rim="rgba(173,191,202,0.25)" style={{ borderRadius: radius.xl, padding: space.xl, gap: space.lg }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Txt variant="kicker" accent>Hifz journey</Txt>
          {h.streak ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Feather name="zap" size={12} color="#F2A65A" />
              <Txt variant="caption" color="#F2A65A">{h.streak}-day streak</Txt>
            </View>
          ) : null}
        </View>
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: space.md }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="display" style={{ fontSize: 38, lineHeight: 42 }}>{h.percent < 10 ? h.percent.toFixed(1) : Math.round(h.percent)}<Txt variant="title" muted style={{ fontSize: 18 }}>%</Txt></Txt>
            <Txt variant="small" faint>of the Qur’an by heart</Txt>
          </View>
          <View style={{ alignItems: "flex-end", gap: 2 }}>
            <Txt variant="caption" faint>Next</Txt>
            <Txt variant="bodyStrong">{m.label}</Txt>
          </View>
        </View>
        <View style={{ gap: space.sm }}>
          <ProgressBar value={goalPct} color={GOLD} height={5} />
          <Txt variant="caption" faint>{reached ? t("{goal} reached, alḥamdulillāh", { goal: tr(m.label) }) : first ? t("{n} of {total} āyāt of Juz ʿAmma", { n: amma.done, total: amma.total }) : t("{n} of {total} ajzāʾ complete", { n: h.juzComplete, total: m.juz })}</Txt>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: c.line }}>
          <View style={{ flexDirection: "row", gap: 5 }}>
            {PARTS.map((p) => <View key={p.part} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: h.today[p.part] ? p.color : `rgba(${neutral(c)},0.14)` }} />)}
          </View>
          <Txt variant="small" numberOfLines={1} style={{ flex: 1 }}>{done === 3 ? "Today’s portion is done" : `Today: ${h.plan.sabaq}`}</Txt>
          <Feather name="chevron-right" size={16} color={c.faint} />
        </View>
      </Glass>
    </Tappable>
  );
}
