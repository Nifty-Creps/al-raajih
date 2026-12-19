import { router } from "expo-router";
import { Alert, Platform, Pressable, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { Avatar, Button, Headline, IconButton, Txt, tap } from "@/components/ui";
import { useColors } from "@/components/theme";
import { useAuth } from "@/providers/auth";
import { space } from "@/theme";

export function confirmSignOut(signOut: () => Promise<void>) {
  if (Platform.OS === "web") return void signOut();
  Alert.alert("Sign out?", "You can sign back in at any time.", [
    { text: "Cancel", style: "cancel" },
    { text: "Sign out", style: "destructive", onPress: () => void signOut() },
  ]);
}

/** Top of every signed-in home: avatar, a short salaam and the first name. Nothing else. */
export function HomeGreeting(_props: { subtitle?: string; inbox?: boolean }) {
  const { user } = useAuth();
  // "Ustadh Ahmed Saleem" greets as Ahmed, not as the title.
  const parts = (user?.fullName ?? "").split(/\s+/).filter(Boolean);
  const firstName = (/^(ustadh|ustadha|ustaz|ustadhah|shaykh|sheikh|shaikh|dr\.?|mr\.?|mrs\.?|ms\.?|sister|brother)$/i.test(parts[0] ?? "") ? parts[1] : parts[0]) ?? parts[0] ?? "";
  return (
    <Animated.View entering={FadeIn.duration(400)} style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingTop: space.lg }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Open your settings" onPress={() => { tap(); router.navigate("/portal"); }}>
        <Avatar name={user?.fullName ?? ""} size={44} ring />
      </Pressable>
      <View style={{ flex: 1 }}>
        <Txt variant="small" muted>As-salāmu ʿalaykum</Txt>
        <Txt variant="title" numberOfLines={1}>{firstName || "Welcome"}</Txt>
      </View>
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
