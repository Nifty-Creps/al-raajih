import { Feather } from "@/components/icon";
import { useEffect, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { fonts, radius, space } from "@/theme";
import { useColors } from "./theme";
import { tap, TText, Txt } from "./ui";
import { locale, t } from "@/lib/i18n";

/**
 * Lesson timing in the style of a booking sheet: a week strip with month arrows,
 * then the day's times grouped into Morning / Afternoon / Evening, with the
 * teacher's existing lessons shown as booked. Then length and repeat.
 */

export type Booked = { start: Date; minutes: number; label: string };

const GROUPS = [
  { label: "Morning", from: 6, to: 12 },
  { label: "Afternoon", from: 12, to: 17 },
  { label: "Evening", from: 17, to: 23 },
] as const;
const LENGTHS = [30, 45, 60, 90, 120];
const groupOf = (hour: number) => GROUPS.find((g) => hour >= g.from && hour < g.to) ?? (hour < 6 ? GROUPS[0] : GROUPS[2]);
const REPEATS = [1, 4, 8, 12];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
/** Monday of the week that holds `d`. */
const weekStart = (d: Date) => addDays(startOfDay(d), -((d.getDay() + 6) % 7));

export function clockLabel(d: Date) {
  const h = d.getHours();
  const m = d.getMinutes();
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, "0")}${h < 12 ? "am" : "pm"}`;
}

export function lengthLabel(min: number) {
  if (min < 60) return t("{n} min", { n: min });
  const h = Math.floor(min / 60);
  const rest = min % 60;
  if (rest === 30) return `${h}½ hr`;
  return rest ? `${h} hr ${rest}` : `${h} hr`;
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => ({ flexGrow: 1, flexBasis: 0, minWidth: 50, height: 44, borderRadius: radius.md, alignItems: "center", justifyContent: "center", backgroundColor: active ? c.gradient[0] : c.surface, borderWidth: 1, borderColor: active ? c.gradient[0] : c.line, opacity: pressed ? 0.85 : 1 })}
    >
      <TText numberOfLines={1} style={{ fontFamily: active ? fonts.bodyBold : fonts.bodyMedium, fontSize: 14.5, color: active ? c.onAccent : c.text }}>{label}</TText>
    </Pressable>
  );
}

function Heading({ children, right }: { children: string; right?: React.ReactNode }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <TText style={{ fontFamily: fonts.bodyMedium, fontSize: 14, color: c.muted }}>{children}</TText>
      {right}
    </View>
  );
}

function Arrow({ dir, onPress, disabled }: { dir: "left" | "right"; onPress: () => void; disabled?: boolean }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dir === "left" ? "Previous week" : "Next week"}
      disabled={disabled}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => ({ width: 44, height: 44, borderRadius: radius.md, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, opacity: disabled ? 0.35 : pressed ? 0.8 : 1 })}
    >
      <Feather name={dir === "left" ? "chevron-left" : "chevron-right"} size={20} color={c.text} />
    </Pressable>
  );
}

export function LessonTimePicker({
  value,
  onChange,
  minutes,
  onMinutesChange,
  maxMinutes = 240,
  booked = [],
  repeat,
  onRepeatChange,
}: {
  value: Date;
  onChange: (d: Date) => void;
  minutes: number;
  onMinutesChange: (m: number) => void;
  maxMinutes?: number;
  /** Lessons the teacher already has, shown against the times. */
  booked?: Booked[];
  /** Weeks in a row to schedule (1 = just this once). Leave out to hide the repeat choice. */
  repeat?: number;
  onRepeatChange?: (weeks: number) => void;
}) {
  const c = useColors();
  const today = startOfDay(new Date());
  const [week, setWeek] = useState(() => weekStart(value));
  const valueDay = startOfDay(value).getTime();
  // Follow the chosen day when it is set from outside (e.g. a learner's usual slot).
  useEffect(() => setWeek(weekStart(new Date(valueDay))), [valueDay]);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(week, i)), [week]);
  const middle = days[3];
  const month = middle.toLocaleDateString(locale(), { month: "long" });
  const year = middle.getFullYear() !== today.getFullYear() ? ` ${middle.getFullYear()}` : "";

  const pickDay = (d: Date) => onChange(new Date(d.getFullYear(), d.getMonth(), d.getDate(), value.getHours(), value.getMinutes()));
  const pickTime = (h: number, m: number) => onChange(new Date(value.getFullYear(), value.getMonth(), value.getDate(), h, m));
  const nudge = (delta: number) => onChange(new Date(value.getTime() + delta * 60_000));

  const dayBookings = booked.filter((b) => sameDay(b.start, value));
  const clash = (slot: Date) => {
    const s = slot.getTime();
    const e = s + 30 * 60_000;
    return dayBookings.find((b) => b.start.getTime() < e && b.start.getTime() + b.minutes * 60_000 > s);
  };
  const end = new Date(value.getTime() + minutes * 60_000);
  const lengths = LENGTHS.filter((l) => l <= maxMinutes);
  if (!lengths.includes(minutes) && minutes > 0) lengths.push(minutes);
  lengths.sort((a, b) => a - b);
  const offGrid = value.getMinutes() % 30 !== 0;
  const [groupKey, setGroupKey] = useState<string>(() => groupOf(value.getHours()).label);
  const hour = value.getHours();
  // Show the part of the day that holds the chosen time when it changes from outside.
  useEffect(() => setGroupKey(groupOf(hour).label), [hour]);
  const group = GROUPS.find((g) => g.label === groupKey) ?? GROUPS[2];
  const slots: Date[] = [];
  for (let h = group.from; h < group.to; h++) for (const m of [0, 30]) slots.push(new Date(value.getFullYear(), value.getMonth(), value.getDate(), h, m));

  return (
    <View style={{ gap: space.xl }}>
      {/* Week strip */}
      <View style={{ gap: space.lg }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Arrow dir="left" disabled={addDays(week, 6) < today} onPress={() => setWeek(addDays(week, -7))} />
          <TText style={{ fontFamily: fonts.bodyBold, fontSize: 22, color: c.text }}>{month}{year}</TText>
          <Arrow dir="right" onPress={() => setWeek(addDays(week, 7))} />
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          {days.map((d) => {
            const active = sameDay(d, value);
            const past = d < today;
            const isToday = sameDay(d, today);
            const has = booked.some((b) => sameDay(b.start, d));
            return (
              <Pressable
                key={d.getTime()}
                accessibilityRole="button"
                accessibilityState={{ selected: active, disabled: past }}
                accessibilityLabel={d.toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long" })}
                disabled={past && !active}
                onPress={() => {
                  tap();
                  pickDay(d);
                }}
                style={{ flex: 1, maxWidth: 64, alignItems: "center", paddingVertical: 10, gap: 6, borderRadius: radius.md, backgroundColor: active ? c.gradient[0] : "transparent" }}
              >
                <TText style={{ fontFamily: isToday || active ? fonts.bodyBold : fonts.bodyMedium, fontSize: 13, color: active ? c.onAccent : past ? c.faint : c.muted }}>{d.toLocaleDateString(locale(), { weekday: "short" })}</TText>
                <TText style={{ fontFamily: fonts.bodyMedium, fontSize: 22, color: active ? c.onAccent : past ? c.faint : c.text }}>{d.getDate()}</TText>
                <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: has ? (active ? c.onAccent : c.accent) : "transparent" }} />
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ height: 1, backgroundColor: c.line }} />

      {/* Times: one part of the day at a time, so the list stays short */}
      <View style={{ gap: space.md }}>
        <View style={{ flexDirection: "row", gap: space.xl }}>
          {GROUPS.map((g) => {
            const on = g.label === group.label;
            const count = booked.filter((b) => sameDay(b.start, value) && b.start.getHours() >= g.from && b.start.getHours() < g.to).length;
            return (
              <Pressable key={g.label} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { tap(); setGroupKey(g.label); }} style={{ paddingVertical: 6, borderBottomWidth: 2, borderBottomColor: on ? c.text : "transparent", flexDirection: "row", alignItems: "center", gap: 6 }}>
                <TText style={{ fontFamily: on ? fonts.bodyBold : fonts.bodyMedium, fontSize: 15, color: on ? c.text : c.muted }}>{g.label}</TText>
                {count ? <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: c.accent }} /> : null}
              </Pressable>
            );
          })}
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
          {slots.map((slot) => {
            const active = !offGrid && slot.getHours() === value.getHours() && slot.getMinutes() === value.getMinutes();
            const busy = clash(slot);
            return (
              <Pressable
                key={slot.getTime()}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={busy ? `${clockLabel(slot)}, booked with ${busy.label}` : clockLabel(slot)}
                onPress={() => {
                  tap();
                  pickTime(slot.getHours(), slot.getMinutes());
                }}
                style={({ pressed }) => ({
                  width: "31%",
                  flexGrow: 1,
                  height: 54,
                  paddingHorizontal: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: radius.md,
                  backgroundColor: active ? c.gradient[0] : busy ? c.sunken : c.surface,
                  borderWidth: 1,
                  borderColor: active ? c.gradient[0] : busy ? "transparent" : c.line,
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <TText style={{ fontFamily: active ? fonts.bodyBold : fonts.bodyMedium, fontSize: 15.5, color: active ? c.onAccent : busy ? c.muted : c.text, textDecorationLine: busy && !active ? "line-through" : "none" }}>{clockLabel(slot)}</TText>
                {busy ? <TText numberOfLines={1} style={{ fontFamily: fonts.body, fontSize: 11, color: active ? c.onAccent : c.faint, marginTop: 1 }}>{busy.label}</TText> : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Exact start, for times between the half hours */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.md, paddingLeft: space.lg, borderRadius: radius.md, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
        <Feather name="clock" size={17} color={c.accent} />
        <View style={{ flex: 1 }}>
          <TText style={{ fontFamily: fonts.bodyBold, fontSize: 15.5, color: c.text }}>{clockLabel(value)} – {clockLabel(end)}</TText>
          <Txt variant="small" muted>{value.toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long" })}</Txt>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="15 minutes earlier" onPress={() => { tap(); nudge(-15); }} style={{ width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: c.line }}>
          <Feather name="minus" size={16} color={c.text} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="15 minutes later" onPress={() => { tap(); nudge(15); }} style={{ width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: c.line }}>
          <Feather name="plus" size={16} color={c.text} />
        </Pressable>
      </View>

      <View style={{ gap: space.md }}>
        <Heading right={<Txt variant="small" faint>minutes</Txt>}>Length</Heading>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
          {lengths.map((l) => <Chip key={l} label={String(l)} active={minutes === l} onPress={() => onMinutesChange(l)} />)}
        </View>
      </View>

      {repeat !== undefined && onRepeatChange ? (
        <View style={{ gap: space.md }}>
          <Heading>Repeat</Heading>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
            {REPEATS.map((w) => <Chip key={w} label={w === 1 ? "Just once" : `${w} weeks`} active={repeat === w} onPress={() => onRepeatChange(w)} />)}
          </View>
          {repeat > 1 ? (
            <Txt variant="small" muted>
              Every {value.toLocaleDateString(locale(), { weekday: "long" })} at {clockLabel(value)}, until {addDays(value, (repeat - 1) * 7).toLocaleDateString(locale(), { day: "numeric", month: "long" })}. Each week can still be moved on its own.
            </Txt>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
