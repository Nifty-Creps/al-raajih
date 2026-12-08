import { router } from "expo-router";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { BrandBar } from "@/components/brand";
import { CourseCard, Footer } from "@/components/public";
import { Button, Gap, Headline, Kicker, Screen, Txt } from "@/components/ui";
import { publicCourses } from "@/lib/content";
import { space } from "@/theme";

export default function CoursesScreen() {
  return (
    <Screen tone="night" header={<BrandBar />} contentStyle={{ paddingBottom: 140 }}>
      <Animated.View entering={FadeInDown.duration(500)} style={{ paddingTop: space.xl, gap: space.md }}>
        <Kicker>Al-Raajih Institute / Courses</Kicker>
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
          <Headline lead="Our" em="courses." variant="hero" />
          <View style={{ alignItems: "flex-end" }}>
            <Txt variant="number" accent>03</Txt>
            <Txt variant="kicker" muted style={{ textAlign: "right" }}>Courses to{"\n"}explore</Txt>
          </View>
        </View>
        <Txt muted>Choose a course to meet its teacher and see the information currently available.</Txt>
      </Animated.View>
      <Gap size={space.xl} />
      <View style={{ gap: space.lg }}>
        {publicCourses.map((course, index) => (
          <Animated.View key={course.id} entering={FadeInDown.duration(500).delay(100 + index * 80)}>
            <CourseCard course={course} wide />
          </Animated.View>
        ))}
      </View>
      <Gap size={space.xl} />
      <View style={{ gap: space.md }}>
        <Txt variant="title">Looking for Arabic?</Txt>
        <Txt muted>Arabic courses are on their way. Explore the Arabic pathway on the roadmap in the meantime.</Txt>
        <View style={{ flexDirection: "row", gap: space.md, flexWrap: "wrap" }}>
          <Button label="Arabic pathway" kind="secondary" compact onPress={() => router.navigate({ pathname: "/roadmap", params: { path: "arabic" } })} />
          <Button label="Plans & fees" kind="secondary" compact onPress={() => router.push("/plans")} />
        </View>
      </View>
      <Footer />
    </Screen>
  );
}
