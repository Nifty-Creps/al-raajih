import { Circle, HStack, Image, Link, RoundedRectangle, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import {
  background,
  clipShape,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  kerning,
  lineLimit,
  monospacedDigit,
  padding,
  widgetURL,
} from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";
import type { NextClassProps } from "./next-class.types";

/**
 * "Next class" Home Screen and Lock Screen widget (iOS), in the style of a calendar's "Up next":
 * today's date on top, then the next class beside its course colour.
 *
 * Small: today's date, the next class, and a round Join button from an hour before it starts.
 * Medium: today's date with a rolling week strip (a dot on days with a class) and the next three classes.
 * Lock Screen: one line, or a two-line card.
 *
 * Everything the layout needs must live inside this function: it runs in the widget's own
 * runtime, which can't see anything else in this file (see the expo-widgets docs).
 */
const NextClass = (props: NextClassProps, env: WidgetEnvironment) => {
  "widget";
  const dark = env.colorScheme !== "light";
  const C = dark
    ? { bg: "#14191C", text: "#E9EEF0", muted: "#97A2A8", faint: "#5E696F", accent: "#ADBFCA", live: "#F28B7D", onAccent: "#14191C", dot: "#3A4449" }
    : { bg: "#F6F8F9", text: "#1B2226", muted: "#5F6A70", faint: "#A3ACB1", accent: "#455D6B", live: "#B9473A", onAccent: "#F3F5F6", dot: "#D5DBDE" };
  const DAY = 24 * 60 * 60 * 1000;

  const now = env.date ? env.date.getTime() : Date.now();
  const items = (props.items || []).filter((i) => i.end > now);
  const next = items[0];
  const live = !!next && now >= next.start;
  const joinable = !!next && now >= next.start - 60 * 60 * 1000;
  const family = env.widgetFamily || "systemSmall";
  const openTimetable = props.state === "signedOut" ? "alraajih://auth/sign-in" : "alraajih://timetable";

  // Today, from the app's day list (falls back to the clock if the list ran out).
  const days = (props.days || []).filter((d) => d.start + DAY > now);
  const d0 = new Date(now);
  const fallbackStart = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate()).getTime();
  const WD = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const MO = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const today =
    days[0] && days[0].start <= now
      ? days[0]
      : { start: fallbackStart, letter: WD[d0.getDay()].charAt(0), weekday: WD[d0.getDay()], day: String(d0.getDate()), month: MO[d0.getMonth()], has: false };
  const week = days.slice(0, 7);

  const whenLabel = (i: { start: number; end: number; time: string; endTime: string; dayLabel: string }) => {
    if (now >= i.start) return `Now · until ${i.endTime}`;
    const label = i.start < today.start + DAY ? "Today" : i.start < today.start + 2 * DAY ? "Tomorrow" : i.dayLabel;
    return `${label} · ${i.time}–${i.endTime}`;
  };

  const bar = (color: string, h: number) => <RoundedRectangle cornerRadius={1.5} modifiers={[frame({ width: 3, height: h }), foregroundStyle(color)]} />;

  const joinCircle = (
    <VStack modifiers={[frame({ width: 34, height: 34 }), background(live ? C.live : C.accent), clipShape("circle")]}>
      <Image systemName="video.fill" size={13} color={C.onAccent} />
    </VStack>
  );

  // ── Lock Screen ────────────────────────────────────────────────────────────
  const tapUrl = next && joinable ? next.joinLink : openTimetable;
  if (family === "accessoryInline") {
    return (
      <Text modifiers={[containerBackground("#00000000", "widget"), widgetURL(tapUrl)]}>
        {next ? `${live ? "Now" : next.time} · ${next.title}` : "No classes coming up"}
      </Text>
    );
  }
  if (family === "accessoryRectangular") {
    return (
      <VStack alignment="leading" spacing={1} modifiers={[containerBackground("#00000000", "widget"), frame({ maxWidth: 10000, alignment: "leading" }), widgetURL(tapUrl)]}>
        <Text modifiers={[font({ size: 11, weight: "semibold", design: "monospaced" }), kerning(0.8)]}>
          {next ? (live ? "NOW" : `${next.weekday} ${next.time}`) : "AL-RAAJIH"}
        </Text>
        <Text modifiers={[font({ size: 15, weight: "semibold" }), lineLimit(1)]}>{next ? next.title : "No classes coming up"}</Text>
        {next ? <Text modifiers={[font({ size: 12 }), lineLimit(1), foregroundStyle({ type: "hierarchical", style: "secondary" })]}>{next.who}</Text> : null}
      </VStack>
    );
  }

  // ── Home Screen pieces ─────────────────────────────────────────────────────
  const dateHeader = (big: number) => (
    <VStack alignment="leading" spacing={0}>
      <Text modifiers={[font({ size: 11, weight: "semibold", design: "monospaced" }), kerning(1.4), foregroundStyle(live ? C.live : C.accent)]}>{today.weekday}</Text>
      <Text modifiers={[font({ size: big, weight: "regular", design: "serif" }), monospacedDigit(), foregroundStyle(C.text)]}>{today.day}</Text>
    </VStack>
  );

  const empty =
    props.state === "signedOut"
      ? { title: "Sign in to see your classes", copy: "" }
      : props.state === "staff"
        ? { title: "Classes show here", copy: "for students and teachers" }
        : { title: "No classes coming up", copy: "Enjoy the quiet" };

  const emptyBlock = (
    <VStack alignment="leading" spacing={2}>
      <Text modifiers={[font({ size: 13, weight: "semibold" }), foregroundStyle(C.text), lineLimit(2)]}>{empty.title}</Text>
      {empty.copy ? <Text modifiers={[font({ size: 11 }), foregroundStyle(C.muted), lineLimit(1)]}>{empty.copy}</Text> : null}
    </VStack>
  );

  if (family === "systemSmall") {
    return (
      <VStack alignment="leading" spacing={0} modifiers={[containerBackground(C.bg, "widget"), widgetURL(tapUrl), frame({ maxWidth: 10000, maxHeight: 10000, alignment: "topLeading" })]}>
        <HStack alignment="top">
          {dateHeader(30)}
          <Spacer />
          {joinable ? joinCircle : null}
        </HStack>
        <Spacer />
        {next ? (
          <HStack spacing={8} alignment="center">
            {bar(next.color, 44)}
            <VStack alignment="leading" spacing={2}>
              <Text modifiers={[font({ size: 13, weight: "semibold" }), foregroundStyle(C.text), lineLimit(2)]}>{next.title}</Text>
              {joinable && !live ? (
                <HStack spacing={0}>
                  <Text modifiers={[font({ size: 11 }), foregroundStyle(C.muted)]}>{"In "}</Text>
                  <Text date={new Date(next.start)} dateStyle="relative" modifiers={[font({ size: 11 }), foregroundStyle(C.muted), lineLimit(1)]} />
                </HStack>
              ) : (
                <Text modifiers={[font({ size: 11 }), foregroundStyle(live ? C.live : C.muted), lineLimit(1)]}>{whenLabel(next)}</Text>
              )}
            </VStack>
          </HStack>
        ) : (
          emptyBlock
        )}
      </VStack>
    );
  }

  // systemMedium (and larger): the date and a rolling week on the left, the agenda on the right.
  const agenda = items.slice(0, 3);
  return (
    <HStack spacing={18} alignment="top" modifiers={[containerBackground(C.bg, "widget"), widgetURL(openTimetable)]}>
      <VStack alignment="leading" spacing={0} modifiers={[frame({ maxHeight: 10000, alignment: "topLeading" })]}>
        {dateHeader(40)}
        <Text modifiers={[font({ size: 12 }), foregroundStyle(C.muted)]}>{today.month}</Text>
        <Spacer />
        {week.length ? (
          <HStack spacing={6}>
            {week.map((d) => (
              <VStack key={String(d.start)} spacing={4}>
                <Text modifiers={[font({ size: 9, weight: "medium" }), foregroundStyle(d.start === today.start ? C.text : C.faint)]}>{d.letter}</Text>
                <Circle modifiers={[frame({ width: 5, height: 5 }), foregroundStyle(d.has ? C.accent : C.dot)]} />
              </VStack>
            ))}
          </HStack>
        ) : null}
      </VStack>
      <VStack alignment="leading" spacing={9} modifiers={[frame({ maxWidth: 10000, maxHeight: 10000, alignment: "topLeading" })]}>
        <Text modifiers={[font({ size: 10, weight: "semibold", design: "monospaced" }), kerning(1.2), foregroundStyle(C.faint)]}>UP NEXT</Text>
        {agenda.length ? (
          agenda.map((item, index) => (
            <HStack key={item.key} spacing={8} alignment="center">
              {bar(item.color, 30)}
              <VStack alignment="leading" spacing={1} modifiers={[frame({ maxWidth: 10000, alignment: "leading" })]}>
                <Text modifiers={[font({ size: 12, weight: "semibold" }), foregroundStyle(C.text), lineLimit(1)]}>{item.title}</Text>
                <Text modifiers={[font({ size: 11 }), foregroundStyle(index === 0 && live ? C.live : C.muted), lineLimit(1)]}>{whenLabel(item)}</Text>
              </VStack>
              {index === 0 && joinable ? (
                <Link destination={item.joinLink}>
                  <Text modifiers={[font({ size: 11, weight: "semibold" }), foregroundStyle(C.onAccent), padding({ horizontal: 10, vertical: 5 }), background(live ? C.live : C.accent), clipShape("capsule")]}>Join</Text>
                </Link>
              ) : null}
            </HStack>
          ))
        ) : (
          emptyBlock
        )}
      </VStack>
    </HStack>
  );
};

export default createWidget<NextClassProps>("NextClass", NextClass, { state: "signedOut", role: "", items: [], days: [] });
