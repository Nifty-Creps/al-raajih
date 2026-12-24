import { Image } from "expo-image";
import { router, usePathname } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useContentWidth, useFrame } from "@/features/frame";
import { images } from "@/lib/content";
import { useAuth } from "@/providers/auth";
import { fonts, space } from "@/theme";
import { MenuButton } from "./side-menu";
import { Avatar, Icon, Txt, tap } from "./ui";
import { useColors, useScheme } from "./theme";
import { ACCOUNTS_HERE } from "@/lib/surface";

/** Floating brand bar used across the public tabs. */
export function BrandBar() {
  const c = useColors();
  const { user } = useAuth();
  const { scheme, setMode } = useScheme();
  const { siteNav, sideMenu } = useFrame();
  const { gutter } = useContentWidth();
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: space.xl, paddingVertical: space.md }, siteNav ? { paddingHorizontal: gutter + 32, paddingVertical: 18 } : null]}>
      <Pressable accessibilityRole="link" accessibilityLabel="Al-Raajih Institute home" onPress={() => router.navigate("/")}>
        <Image source={scheme === "light" ? images.logoForest : images.logo} tintColor={scheme === "light" ? "#1B2226" : undefined} style={{ width: 150, height: 39 }} contentFit="contain" />
      </Pressable>
      {siteNav ? <SiteNav /> : null}
      {sideMenu && !user ? (
        <MenuButton />
      ) : (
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
        accessibilityLabel={user ? "Open my study space" : ACCOUNTS_HERE ? "Sign in to the learner portal" : "Get the Al-Raajih app"}
        onPress={() => {
          tap();
          if (user) router.navigate("/portal");
          else if (ACCOUNTS_HERE) router.push("/auth/sign-in");
          else router.navigate("/download");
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
        {user ? <Avatar name={user.fullName} size={30} /> : <Icon name={ACCOUNTS_HERE ? "log-in" : "download"} size={15} />}
        <Txt variant="caption" style={{ fontFamily: "FamiljenGrotesk_600SemiBold" }}>{user ? "Profile" : ACCOUNTS_HERE ? "Sign in" : "Get the app"}</Txt>
      </Pressable>
      </View>
      )}
    </View>
  );
}

const NAV = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/contact", label: "Contact" },
] as const;

/** Desktop top navigation for the public site, in place of the tab bar. */
function SiteNav() {
  const c = useColors();
  const pathname = usePathname();
  return (
    <View accessibilityRole="tablist" style={{ position: "absolute", left: 0, right: 0, alignItems: "center", pointerEvents: "box-none" }}>
      <View style={{ flexDirection: "row", gap: 4 }}>
        {NAV.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href) || (item.href === "/courses" && pathname.startsWith("/course/"));
          return (
            <Pressable
              key={item.href}
              accessibilityRole="link"
              accessibilityState={{ selected: active }}
              onPress={() => router.navigate(item.href)}
              style={(st) => ({ paddingHorizontal: 16, height: 38, justifyContent: "center", borderRadius: 19, backgroundColor: active ? c.accentSoft : (st as { hovered?: boolean }).hovered ? c.surface : "transparent" })}
            >
              <Text style={{ fontFamily: active ? fonts.bodyBold : fonts.bodyMedium, fontSize: 14.5, color: active ? c.text : c.muted }}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
