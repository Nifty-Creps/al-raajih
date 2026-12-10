import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { View } from "react-native";
import Animated, { useAnimatedRef, useScrollOffset } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrandBar } from "@/components/brand";
import { RoleHome } from "@/features/role-home";
import { CoursePan, LandingHero } from "@/features/landing-craft";
import { ScrollCraft } from "@/features/scroll-craft";
import { ClosingCard, NoteCard, PrivateLessonsCard, Reveal, RevealProvider, RoadmapTiles, ScholarRow, SectionHead, SiteBackdrop, useSite } from "@/features/visitor";
import { useAuth } from "@/providers/auth";
import { TAB_BAR_SPACE } from "@/theme";

export default function HomeScreen() {
  const { user } = useAuth();
  if (user) return <RoleHome />;
  return <PublicHome />;
}

function PublicHome() {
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
      <RevealProvider y={y}>
        <Animated.ScrollView ref={ref} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 6, paddingBottom: TAB_BAR_SPACE + insets.bottom * 0.5 + 8 }}>
          <LandingHero />
          <Reveal style={{ marginTop: 8 }}>
            <PrivateLessonsCard />
          </Reveal>
          <View style={{ height: 40 }} />
          <CoursePan />
          <Reveal style={{ marginTop: 52 }}>
            <SectionHead title="Study roadmaps" action="Explore" onAction={() => router.navigate("/roadmap")} />
            <RoadmapTiles />
          </Reveal>
          <Reveal style={{ marginTop: 52 }}>
            <SectionHead title="Endorsed by leading scholars" />
            <ScholarRow />
          </Reveal>
          <Reveal style={{ marginTop: 52 }}>
            <NoteCard />
          </Reveal>
          <Reveal style={{ marginTop: 52 }}>
            <ClosingCard />
          </Reveal>
        </Animated.ScrollView>
      </RevealProvider>
      </ScrollCraft>
    </View>
  );
}
