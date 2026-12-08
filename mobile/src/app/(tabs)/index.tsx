import { Image } from "expo-image";
import { VerseCard } from "@/features/verse";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { BrandBar } from "@/components/brand";
import { CourseCard, Footer, PathwayRow, ScholarCarousel } from "@/components/public";
import { Button, Gap, Headline, Kicker, Screen, Txt } from "@/components/ui";
import { YouTube } from "@/components/youtube";
import { images, INSTITUTE, publicCourses } from "@/lib/content";
import { palette, space } from "@/theme";
import { ScrollView } from "react-native";
import { RoleHome } from "@/features/role-home";
import { useAuth } from "@/providers/auth";

export default function HomeScreen() {
  const { user } = useAuth();
  if (user) return <RoleHome />;
  return <PublicHome />;
}

function PublicHome() {
  return (
    <Screen tabs glow header={<BrandBar />}>
      <View>
        <Image source={images.emblem} style={{ position: "absolute", right: -30, top: 10, width: 200, height: 225, opacity: 0.08 }} contentFit="contain" />
        <Animated.View entering={FadeInDown.duration(600)} style={{ paddingTop: space.xxl, gap: space.lg }}>
          <Kicker index="✦">Explore the study roadmap</Kicker>
          <Headline lead={"Nurturing\n"} em="Quranic Heritage" variant="hero" />
          <Txt muted style={{ fontSize: 17, lineHeight: 26, maxWidth: 360 }}>
            Authentic Quranic education, where traditional systems meet modern learning methods.
          </Txt>
          <View style={{ flexDirection: "row", gap: space.md, flexWrap: "wrap" }}>
            <Button label="Begin your journey" iconRight="arrow-up-right" onPress={() => router.navigate("/contact")} />
            <Button label="Roadmap" kind="secondary" onPress={() => router.navigate("/roadmap")} />
          </View>
        </Animated.View>
      </View>

      <Animated.View entering={FadeInDown.duration(600).delay(100)} style={{ marginTop: space.xxl }}>
        <VerseCard />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(600).delay(150)} style={{ marginTop: space.xxl, gap: space.md }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: palette.gold }} />
          <Txt variant="kicker" muted>A note from the institute</Txt>
        </View>
        <YouTube id={INSTITUTE.introVideoId} title="Introduction to Al-Raajih Institute" />
      </Animated.View>

      <Gap size={space.xxxl} />
      <Kicker index="01">Knowledge & transmission</Kicker>
      <Gap size={space.sm} />
      <Headline lead="Endorsed by leading" em="scholars." variant="display" />
      <Gap size={space.sm} />
      <Txt variant="kicker" faint>Swipe to explore · 01—03</Txt>
      <Gap size={space.lg} />
      <ScholarCarousel />
      <Button label="Meet our scholars & teachers" kind="ghost" iconRight="arrow-right" onPress={() => router.push("/about")} style={{ marginTop: space.md }} />

      <Gap size={space.xxl} />
      <Kicker index="02">Study roadmaps</Kicker>
      <Gap size={space.sm} />
      <Headline lead="Choose a" em="study route." variant="display" />
      <Gap size={space.lg} />
      <PathwayRow index="07 STAGES" title="The Qur’an" arabic="القرآن" detail="From Qaaidah Essentials to the Complete Ijazah Program." onPress={() => router.navigate({ pathname: "/roadmap", params: { path: "quran" } })} />
      <PathwayRow index="03 STAGES" title="Arabic" arabic="العربية" detail="From foundational essentials to advanced study." onPress={() => router.navigate({ pathname: "/roadmap", params: { path: "arabic" } })} />

      <Gap size={space.xxl} />
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
        <View style={{ gap: space.sm, flex: 1 }}>
          <Kicker index="03">The course library</Kicker>
          <Headline lead="Study that" em="stays with you." variant="display" />
        </View>
      </View>
      <Gap size={space.sm} />
      <Txt muted>Traditional texts. Guided study. A living relationship with knowledge.</Txt>
      <Gap size={space.lg} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.xl }} contentContainerStyle={{ gap: space.md, paddingHorizontal: space.xl }}>
        {publicCourses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </ScrollView>
      <Button label="View all courses" kind="ghost" iconRight="arrow-right" onPress={() => router.navigate("/courses")} style={{ marginTop: space.md }} />

      <View style={{ marginTop: space.xxl, padding: space.xl, borderRadius: 28, backgroundColor: palette.ink2, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)", gap: space.lg, overflow: "hidden" }}>
        <LinearGradient colors={["rgba(227,194,125,0.16)", "transparent"]} style={{ position: "absolute", inset: 0 }} />
        <Kicker index="04">Begin where you are</Kicker>
        <Headline lead={"The next step\nstarts"} em="here." variant="display" />
        <Button label="Begin your journey" iconRight="arrow-up-right" onPress={() => router.navigate("/contact")} />
        <Button label="Learner portal" kind="secondary" icon="log-in" onPress={() => router.navigate("/portal")} />
      </View>
      <Footer />
    </Screen>
  );
}
