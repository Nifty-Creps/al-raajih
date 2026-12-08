import { Image } from "expo-image";
import { router } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Footer, ScholarCarousel } from "@/components/public";
import { useColors } from "@/components/theme";
import { Button, Gap, Headline, Kicker, Screen, TopBar, Txt } from "@/components/ui";
import { arabicTeachers, quranTeachers } from "@/lib/content";
import { radius, space } from "@/theme";

function TeacherRail({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.xl }} contentContainerStyle={{ gap: space.md, paddingHorizontal: space.xl }}>
      {children}
    </ScrollView>
  );
}

export default function AboutScreen() {
  const c = useColors();
  return (
    <Screen tone="night" header={<TopBar title="About" />}>
      <Animated.View entering={FadeInDown.duration(500)} style={{ paddingTop: space.xl, gap: space.md }}>
        <Kicker>Al-Raajih Institute / Our purpose</Kicker>
        <Headline lead={"Learning rooted\nin the"} em="tradition." variant="hero" />
        <Txt muted>A London institute for Qur’anic and Arabic study, rooted in established traditions of learning.</Txt>
        <Txt variant="kicker" faint>Qur’an · Arabic · Guided study</Txt>
      </Animated.View>

      <View style={{ marginTop: space.xxl, gap: space.md, paddingTop: space.xl, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }}>
        <Kicker index="01">Our mission</Kicker>
        <Headline lead={"Clear guidance.\n"} em="Sound learning." variant="display" />
        <Txt muted>Study Qur’anic recitation, Tajweed, Qiraa’aat, memorisation and Arabic through structured courses.</Txt>
        <Button label="Explore the learning pathways" kind="ghost" iconRight="arrow-right" onPress={() => router.navigate("/roadmap")} />
      </View>

      <Gap size={space.xxl} />
      <Kicker>Arabic studies</Kicker>
      <Gap size={space.sm} />
      <Headline lead="Meet our" em="Arabic teachers." variant="title" />
      <Gap size={space.lg} />
      <TeacherRail>
        {arabicTeachers.map((teacher, index) => (
          <View key={teacher.name} style={{ width: 150, gap: space.sm, alignItems: "flex-start" }}>
            <Image source={teacher.image} style={{ width: 150, height: 150, borderRadius: 75, backgroundColor: c.surface }} contentFit="cover" accessibilityLabel={`Portrait of ${teacher.name}`} />
            <Txt variant="kicker" faint>Arabic teacher {String(index + 1).padStart(2, "0")}</Txt>
            <Txt variant="bodyStrong">{teacher.name}</Txt>
          </View>
        ))}
      </TeacherRail>

      <Gap size={space.xxl} />
      <Kicker>Qur’an studies</Kicker>
      <Gap size={space.sm} />
      <Headline lead="Meet our" em="Qur’an teachers." variant="title" />
      <Gap size={space.lg} />
      <TeacherRail>
        {quranTeachers.map((teacher, index) => (
          <View key={teacher.name} style={{ width: 150, padding: space.lg, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, gap: space.md }}>
            <View style={{ width: 54, height: 54, borderRadius: 27, borderWidth: 1, borderColor: c.accent, alignItems: "center", justifyContent: "center" }}>
              <Txt variant="title" accent>{teacher.initials}</Txt>
            </View>
            <Txt variant="kicker" faint>Qur’an teacher {String(index + 1).padStart(2, "0")}</Txt>
            <Txt variant="bodyStrong">{teacher.name}</Txt>
          </View>
        ))}
      </TeacherRail>

      <Gap size={space.xxl} />
      <Kicker>Scholar endorsements</Kicker>
      <Gap size={space.sm} />
      <Headline lead="Leading" em="scholars." variant="display" />
      <Txt muted style={{ marginTop: space.sm }}>Experts in Qur’anic sciences, recitation and Arabic.</Txt>
      <Gap size={space.lg} />
      <ScholarCarousel />

      <View style={{ marginTop: space.xxl, gap: space.md, alignItems: "flex-start" }}>
        <Kicker>Study with purpose</Kicker>
        <Txt variant="display">Find your next step.</Txt>
        <Button label="Explore current courses" iconRight="arrow-up-right" onPress={() => router.navigate("/courses")} />
      </View>
      <Footer />
    </Screen>
  );
}
