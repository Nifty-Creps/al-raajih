/**
 * Phone / tablet navigation for signed-out visitors on the public site: a quiet "Menu"
 * button in the header opens a panel that slides in from the right over a soft dim.
 * Large numbered links in the display face, the current page in slate, then sign in
 * and the appearance switch. Replaces the bottom tab bar on these pages.
 */
import { Feather } from "@/components/icon";
import { router, usePathname } from "expo-router";
import { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { Easing, FadeInRight, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSite } from "@/features/visitor";
import { fonts } from "@/theme";
import { useScheme } from "./theme";
import { tap } from "./ui";
import { ACCOUNTS_HERE } from "@/lib/surface";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/contact", label: "Contact" },
] as const;

export function MenuButton() {
  const p = useSite();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open menu"
        hitSlop={8}
        onPress={() => {
          tap();
          setOpen(true);
        }}
        style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 10, height: 38, paddingHorizontal: 14, borderRadius: 19, borderWidth: 1, borderColor: p.line, opacity: pressed ? 0.75 : 1 })}
      >
        <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.8, color: p.text }}>MENU</Text>
        <View style={{ gap: 4 }}>
          <View style={{ width: 16, height: 1.5, backgroundColor: p.text }} />
          <View style={{ width: 10, height: 1.5, backgroundColor: p.text, alignSelf: "flex-end" }} />
        </View>
      </Pressable>
      <SideMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function SideMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const p = useSite();
  const { scheme, setMode } = useScheme();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const panelW = Math.min(width * 0.86, 400);
  const [visible, setVisible] = useState(open);
  const t = useSharedValue(0);
  useEffect(() => {
    if (open) {
      setVisible(true);
      t.value = withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) });
    } else if (visible) {
      t.value = withTiming(0, { duration: 260, easing: Easing.in(Easing.cubic) }, (done) => {
        if (done) runOnJS(setVisible)(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const dim = useAnimatedStyle(() => ({ opacity: t.value }));
  const panel = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - t.value) * panelW }] }));
  const go = (href: string) => {
    tap();
    onClose();
    setTimeout(() => router.navigate(href as never), 180);
  };
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: p.light ? "rgba(27,34,38,0.28)" : "rgba(0,0,0,0.55)" }, dim]}>
        <Pressable accessibilityLabel="Close menu" style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View style={[{ position: "absolute", top: 0, bottom: 0, right: 0, width: panelW, backgroundColor: p.bg, borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: p.line, paddingTop: insets.top + 18, paddingBottom: insets.bottom + 24, paddingHorizontal: 28 }, panel]}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.8, color: p.muted }}>AL-RAAJIH INSTITUTE</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Close menu" hitSlop={10} onPress={onClose} style={({ pressed }) => ({ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: p.line, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.7 : 1 })}>
            <Feather name="x" size={17} color={p.text} />
          </Pressable>
        </View>
        <View style={{ flex: 1, justifyContent: "center", gap: 6 }}>
          {LINKS.map((l, i) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href) || (l.href === "/courses" && pathname.startsWith("/course/"));
            return (
              <Animated.View key={l.href} entering={open ? FadeInRight.duration(500).delay(120 + i * 60).easing(Easing.out(Easing.cubic)) : undefined}>
                <Pressable accessibilityRole="link" accessibilityState={{ selected: active }} onPress={() => go(l.href)} style={({ pressed }) => ({ flexDirection: "row", alignItems: "baseline", gap: 16, paddingVertical: 10, opacity: pressed ? 0.6 : 1 })}>
                  <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.4, color: active ? p.accent : p.muted, width: 20 }}>0{i + 1}</Text>
                  {active ? <View style={{ position: "absolute", left: -28, top: 33, width: 16, height: 1, backgroundColor: p.accent }} /> : null}
                  <Text style={{ fontFamily: fonts.display, fontSize: 40, lineHeight: 46, letterSpacing: -1.4, color: active ? p.accent : p.text }}>{l.label}</Text>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
        <View style={{ gap: 18 }}>
          <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: p.line }} />
          <Pressable
            accessibilityRole="link"
            onPress={() => go(ACCOUNTS_HERE ? "/auth/sign-in" : "/download")}
            style={({ pressed }) => ({ minHeight: 50, paddingHorizontal: 22, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: p.action, opacity: pressed ? 0.85 : 1 })}
          >
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: p.onAction }}>{ACCOUNTS_HERE ? "Sign in" : "Get the app"}</Text>
            <Feather name="arrow-up-right" size={18} color={p.onAction} />
          </Pressable>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 1.6, color: p.muted }}>QUR’AN · ARABIC</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={scheme === "light" ? "Switch to dark appearance" : "Switch to light appearance"}
              hitSlop={8}
              onPress={() => {
                tap();
                setMode(scheme === "light" ? "dark" : "light");
              }}
              style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 8, opacity: pressed ? 0.7 : 1 })}
            >
              <Feather name={scheme === "light" ? "moon" : "sun"} size={14} color={p.text} />
              <Text style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 1.6, color: p.text }}>{scheme === "light" ? "DARK" : "LIGHT"}</Text>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
}
