import { Alert, Platform, View } from "react-native";
import { useAuth } from "@/providers/auth";
import { space } from "@/theme";
import { Avatar, Button, Headline, IconButton, Txt } from "@/components/ui";
import { useColors } from "@/components/theme";

export function confirmSignOut(signOut: () => Promise<void>) {
  if (Platform.OS === "web") return void signOut();
  Alert.alert("Sign out?", "You can sign back in at any time.", [
    { text: "Cancel", style: "cancel" },
    { text: "Sign out", style: "destructive", onPress: () => void signOut() },
  ]);
}

/** Greeting header shared by the learner, teacher and admin spaces. */
export function SpaceHeader({ area, lead, em, copy }: { area: string; lead: string; em: string; copy?: string }) {
  const { user, signOut } = useAuth();
  const c = useColors();
  const firstName = user?.fullName.split(/\s+/)[0] ?? "";
  return (
    <View style={{ gap: space.lg, paddingTop: space.lg }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
        <Avatar name={user?.fullName ?? ""} size={44} />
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
