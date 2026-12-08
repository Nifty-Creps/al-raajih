import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import Animated, { useAnimatedRef, useScrollOffset } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrandBar } from "@/components/brand";
import { useColors } from "@/components/theme";
import { RoleHome } from "@/features/role-home";
import { Closing, Hero, Offerings, Pathways, RevealProvider, Scholars, SiteFooter, site } from "@/features/visitor";
import { useAuth } from "@/providers/auth";
import { TAB_BAR_SPACE } from "@/theme";

export default function HomeScreen() {
  const { user } = useAuth();
  if (user) return <RoleHome />;
  return <PublicHome />;
}

function PublicHome() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const ref = useAnimatedRef<Animated.ScrollView>();
  const y = useScrollOffset(ref);
  const top = c.scheme === "light" ? "#ECEFF0" : site.night;
  return (
    <View style={{ flex: 1, backgroundColor: site.charcoal }}>
      <StatusBar style={c.scheme === "light" ? "dark" : "light"} />
      <View style={{ paddingTop: insets.top, backgroundColor: top }}>
        <BrandBar />
      </View>
      <RevealProvider y={y}>
        <Animated.ScrollView ref={ref} showsVerticalScrollIndicator={false} style={{ backgroundColor: top }} contentContainerStyle={{ flexGrow: 1 }}>
          <Hero />
          <Scholars />
          <Pathways />
          <Offerings />
          <Closing />
          <SiteFooter bottom={TAB_BAR_SPACE + insets.bottom * 0.5} />
        </Animated.ScrollView>
      </RevealProvider>
    </View>
  );
}
