import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef } from "react";
import { Linking, View } from "react-native";
import { useColors } from "@/components/theme";
import { Loading } from "@/components/ui";
import { useTimetable } from "@/features/timetable";
import { useAuth } from "@/providers/auth";

/**
 * alraajih://join?class=<key> — the "Join" button on the Next class widget.
 * It looks the class up in the user's own timetable (so the link can't open any other
 * address), opens its meeting, and leaves the timetable behind for when they come back.
 */
function JoinClass({ classKey }: { classKey: string }) {
  const c = useColors();
  const { events, isLoading } = useTimetable();
  const done = useRef(false);
  useEffect(() => {
    if (isLoading || done.current) return;
    done.current = true;
    const event = events.find((e) => e.key === classKey);
    if (event?.meetingUrl && /^https?:\/\//i.test(event.meetingUrl)) void Linking.openURL(event.meetingUrl);
    router.replace("/timetable");
  }, [events, isLoading, classKey]);
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, justifyContent: "center" }}>
      <Loading label="Opening your class…" />
    </View>
  );
}

export default function JoinScreen() {
  const { user, isLoading } = useAuth();
  const params = useLocalSearchParams<{ class?: string }>();
  const classKey = typeof params.class === "string" ? params.class : "";
  if (isLoading) return null;
  if (!user) return <Redirect href="/auth/sign-in" />;
  if (!classKey) return <Redirect href="/timetable" />;
  return <JoinClass classKey={classKey} />;
}
