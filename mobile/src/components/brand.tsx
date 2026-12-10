import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { images } from "@/lib/content";
import { useAuth } from "@/providers/auth";
import { space } from "@/theme";
import { Avatar, Icon, Txt, tap } from "./ui";
import { useColors, useScheme } from "./theme";

/** Floating brand bar used across the public tabs. */
export function BrandBar() {
  const c = useColors();
  const { user } = useAuth();
  const { scheme, setMode } = useScheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: space.xl, paddingVertical: space.md }}>
      <Pressable accessibilityRole="link" accessibilityLabel="Al-Raajih Institute home" onPress={() => router.navigate("/")}>
        <Image source={scheme === "light" ? images.logoForest : images.logo} tintColor={scheme === "light" ? "#1B2226" : undefined} style={{ width: 150, height: 39 }} contentFit="contain" />
      </Pressable>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={scheme === "light" ? "Switch to dark appearance" : "Switch to light appearance"}
        onPress={() => {
          tap();
          setMode(scheme === "light" ? "dark" : "light");
        }}
        style={({ pressed }) => ({ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: c.lineStrong, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.7 : 1 })}
      >
        <Icon name={scheme === "light" ? "moon" : "sun"} size={16} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={user ? "Open my study space" : "Sign in to the learner portal"}
        onPress={() => {
          tap();
          if (user) router.navigate("/portal");
          else router.push("/auth/sign-in");
        }}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingLeft: user ? 4 : 14,
          paddingRight: 14,
          height: 38,
          borderRadius: 19,
          borderWidth: 1,
          borderColor: c.lineStrong,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        {user ? <Avatar name={user.fullName} size={30} /> : <Icon name="log-in" size={15} />}
        <Txt variant="caption" style={{ fontFamily: "FamiljenGrotesk_600SemiBold" }}>{user ? "Profile" : "Sign in"}</Txt>
      </Pressable>
      </View>
    </View>
  );
}
