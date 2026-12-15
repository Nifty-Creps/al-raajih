import { Column, Row, Spacer, Text } from "@expo/ui/jetpack-compose";
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, paddingAll, width } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";
import type { NextClassProps } from "./next-class.types";

/**
 * "Next class" Home Screen widget (Android).
 *
 * Android widgets only redraw when the app updates them, so the layout uses fixed labels
 * ("Tue 16 Dec · 18:30") that stay true however long ago it was drawn, and always offers Join.
 * Everything must live inside this function (it runs in the widget's own runtime).
 */
const NextClass = (props: NextClassProps, env: WidgetEnvironment) => {
  "widget";
  const dark = env.colorScheme !== "light";
  const C = dark
    ? { bg: "#16181B", text: "#F2EFE8", muted: "#A3AEB5", faint: "#68747C", accent: "#ADBFCA", onAccent: "#16181B", chip: "#22262A" }
    : { bg: "#F6F4F0", text: "#1B1B1B", muted: "#59656D", faint: "#9AA3A9", accent: "#455D6B", onAccent: "#FFFFFF", chip: "#ECE8E1" };

  const now = Date.now();
  const items = (props.items || []).filter((i) => i.end > now);
  const next = items[0];
  const then = items[1];
  const live = !!next && now >= next.start;
  const openTimetable = props.state === "signedOut" ? "alraajih://auth/sign-in" : "alraajih://timetable";

  const kicker = (label: string, color: string) => (
    <Text color={color} maxLines={1} style={{ fontSize: 10, fontWeight: "600", fontFamily: "monospace", letterSpacing: 1.2 }}>
      {label}
    </Text>
  );

  if (!next) {
    const title = props.state === "signedOut" ? "Your next class" : props.state === "staff" ? "Al-Raajih" : "No classes coming up";
    const copy = props.state === "signedOut" ? "Sign in to see it here" : props.state === "staff" ? "Classes show here for students and teachers" : "New classes appear here";
    return (
      <Column verticalArrangement="center" modifiers={[fillMaxSize(), background(C.bg), cornerRadius(24), paddingAll(18), openURL(openTimetable)]}>
        {kicker("TIMETABLE", C.accent)}
        <Spacer modifiers={[height(8)]} />
        <Text color={C.text} maxLines={2} style={{ fontSize: 19, fontFamily: "serif" }}>{title}</Text>
        <Spacer modifiers={[height(3)]} />
        <Text color={C.muted} maxLines={2} style={{ fontSize: 12 }}>{copy}</Text>
      </Column>
    );
  }

  return (
    <Column verticalArrangement="center" modifiers={[fillMaxSize(), background(C.bg), cornerRadius(24), paddingAll(18), openURL(openTimetable)]}>
      {kicker(live ? "LIVE NOW" : "NEXT CLASS", C.accent)}
      <Spacer modifiers={[height(6)]} />
      <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
        <Text color={C.text} maxLines={1} style={{ fontSize: 30, fontFamily: "serif" }}>{next.time}</Text>
        <Spacer modifiers={[width(12)]} />
        <Column>
          <Text color={C.text} maxLines={1} style={{ fontSize: 14, fontWeight: "600" }}>{next.title}</Text>
          <Text color={C.muted} maxLines={1} style={{ fontSize: 12 }}>{`${next.dayLabel} · ${next.who}`}</Text>
        </Column>
      </Row>
      <Spacer modifiers={[height(12)]} />
      <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
        <Row verticalAlignment="center" modifiers={[background(C.accent), cornerRadius(50), padding(14, 7, 14, 7), openURL(next.joinLink)]}>
          <Text color={C.onAccent} style={{ fontSize: 12, fontWeight: "600" }}>Join class</Text>
        </Row>
        <Spacer modifiers={[width(12)]} />
        {then ? (
          <Text color={C.faint} maxLines={1} style={{ fontSize: 11 }}>{`Then ${then.weekday.charAt(0)}${then.weekday.slice(1).toLowerCase()} ${then.time} · ${then.title}`}</Text>
        ) : null}
      </Row>
    </Column>
  );
};

export default createWidget<NextClassProps>("NextClass", NextClass, { state: "signedOut", role: "", items: [] });
