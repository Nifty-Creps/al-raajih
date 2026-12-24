import { Feather } from "@/components/icon";
import { Tabs, type BottomTabBarProps } from "expo-router/js-tabs";
import { router } from "expo-router";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, withSpring, withTiming } from "react-native-reanimated";
import { TText, tap } from "@/components/ui";
import { tr } from "@/lib/i18n";
import { useFrame } from "@/features/frame";
import { useInboxSummary } from "@/features/inbox";
import { useAuth } from "@/providers/auth";
import { useColors } from "@/components/theme";
import { fonts } from "@/theme";
import { ACCOUNTS_HERE } from "@/lib/surface";

/** Column width used by the root layout on wide screens; the side rail sits just left of it. */
const COLUMN = 820;
const RAIL = 210;
/** Inner padding of the floating capsule. */
const BAR_PAD = 6;

type IconName = React.ComponentProps<typeof Feather>["name"];

const icons: Record<string, IconName> = {
  index: "home",
  courses: "book-open",
  inbox: "message-circle",
  roadmap: "map",
  contact: "phone",
  portal: "settings",
};

function onBar(options: object) {
  const o = options as { hidden?: boolean; offBar?: boolean };
  return !o.hidden && !o.offBar;
}

/** Only shows the tabs that make sense: signed in that is Home, Messages and Settings. */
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
  const routes = state.routes.filter((route) => onBar(descriptors[route.key].options));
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
            <TText style={{ fontFamily: focused ? fonts.bodyBold : fonts.bodyMedium, fontSize: 14.5, color: focused ? c.text : c.muted }}>{label}</TText>
            {badge ? (
              <View style={[styles.badge, { position: "relative", top: 0, right: 0, marginLeft: "auto", borderColor: "transparent" }]}>
                <TText style={styles.badgeText}>{badge > 9 ? "9+" : badge}</TText>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Signed-in phone navigation: a floating charcoal capsule with three stops (Home, Messages, Settings).
 * A slate pill glides to the current stop; labels sit under the icons in the site's mono caps.
 */
function BottomBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const c = useColors();
  const light = c.scheme === "light";
  const { width } = useWindowDimensions();
  const routes = state.routes.filter((route) => onBar(descriptors[route.key].options));
  const barWidth = Math.min(width - 48, 64 + routes.length * 84);
  const slot = (barWidth - BAR_PAD * 2) / Math.max(routes.length, 1);
  const activeKey = state.routes[state.index]?.key;
  const active = routes.findIndex((route) => route.key === activeKey);
  const ink = light ? "#1B1B1B" : "#161A1C";
  const indicator = useAnimatedStyle(() => ({
    opacity: withTiming(active < 0 ? 0 : 1, { duration: 180 }),
    transform: [{ translateX: withSpring(Math.max(active, 0) * slot, { damping: 22, stiffness: 240, mass: 0.9 }) }],
  }));
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, 10) + 8 }]}>
      <View
        style={[
          styles.capsule,
          {
            width: barWidth,
            backgroundColor: ink,
            borderColor: light ? "rgba(0,0,0,0.06)" : "rgba(173,191,202,0.16)",
            shadowColor: "#000",
          },
        ]}
      >
        <Animated.View style={[styles.indicator, { width: slot, left: BAR_PAD }, indicator]}>
          <View style={[styles.indicatorFill, { backgroundColor: light ? "#2B3237" : "rgba(173,191,202,0.14)" }]} />
        </Animated.View>
        {routes.map((route, i) => {
          const focused = i === active;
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
                tap();
                const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigateToTab(route.key);
              }}
              onLongPress={() => emitter.emit({ type: "tabLongPress", target: route.key })}
              style={[styles.stop, { width: slot }]}
            >
              <View>
                <Feather name={icons[route.name] ?? "circle"} size={19} color={focused ? "#E6EDF1" : "rgba(214,224,230,0.52)"} />
                {badge ? (
                  <View style={[styles.badge, { borderColor: ink }]}>
                    <TText style={styles.badgeText}>{badge > 9 ? "9+" : badge}</TText>
                  </View>
                ) : null}
              </View>
              <TText numberOfLines={1} style={[styles.label, { color: focused ? "#E6EDF1" : "rgba(214,224,230,0.48)" }]}>
                {tr(label).toUpperCase()}
              </TText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/**
 * Keeps a tab reachable by links (e.g. Settings → My courses) but off the bar.
 * `href: null` would make the route unreachable, so the bars skip `offBar` tabs instead (`hidden` is taken by the router for guarded routes).
 */
function hide<T extends object>(options: T, offBar: boolean): T {
  return { ...options, offBar } as T;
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
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      {/* Signed in, courses are reached from Home and Settings, so the bar stays at three stops. */}
      <Tabs.Screen name="courses" options={hide({ title: "Courses" }, signedIn)} />
      <Tabs.Screen name="inbox" options={{ title: "Messages", href: hasInbox ? undefined : null, tabBarBadge: unread || undefined }} />
      <Tabs.Screen name="roadmap" options={hide({ title: "Roadmap" }, signedIn)} />
      <Tabs.Screen name="contact" options={hide({ title: "Contact" }, signedIn)} />
      <Tabs.Screen name="download" options={hide({ title: "Get the app" }, true)} />
      <Tabs.Screen
        name="portal"
        options={hide({ title: signedIn ? "Settings" : "Sign in" }, !ACCOUNTS_HERE)}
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
  capsule: {
    flexDirection: "row",
    alignItems: "center",
    height: 64,
    paddingHorizontal: BAR_PAD,
    borderRadius: 32,
    borderWidth: StyleSheet.hairlineWidth,
    shadowOpacity: 0.22,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  indicator: { position: "absolute", top: BAR_PAD, bottom: BAR_PAD, paddingHorizontal: 2 },
  indicatorFill: { flex: 1, borderRadius: 26 },
  stop: { height: "100%", alignItems: "center", justifyContent: "center", gap: 5 },
  label: { fontFamily: fonts.monoMedium, fontSize: 8.5, letterSpacing: 1.1 },
  badge: { position: "absolute", top: -6, right: -11, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: "#ADBFCA", alignItems: "center", justifyContent: "center", paddingHorizontal: 4, borderWidth: 2, borderColor: "#161A1C" },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 9.5, color: "#161A1C" },
});
