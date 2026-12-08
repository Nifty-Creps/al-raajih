import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { View } from "react-native";
import Animated, { FadeIn, useAnimatedRef, useScrollOffset } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrandBar } from "@/components/brand";
import { Footer } from "@/components/public";
import { useColors } from "@/components/theme";
import { Ambient, Button, Headline } from "@/components/ui";
import { YouTube } from "@/components/youtube";
import { RoleHome } from "@/features/role-home";
import { VerseCard } from "@/features/verse";
import { Closing, CourseStrip, Hero, Label, Marquee, Paths, Reveal, RevealProvider, ScholarRow } from "@/features/visitor";
import { INSTITUTE } from "@/lib/content";
import { useAuth } from "@/providers/auth";
import { space, TAB_BAR_SPACE } from "@/theme";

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
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={c.statusBar} />
      <Ambient />
      <View style={{ paddingTop: insets.top }}>
        <BrandBar />
      </View>
      <RevealProvider y={y}>
        <Animated.ScrollView ref={ref} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: TAB_BAR_SPACE + insets.bottom * 0.5, gap: space.xxxl }}>
          <Animated.View entering={FadeIn.duration(700)}>
            <Hero />
          </Animated.View>

          <Reveal style={{ gap: space.md, marginTop: -space.lg }}>
            <Marquee />
          </Reveal>

          <Reveal style={{ gap: space.lg, paddingHorizontal: space.xs }}>
            <Label>Two paths</Label>
            <Headline lead="Choose your" em="route." variant="display" />
            <Paths />
          </Reveal>

          <Reveal style={{ gap: space.lg, paddingHorizontal: space.xs }}>
            <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
              <View style={{ gap: space.md }}>
                <Label>Courses</Label>
                <Headline lead="Study that" em="stays." variant="display" />
              </View>
              <Button label="All" kind="ghost" iconRight="arrow-right" compact onPress={() => router.navigate("/courses")} />
            </View>
            <CourseStrip />
          </Reveal>

          <Reveal style={{ paddingHorizontal: space.xs }}>
            <VerseCard />
          </Reveal>

          <Reveal style={{ gap: space.lg, paddingHorizontal: space.xs }}>
            <Label>Endorsed by</Label>
            <ScholarRow />
          </Reveal>

          <Reveal style={{ gap: space.lg, paddingHorizontal: space.xs }}>
            <Label>A note from the institute</Label>
            <YouTube id={INSTITUTE.introVideoId} title="Introduction to Al-Raajih Institute" />
          </Reveal>

          <Reveal>
            <Closing />
          </Reveal>
          <Footer />
        </Animated.ScrollView>
      </RevealProvider>
    </View>
  );
}
