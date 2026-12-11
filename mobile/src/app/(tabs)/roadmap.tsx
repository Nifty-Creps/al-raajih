import { useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { View } from "react-native";
import Animated, { useAnimatedRef, useScrollOffset } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrandBar } from "@/components/brand";
import { Footer } from "@/components/public";
import { Journey, RoadmapClose, RoadmapHero, type PathKey } from "@/features/roadmap-craft";
import { ScrollCraft } from "@/features/scroll-craft";
import { SiteBackdrop, useSite } from "@/features/visitor";
import { TAB_BAR_SPACE } from "@/theme";

export default function RoadmapScreen() {
  const params = useLocalSearchParams<{ path?: string }>();
  const [pathKey, setPathKey] = useState<PathKey>(params.path === "arabic" ? "arabic" : "quran");
  useEffect(() => {
    if (params.path === "arabic" || params.path === "quran") setPathKey(params.path);
  }, [params.path]);
  const p = useSite();
  const insets = useSafeAreaInsets();
  const ref = useAnimatedRef<Animated.ScrollView>();
  const y = useScrollOffset(ref);
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <SiteBackdrop />
      <StatusBar style={p.light ? "dark" : "light"} />
      <View style={{ paddingTop: insets.top }}>
        <BrandBar />
      </View>
      <ScrollCraft y={y}>
        <Animated.ScrollView ref={ref} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + insets.bottom * 0.5 + 8 }}>
          <RoadmapHero pathKey={pathKey} onPath={setPathKey} />
          <Journey pathKey={pathKey} />
          <RoadmapClose />
          <View style={{ paddingHorizontal: 24, width: "100%", maxWidth: 968, alignSelf: "center" }}>
            <Footer />
          </View>
        </Animated.ScrollView>
      </ScrollCraft>
    </View>
  );
}
