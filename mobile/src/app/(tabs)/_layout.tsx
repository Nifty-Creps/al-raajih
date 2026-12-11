import { Feather } from "@expo/vector-icons";
import { Tabs, type BottomTabBarProps } from "expo-router/js-tabs";
import { router } from "expo-router";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, withSpring } from "react-native-reanimated";
import { tap } from "@/components/ui";
import { useFrame } from "@/features/frame";
import { useInboxSummary } from "@/features/inbox";
import { useAuth } from "@/providers/auth";
import { useColors } from "@/components/theme";
import { fonts, palette } from "@/theme";

/** Column width used by the root layout on wide screens; the side rail sits just left of it. */
const COLUMN = 820;
const RAIL = 210;

type IconName = React.ComponentProps<typeof Feather>["name"];

const icons: Record<string, IconName> = {
  index: "home",
  courses: "book-open",
  inbox: "message-circle",
  roadmap: "map",
  contact: "phone",
  portal: "user",
};

function TabItem({ label, icon, focused, badge, onPress, onLongPress }: { label: string; icon: IconName; focused: boolean; badge?: number; onPress: () => void; onLongPress: () => void }) {
  const c = useColors();
  const light = c.scheme === "light";
  const pill = useAnimatedStyle(() => ({
    opacity: withSpring(focused ? 1 : 0, { damping: 20, stiffness: 260 }),
    transform: [{ scale: withSpring(focused ? 1 : 0.7, { damping: 16, stiffness: 260 }) }],
  }));
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={badge ? `${label}, ${badge} unread` : label}
      onPress={onPress}
      onLongPress={onLongPress}
      style={[styles.item, { flex: focused ? 1.9 : 1 }]}
    >
      <View style={[styles.iconWrap, focused ? styles.iconWrapActive : null]}>
        <Animated.View style={[styles.pill, light && { backgroundColor: c.accentSoft, borderColor: "rgba(69,93,107,0.22)" }, pill]} />
        <View>
          <Feather name={icon} size={19} color={focused ? c.accent : c.muted} />
          {badge ? (
            <View style={[styles.badge, { borderColor: light ? "#F6F8F9" : "#14191C" }]}>
              <Text style={styles.badgeText}>{badge > 9 ? "9+" : badge}</Text>
            </View>
          ) : null}
        </View>
        {focused ? (
          <Text numberOfLines={1} style={[styles.label, { color: c.text, fontFamily: fonts.bodyBold }]}>
            {label}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

/** Floating glass tab bar. Only shows the tabs that make sense for the signed-in role. */
function FloatingTabBar(props: BottomTabBarProps) {
  const { width } = useWindowDimensions();
  // The full-width public site has its own top navigation (components/brand.tsx).
  const frame = useFrame();
  if (frame.siteNav || frame.sideMenu) return null;
  if (Platform.OS === "web" && width >= COLUMN + 2 * (RAIL + 40)) return <SideRail {...props} />;
  return <BottomBar {...props} />;
}

/** Desktop navigation: a quiet vertical rail to the left of the app column. */
function SideRail({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const c = useColors();
  const light = c.scheme === "light";
  const { width } = useWindowDimensions();
  const routes = state.routes.filter((route) => !(descriptors[route.key].options as { hidden?: boolean }).hidden);
  const left = (width - COLUMN) / 2 - RAIL - 28;
  return (
    <View style={{ position: "fixed" as "absolute", top: 96, left, width: RAIL, gap: 6 }}>
      {routes.map((route) => {
        const focused = state.routes[state.index]?.key === route.key;
        const { options } = descriptors[route.key];
        const label = typeof options.title === "string" ? options.title : route.name;
        const badge = typeof options.tabBarBadge === "number" ? options.tabBarBadge : undefined;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={badge ? `${label}, ${badge} unread` : label}
            onPress={() => {
              const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            }}
            style={(st) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              height: 44,
              paddingHorizontal: 14,
              borderRadius: 22,
              borderWidth: 1,
              borderColor: focused ? (light ? "rgba(69,93,107,0.22)" : "rgba(173,191,202,0.28)") : "transparent",
              backgroundColor: focused ? (light ? c.accentSoft : "rgba(173,191,202,0.15)") : (st as { hovered?: boolean }).hovered ? c.surface : "transparent",
            })}
          >
            <Feather name={icons[route.name] ?? "circle"} size={18} color={focused ? c.accent : c.muted} />
            <Text style={{ fontFamily: focused ? fonts.bodyBold : fonts.bodyMedium, fontSize: 14.5, color: focused ? c.text : c.muted }}>{label}</Text>
            {badge ? (
              <View style={[styles.badge, { position: "relative", top: 0, right: 0, marginLeft: "auto", borderColor: "transparent" }]}>
                <Text style={styles.badgeText}>{badge > 9 ? "9+" : badge}</Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

function BottomBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const c = useColors();
  const light = c.scheme === "light";
  const routes = state.routes.filter((route) => !(descriptors[route.key].options as { hidden?: boolean }).hidden);
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <View style={[styles.bar, { height: 60 + insets.bottom, paddingBottom: insets.bottom, borderTopColor: c.lineStrong }]}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: light ? "#F4F6F7" : "#171C1F" }]} />
        {routes.map((route) => {
          const focused = state.routes[state.index]?.key === route.key;
          const { options } = descriptors[route.key];
          const label = typeof options.title === "string" ? options.title : route.name;
          const badge = typeof options.tabBarBadge === "number" ? options.tabBarBadge : undefined;
          return (
            <TabItem
              key={route.key}
              label={label}
              icon={icons[route.name] ?? "circle"}
              focused={focused}
              badge={badge}
              onPress={() => {
                tap();
                const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigateToTab(route.key);
              }}
              onLongPress={() => emitter.emit({ type: "tabLongPress", target: route.key })}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { user } = useAuth();
  const role = user?.role;
  const signedIn = !!user;
  const { unread } = useInboxSummary();
  const hasInbox = role === "student" || role === "teacher";
  const c = useColors();
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: c.bg },
        animation: "shift",
      }}
    >
      <Tabs.Screen name="index" options={{ title: signedIn ? "Today" : "Home" }} />
      <Tabs.Screen name="courses" options={{ title: role === "teacher" ? "Teach" : signedIn && role !== "admin" ? "Learn" : "Courses" }} />
      <Tabs.Screen name="inbox" options={{ title: "Inbox", href: hasInbox ? undefined : null, tabBarBadge: unread || undefined }} />
      <Tabs.Screen name="roadmap" options={{ title: "Roadmap", href: signedIn ? null : undefined }} />
      <Tabs.Screen name="contact" options={{ title: "Contact", href: signedIn ? null : undefined }} />
      <Tabs.Screen
        name="portal"
        options={{ title: signedIn ? "Profile" : "Sign in" }}
        listeners={{
          tabPress: (e) => {
            // Signed out, the tab opens the account sign-in page itself (same look as al-raajih.replit.app/sign-in).
            if (!signedIn) {
              e.preventDefault();
              router.push("/auth/sign-in");
            }
          },
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center" },
  /** Docked, flat bar with a hairline on top, like the original site's solid bands (no glass, no float). */
  bar: {
    flexDirection: "row",
    width: "100%",
    overflow: "hidden",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 6,
  },
  item: { alignItems: "center", justifyContent: "center" },
  iconWrap: { height: 44, minWidth: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, borderRadius: 22 },
  iconWrapActive: { alignSelf: "stretch", marginHorizontal: 2, paddingHorizontal: 14 },
  pill: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: 4, backgroundColor: "rgba(173,191,202,0.15)", borderWidth: 1, borderColor: "rgba(173,191,202,0.28)" },
  label: { fontSize: 13, letterSpacing: 0.1 },
  badge: { position: "absolute", top: -7, right: -10, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: palette.gold, alignItems: "center", justifyContent: "center", paddingHorizontal: 4, borderWidth: 2, borderColor: "#10131B" },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 9.5, color: palette.goldInk },
});
