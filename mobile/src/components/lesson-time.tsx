import { Feather } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { fonts, radius, space } from "@/theme";
import { useColors } from "./theme";
import { tap, Txt } from "./ui";

/**
 * Fast lesson timing: tap a day, tap an hour, tap the minutes, tap a length.
 * Same on phone, tablet and web, so teachers learn it once.
 */

const DAY_W = 58;
const DAY_GAP = 8;
const PERIODS = [
  { key: "morning", label: "Morning", hours: [6, 7, 8, 9, 10, 11] },
  { key: "afternoon", label: "Afternoon", hours: [12, 13, 14, 15, 16, 17] },
  { key: "evening", label: "Evening", hours: [18, 19, 20, 21, 22, 23] },
] as const;
type PeriodKey = (typeof PERIODS)[number]["key"];
const MINUTES = [0, 15, 30, 45];
const LENGTHS = [30, 45, 60, 90, 120];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const periodOf = (hour: number): PeriodKey => (hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening");

export function clockLabel(d: Date) {
  const h = d.getHours();
  const m = d.getMinutes();
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
}

function hourLabel(h: number) {
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}${h < 12 ? "am" : "pm"}`;
}

function lengthLabel(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const rest = min % 60;
  if (rest === 30) return `${h}½ hr`;
  return rest ? `${h} hr ${rest}` : `${h} hr`;
}

function Pill({ label, active, onPress, flex, sub }: { label: string; active: boolean; onPress: () => void; flex?: boolean; sub?: string }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={sub ? `${label} ${sub}` : label}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => ({
        height: 44,
        minWidth: 60,
        flexGrow: flex ? 1 : 0,
        flexBasis: flex ? 0 : undefined,
        paddingHorizontal: 12,
        borderRadius: radius.md,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: active ? c.gradient[0] : c.surface,
        borderWidth: 1,
        borderColor: active ? c.gradient[0] : c.line,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Text style={{ fontFamily: active ? fonts.bodyBold : fonts.bodyMedium, fontSize: 15, color: active ? c.onAccent : c.text }}>{label}</Text>
    </Pressable>
  );
}

function Label({ children, right }: { children: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 24 }}>
      <Txt variant="kicker" muted>{children}</Txt>
      {right}
    </View>
  );
}

export function LessonTimePicker({
  value,
  onChange,
  minutes,
  onMinutesChange,
  maxMinutes = 240,
}: {
  value: Date;
  onChange: (d: Date) => void;
  minutes: number;
  onMinutesChange: (m: number) => void;
  maxMinutes?: number;
}) {
  const c = useColors();
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const today = startOfDay(new Date());
  const first = value < today ? startOfDay(value) : today;
  const days = useMemo(() => Array.from({ length: 120 }, (_, i) => new Date(first.getFullYear(), first.getMonth(), first.getDate() + i)), [first.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps
  const selectedIndex = Math.max(0, days.findIndex((d) => sameDay(d, value)));
  const [period, setPeriod] = useState<PeriodKey>(periodOf(value.getHours()));
  const [viewX, setViewX] = useState(0);
  const hourNow = value.getHours();
  // When the time changes from outside (e.g. a learner's usual slot is filled in), show its part of the day.
  useEffect(() => setPeriod(periodOf(hourNow)), [hourNow]);

  const tappedDay = useRef(false);
  const firstRun = useRef(true);
  useEffect(() => {
    // Bring the chosen day into view on open, or when it was set from outside (not by tapping the strip).
    if (tappedDay.current) {
      tappedDay.current = false;
      return;
    }
    const x = Math.max(0, selectedIndex * (DAY_W + DAY_GAP) - (DAY_W + DAY_GAP));
    const animated = !firstRun.current;
    firstRun.current = false;
    const t = setTimeout(() => scroller.current?.scrollTo({ x, animated }), 0);
    return () => clearTimeout(t);
  }, [selectedIndex]);

  const set = (patch: { day?: Date; hour?: number; minute?: number }) => {
    const day = patch.day ?? value;
    const next = new Date(day.getFullYear(), day.getMonth(), day.getDate(), patch.hour ?? value.getHours(), patch.minute ?? value.getMinutes(), 0, 0);
    onChange(next);
  };

  const visibleIndex = Math.min(days.length - 1, Math.round(viewX / (DAY_W + DAY_GAP)) + 2);
  const monthShown = days[visibleIndex].toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const page = (dir: 1 | -1) => {
    tap();
    scroller.current?.scrollTo({ x: Math.max(0, viewX + dir * 7 * (DAY_W + DAY_GAP)), animated: true });
  };

  const end = new Date(value.getTime() + minutes * 60_000);
  const lengths = LENGTHS.filter((l) => l <= maxMinutes);
  if (!lengths.includes(minutes) && minutes > 0) lengths.push(minutes);
  lengths.sort((a, b) => a - b);
  const hours = PERIODS.find((p) => p.key === period)!.hours;

  return (
    <View style={{ gap: space.xl }}>
      {/* Summary: what the learner will see */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: c.accentSoft }}>
        <Feather name="calendar" size={20} color={c.accent} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 17, color: c.text }}>
            {sameDay(value, today) ? "Today" : sameDay(value, new Date(today.getTime() + 86_400_000)) ? "Tomorrow" : value.toLocaleDateString("en-GB", { weekday: "long" })}, {value.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}
          </Text>
          <Txt variant="small" muted>{clockLabel(value)} – {clockLabel(end)} · {lengthLabel(minutes)}</Txt>
        </View>
      </View>

      <View style={{ gap: space.md }}>
        <Label
          right={
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Txt variant="small" muted style={{ marginRight: 4 }}>{monthShown}</Txt>
              <Pressable accessibilityLabel="Earlier days" onPress={() => page(-1)} hitSlop={8} style={{ width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: c.line }}>
                <Feather name="chevron-left" size={16} color={c.muted} />
              </Pressable>
              <Pressable accessibilityLabel="Later days" onPress={() => page(1)} hitSlop={8} style={{ width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: c.line }}>
                <Feather name="chevron-right" size={16} color={c.muted} />
              </Pressable>
            </View>
          }
        >
          Day
        </Label>
        <ScrollView
          ref={scroller}
          horizontal
          showsHorizontalScrollIndicator={false}
          onScroll={(e) => setViewX(e.nativeEvent.contentOffset.x)}
          scrollEventThrottle={32}
          contentContainerStyle={{ gap: DAY_GAP, paddingRight: space.lg }}
          style={{ marginHorizontal: -2 }}
        >
          {days.map((d) => {
            const active = sameDay(d, value);
            const isToday = sameDay(d, today);
            const past = d < today;
            return (
              <Pressable
                key={d.getTime()}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
                onPress={() => {
                  tap();
                  tappedDay.current = true;
                  set({ day: d });
                }}
                style={{
                  width: DAY_W,
                  height: 72,
                  borderRadius: radius.md,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  backgroundColor: active ? c.gradient[0] : c.surface,
                  borderWidth: 1,
                  borderColor: active ? c.gradient[0] : isToday ? c.lineStrong : c.line,
                  opacity: past && !active ? 0.45 : 1,
                }}
              >
                <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11, letterSpacing: 0.6, color: active ? c.onAccent : c.muted }}>
                  {isToday ? "TODAY" : d.toLocaleDateString("en-GB", { weekday: "short" }).toUpperCase()}
                </Text>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 22, color: active ? c.onAccent : c.text }}>{d.getDate()}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={{ gap: space.md }}>
        <Label>Time</Label>
        <View style={{ flexDirection: "row", gap: 6, padding: 4, borderRadius: radius.md, backgroundColor: c.sunken }}>
          {PERIODS.map((p) => {
            const active = p.key === period;
            return (
              <Pressable
                key={p.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  tap();
                  setPeriod(p.key);
                }}
                style={{ flex: 1, height: 36, borderRadius: radius.sm, alignItems: "center", justifyContent: "center", backgroundColor: active ? c.elevated : "transparent", borderWidth: active ? 1 : 0, borderColor: c.line }}
              >
                <Text style={{ fontFamily: active ? fonts.bodyBold : fonts.bodyMedium, fontSize: 14, color: active ? c.text : c.muted }}>{p.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: DAY_GAP }}>
          {hours.map((h) => (
            <View key={h} style={{ width: "31%", flexGrow: 1 }}>
              <Pill label={hourLabel(h)} active={value.getHours() === h} onPress={() => set({ hour: h })} />
            </View>
          ))}
        </View>
        <View style={{ flexDirection: "row", gap: DAY_GAP }}>
          {MINUTES.map((m) => (
            <Pill key={m} flex label={`:${String(m).padStart(2, "0")}`} active={value.getMinutes() === m} onPress={() => set({ minute: m })} />
          ))}
        </View>
      </View>

      <View style={{ gap: space.md }}>
        <Label right={<Txt variant="small" muted>minutes</Txt>}>Length</Label>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: DAY_GAP }}>
          {lengths.map((l) => (
            <Pill key={l} flex label={String(l)} active={minutes === l} onPress={() => onMinutesChange(l)} />
          ))}
        </View>
      </View>
    </View>
  );
}
