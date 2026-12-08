import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import { Platform, StyleSheet, View, type ColorValue } from "react-native";
import { useAuth } from "@/providers/auth";
import { fonts, palette } from "@/theme";

type TabIcon = React.ComponentProps<typeof Feather>["name"];

function icon(name: TabIcon) {
  return ({ color, focused }: { color: ColorValue; focused: boolean }) => (
    <View style={{ alignItems: "center", gap: 4 }}>
      <Feather name={name} size={21} color={color as string} />
      <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: focused ? palette.slate : "transparent" }} />
    </View>
  );
}

export default function TabsLayout() {
  const { user } = useAuth();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.ivory,
        tabBarInactiveTintColor: palette.smoke,
        tabBarLabelStyle: { fontFamily: fonts.mono, fontSize: 8.5, letterSpacing: 1, textTransform: "uppercase", marginTop: 2 },
        tabBarStyle: {
          position: Platform.OS === "ios" ? "absolute" : "relative",
          backgroundColor: Platform.OS === "ios" ? "transparent" : palette.ink,
          borderTopColor: "rgba(255,255,255,0.08)",
          borderTopWidth: StyleSheet.hairlineWidth,
          elevation: 0,
          height: Platform.OS === "web" ? 66 : undefined,
        },
        tabBarBackground: () =>
          Platform.OS === "ios" ? <BlurView tint="systemChromeMaterialDark" intensity={90} style={StyleSheet.absoluteFill} /> : null,
        sceneStyle: { backgroundColor: palette.ink },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: icon("home") }} />
      <Tabs.Screen name="courses" options={{ title: "Courses", tabBarIcon: icon("book-open") }} />
      <Tabs.Screen name="roadmap" options={{ title: "Roadmap", tabBarIcon: icon("map") }} />
      <Tabs.Screen name="contact" options={{ title: "Contact", tabBarIcon: icon("message-circle") }} />
      <Tabs.Screen name="portal" options={{ title: user ? "My space" : "Portal", tabBarIcon: icon(user ? "user" : "log-in") }} />
    </Tabs>
  );
}
