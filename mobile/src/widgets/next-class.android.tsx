import { Box, Column, Row, Spacer, Text } from "@expo/ui/jetpack-compose";
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, openURL, padding, paddingAll, size, width } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";
import type { NextClassProps } from "./next-class.types";

/**
 * "Next class" Home Screen widget (Android), in the same "Up next" style as iOS.
 *
 * Android widgets only redraw when the app updates them, so the header shows the next class's
 * own day (not "today") and the times are fixed labels that stay true however old the drawing is.
 * Everything must live inside this function (it runs in the widget's own runtime).
 */
const NextClass = (props: NextClassProps, env: WidgetEnvironment) => {
  "widget";
  const dark = env.colorScheme !== "light";
  const C = dark
    ? { bg: "#14191C", text: "#E9EEF0", muted: "#97A2A8", faint: "#5E696F", accent: "#ADBFCA", onAccent: "#14191C" }
    : { bg: "#F6F8F9", text: "#1B2226", muted: "#5F6A70", faint: "#A3ACB1", accent: "#455D6B", onAccent: "#F3F5F6" };

  const now = Date.now();
  const items = (props.items || []).filter((i) => i.end > now);
  const next = items[0];
  const then = items[1];
  const openTimetable = props.state === "signedOut" ? "alraajih://auth/sign-in" : "alraajih://timetable";

  const mono = (label: string, color: string) => (
    <Text color={color} maxLines={1} style={{ fontSize: 10, fontWeight: "600", fontFamily: "monospace", letterSpacing: 1.4 }}>
      {label}
    </Text>
  );

  if (!next) {
    const title = props.state === "signedOut" ? "Sign in to see your classes" : props.state === "staff" ? "Classes show here" : "No classes coming up";
    const copy = props.state === "signedOut" ? "Al-Raajih" : props.state === "staff" ? "for students and teachers" : "Enjoy the quiet";
    return (
      <Column verticalArrangement="center" modifiers={[fillMaxSize(), background(C.bg), cornerRadius(24), paddingAll(18), openURL(openTimetable)]}>
        {mono("UP NEXT", C.faint)}
        <Spacer modifiers={[height(8)]} />
        <Text color={C.text} maxLines={2} style={{ fontSize: 15, fontWeight: "600" }}>{title}</Text>
        <Spacer modifiers={[height(2)]} />
        <Text color={C.muted} maxLines={1} style={{ fontSize: 12 }}>{copy}</Text>
      </Column>
    );
  }

  return (
    <Column modifiers={[fillMaxSize(), background(C.bg), cornerRadius(24), paddingAll(18), openURL(openTimetable)]}>
      <Box modifiers={[fillMaxWidth()]}>
        <Column>
          {mono(next.weekday, C.accent)}
          <Text color={C.text} maxLines={1} style={{ fontSize: 26, fontFamily: "serif" }}>{next.day}</Text>
        </Column>
        <Box contentAlignment="topEnd" modifiers={[fillMaxWidth()]}>
          <Row verticalAlignment="center" modifiers={[background(C.accent), cornerRadius(50), padding(14, 7, 14, 7), openURL(next.joinLink)]}>
            <Text color={C.onAccent} style={{ fontSize: 12, fontWeight: "600" }}>Join</Text>
          </Row>
        </Box>
      </Box>
      <Spacer modifiers={[height(10)]} />
      <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
        <Box modifiers={[size(3, 36), background(next.color), cornerRadius(2)]} />
        <Spacer modifiers={[width(10)]} />
        <Column>
          <Text color={C.text} maxLines={1} style={{ fontSize: 14, fontWeight: "600" }}>{next.title}</Text>
          <Text color={C.muted} maxLines={1} style={{ fontSize: 12 }}>{`${next.time}–${next.endTime} · ${next.who}`}</Text>
        </Column>
      </Row>
      {then ? (
        <Column>
          <Spacer modifiers={[height(8)]} />
          <Text color={C.faint} maxLines={1} style={{ fontSize: 11 }}>{`Then ${then.dayLabel} · ${then.time} · ${then.title}`}</Text>
        </Column>
      ) : null}
    </Column>
  );
};

export default createWidget<NextClassProps>("NextClass", NextClass, { state: "signedOut", role: "", items: [], days: [] });
