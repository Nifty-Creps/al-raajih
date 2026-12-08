import { router } from "expo-router";
import { Alert, Platform, Pressable, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { Avatar, Button, Headline, IconButton, Txt, tap } from "@/components/ui";
import { useColors } from "@/components/theme";
import { greeting, hijriToday } from "@/lib/format";
import { useAuth } from "@/providers/auth";
import { space } from "@/theme";
import { useInboxSummary } from "./inbox";

export function confirmSignOut(signOut: () => Promise<void>) {
  if (Platform.OS === "web") return void signOut();
  Alert.alert("Sign out?", "You can sign back in at any time.", [
    { text: "Cancel", style: "cancel" },
    { text: "Sign out", style: "destructive", onPress: () => void signOut() },
  ]);
}

/** Top of every signed-in home: avatar, salaam, and an inbox shortcut with unread count. */
export function HomeGreeting({ subtitle, inbox = true }: { subtitle?: string; inbox?: boolean }) {
  const { user } = useAuth();
  const c = useColors();
  const { unread } = useInboxSummary();
  const firstName = user?.fullName.split(/\s+/)[0] ?? "";
  return (
    <Animated.View entering={FadeIn.duration(400)} style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingTop: space.lg }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Open your profile" onPress={() => { tap(); router.navigate("/portal"); }}>
        <Avatar name={user?.fullName ?? ""} size={48} ring />
      </Pressable>
      <View style={{ flex: 1 }}>
        <Txt variant="caption" muted>{hijriToday() || greeting()} · السلام عليكم</Txt>
        <Txt variant="title" numberOfLines={1}>{firstName ? `${firstName}` : "Welcome"}</Txt>
        {subtitle ? <Txt variant="small" faint numberOfLines={1}>{subtitle}</Txt> : null}
      </View>
      {inbox ? (
        <View style={{ flexDirection: "row", gap: space.sm }}>
          <IconButton name="calendar" label="Open timetable" onPress={() => router.push("/timetable")} color={c.text} />
          <IconButton name="message-circle" label="Open inbox" badge={unread} onPress={() => router.navigate("/inbox")} color={c.text} />
        </View>
      ) : null}
    </Animated.View>
  );
}

/** Legacy page header for staff spaces (admin). */
export function SpaceHeader({ area, lead, em, copy }: { area: string; lead: string; em: string; copy?: string }) {
  const { user, signOut } = useAuth();
  const c = useColors();
  const firstName = user?.fullName.split(/\s+/)[0] ?? "";
  return (
    <View style={{ gap: space.lg, paddingTop: space.lg }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
        <Avatar name={user?.fullName ?? ""} size={46} ring />
        <View style={{ flex: 1 }}>
          <Txt variant="kicker" accent>{area}</Txt>
          <Txt variant="bodyStrong">As-salāmu ʿalaykum, {firstName}</Txt>
        </View>
        <IconButton name="log-out" label="Sign out" onPress={() => confirmSignOut(signOut)} color={c.muted} />
      </View>
      <Headline lead={lead} em={em} variant="display" />
      {copy ? <Txt muted>{copy}</Txt> : null}
    </View>
  );
}

export function SignOutFooter() {
  const { signOut, user } = useAuth();
  return (
    <View style={{ marginTop: space.xxxl, alignItems: "center", gap: space.sm }}>
      <Txt variant="small" faint>Signed in as {user?.email}</Txt>
      <Button label="Sign out" kind="ghost" compact icon="log-out" onPress={() => confirmSignOut(signOut)} />
    </View>
  );
}
