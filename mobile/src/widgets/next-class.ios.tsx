import { Circle, HStack, Image, Link, Rectangle, Spacer, Text, VStack } from "@expo/ui/swift-ui";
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
 * "Next class" Home Screen and Lock Screen widget (iOS).
 *
 * Small: the next class, its time and a Join button from an hour before it starts.
 * Medium: the same on the left, and the next few classes on the right as a quiet agenda.
 * Lock Screen: one line, or a two-line card.
 *
 * Everything the layout needs must live inside this function: it runs in the widget's own
 * runtime, which can't see anything else in this file (see the expo-widgets docs).
 */
const NextClass = (props: NextClassProps, env: WidgetEnvironment) => {
  "widget";
  const dark = env.colorScheme !== "light";
  const C = dark
    ? { bg: "#16181B", text: "#F2EFE8", muted: "#A3AEB5", faint: "#68747C", accent: "#ADBFCA", line: "#2B3035", live: "#E98C7C", onAccent: "#16181B" }
    : { bg: "#F6F4F0", text: "#1B1B1B", muted: "#59656D", faint: "#9AA3A9", accent: "#455D6B", line: "#E3DFD8", live: "#B4473A", onAccent: "#FFFFFF" };

  const now = env.date ? env.date.getTime() : Date.now();
  const items = (props.items || []).filter((i) => i.end > now);
  const next = items[0];
  const later = items.slice(1, 4);
  const live = !!next && now >= next.start;
  const joinable = !!next && now >= next.start - 60 * 60 * 1000;
  const family = env.widgetFamily || "systemSmall";
  const openTimetable = props.state === "signedOut" ? "alraajih://auth/sign-in" : "alraajih://timetable";
  const tapUrl = next && joinable ? next.joinLink : openTimetable;

  const kicker = (label: string, color: string) => (
    <HStack spacing={6}>
      <Circle modifiers={[frame({ width: 6, height: 6 }), foregroundStyle(color)]} />
      <Text modifiers={[font({ size: 10, weight: "semibold", design: "monospaced" }), kerning(1.2), foregroundStyle(color)]}>{label}</Text>
    </HStack>
  );

  const joinPill = (
    <HStack spacing={5} modifiers={[padding({ horizontal: 12, vertical: 7 }), background(live ? C.live : C.accent), clipShape("capsule")]}>
      <Image systemName="video.fill" size={11} color={C.onAccent} />
      <Text modifiers={[font({ size: 12, weight: "semibold" }), foregroundStyle(C.onAccent)]}>Join</Text>
    </HStack>
  );

  // ── Lock Screen ────────────────────────────────────────────────────────────
  if (family === "accessoryInline") {
    return (
      <Text modifiers={[containerBackground("#00000000", "widget"), widgetURL(tapUrl)]}>
        {next ? `${live ? "Live now" : next.time} · ${next.title}` : "No classes coming up"}
      </Text>
    );
  }
  if (family === "accessoryRectangular") {
    return (
      <VStack alignment="leading" spacing={1} modifiers={[containerBackground("#00000000", "widget"), frame({ maxWidth: 10000, alignment: "leading" }), widgetURL(tapUrl)]}>
        <Text modifiers={[font({ size: 11, weight: "semibold", design: "monospaced" }), kerning(0.8)]}>
          {next ? (live ? "LIVE NOW" : `${next.weekday} ${next.time}`) : "AL-RAAJIH"}
        </Text>
        <Text modifiers={[font({ size: 15, weight: "semibold" }), lineLimit(1)]}>{next ? next.title : "No classes coming up"}</Text>
        {next ? <Text modifiers={[font({ size: 12 }), lineLimit(1), foregroundStyle({ type: "hierarchical", style: "secondary" })]}>{next.who}</Text> : null}
      </VStack>
    );
  }

  // ── Home Screen ────────────────────────────────────────────────────────────
  const empty =
    props.state === "signedOut"
      ? { title: "Your next class", copy: "Sign in to see it here" }
      : props.state === "staff"
        ? { title: "Al-Raajih", copy: "Classes show here for students and teachers" }
        : { title: "No classes coming up", copy: "New classes appear here" };

  const nextBlock = next ? (
    <VStack alignment="leading" spacing={0} modifiers={[frame({ maxWidth: 10000, maxHeight: 10000, alignment: "topLeading" })]}>
      {kicker(live ? "LIVE NOW" : joinable ? "STARTING SOON" : "NEXT CLASS", live ? C.live : C.accent)}
      <Spacer minLength={6} />
      <Text modifiers={[font({ size: 34, weight: "regular", design: "serif" }), monospacedDigit(), foregroundStyle(C.text), lineLimit(1)]}>{next.time}</Text>
      {joinable && !live ? (
        <HStack spacing={0}>
          <Text modifiers={[font({ size: 12 }), foregroundStyle(C.muted)]}>{"In "}</Text>
          <Text date={new Date(next.start)} dateStyle="relative" modifiers={[font({ size: 12 }), foregroundStyle(C.muted), lineLimit(1)]} />
        </HStack>
      ) : (
        <Text modifiers={[font({ size: 12 }), foregroundStyle(C.muted), lineLimit(1)]}>{live ? "Happening now" : next.dayLabel}</Text>
      )}
      <Spacer minLength={8} />
      <Text modifiers={[font({ size: 14, weight: "semibold" }), foregroundStyle(C.text), lineLimit(family === "systemSmall" && !joinable ? 2 : 1)]}>{next.title}</Text>
      {joinable && family === "systemSmall" ? (
        <VStack alignment="leading" modifiers={[padding({ top: 8 })]}>{joinPill}</VStack>
      ) : joinable ? null : (
        <Text modifiers={[font({ size: 12 }), foregroundStyle(C.muted), lineLimit(1), padding({ top: 2 })]}>{next.who}</Text>
      )}
    </VStack>
  ) : (
    <VStack alignment="leading" spacing={0} modifiers={[frame({ maxWidth: 10000, maxHeight: 10000, alignment: "topLeading" })]}>
      {kicker("TIMETABLE", C.accent)}
      <Spacer />
      <Text modifiers={[font({ size: 20, design: "serif" }), foregroundStyle(C.text), lineLimit(2)]}>{empty.title}</Text>
      <Text modifiers={[font({ size: 12 }), foregroundStyle(C.muted), lineLimit(2), padding({ top: 4 })]}>{empty.copy}</Text>
    </VStack>
  );

  if (family === "systemSmall") {
    return (
      <VStack modifiers={[containerBackground(C.bg, "widget"), widgetURL(tapUrl)]}>
        {nextBlock}
      </VStack>
    );
  }

  // systemMedium (and larger): next class on the left, a short agenda on the right.
  return (
    <HStack spacing={16} alignment="top" modifiers={[containerBackground(C.bg, "widget"), widgetURL(openTimetable)]}>
      <VStack alignment="leading" spacing={0} modifiers={[frame({ maxWidth: 10000, maxHeight: 10000, alignment: "topLeading" })]}>
        {nextBlock}
        {next ? (
          <Link destination={next.joinLink} modifiers={[padding({ top: 8 })]}>
            {joinable ? (
              joinPill
            ) : (
              <HStack spacing={5}>
                <Image systemName="video" size={11} color={C.accent} />
                <Text modifiers={[font({ size: 12, weight: "semibold" }), foregroundStyle(C.accent)]}>Join class</Text>
              </HStack>
            )}
          </Link>
        ) : null}
      </VStack>
      <Rectangle modifiers={[frame({ width: 0.5 }), foregroundStyle(C.line)]} />
      <VStack alignment="leading" spacing={10} modifiers={[frame({ maxWidth: 10000, maxHeight: 10000, alignment: "topLeading" })]}>
        <Text modifiers={[font({ size: 10, weight: "semibold", design: "monospaced" }), kerning(1.2), foregroundStyle(C.faint)]}>COMING UP</Text>
        {later.length ? (
          later.map((item) => (
            <HStack key={item.key} spacing={10} alignment="center">
              <VStack spacing={0} modifiers={[frame({ width: 30 })]}>
                <Text modifiers={[font({ size: 9, weight: "semibold", design: "monospaced" }), foregroundStyle(C.accent)]}>{item.weekday}</Text>
                <Text modifiers={[font({ size: 17, design: "serif" }), foregroundStyle(C.text)]}>{item.day}</Text>
              </VStack>
              <VStack alignment="leading" spacing={1}>
                <Text modifiers={[font({ size: 12, weight: "semibold" }), foregroundStyle(C.text), lineLimit(1)]}>{item.title}</Text>
                <Text modifiers={[font({ size: 11 }), foregroundStyle(C.muted), lineLimit(1)]}>{`${item.time} · ${item.who}`}</Text>
              </VStack>
            </HStack>
          ))
        ) : (
          <Text modifiers={[font({ size: 12 }), foregroundStyle(C.faint), lineLimit(2)]}>{next ? "Nothing else scheduled yet" : "Your week is clear"}</Text>
        )}
      </VStack>
    </HStack>
  );
};

export default createWidget<NextClassProps>("NextClass", NextClass, { state: "signedOut", role: "", items: [] });
