import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Dimensions, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { images, scholars, type PublicCourse, type Scholar } from "@/lib/content";
import { courseAccents, fonts, forest, radius, space } from "@/theme";
import { useColors } from "./theme";
import { Txt, tap } from "./ui";

const { width } = Dimensions.get("window");

export function ScholarCard({ scholar, cardWidth }: { scholar: Scholar; cardWidth: number }) {
  const c = useColors();
  return (
    <View style={{ width: cardWidth, borderRadius: radius.xl, overflow: "hidden", backgroundColor: c.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line }}>
      <View style={{ height: cardWidth * 1.05 }}>
        <Image source={scholar.image} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={200} accessibilityLabel={`Portrait of ${scholar.name}`} />
        <LinearGradient colors={["transparent", "rgba(14,15,17,0.15)", c.surface]} locations={[0.45, 0.7, 1]} style={StyleSheet.absoluteFill} />
        <View style={{ position: "absolute", top: space.lg, left: space.lg, flexDirection: "row", gap: 8, alignItems: "center", backgroundColor: "rgba(14,15,17,0.6)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill }}>
          <Txt variant="kicker" accent>{scholar.index}</Txt>
          <Txt variant="kicker" color="#F2F0EB">{scholar.field}</Txt>
        </View>
      </View>
      <View style={{ padding: space.xl, paddingTop: 0, gap: space.sm }}>
        <Txt variant="title">{scholar.name}</Txt>
        <Txt variant="arabic" muted style={{ fontSize: 18, textAlign: "left", alignSelf: "flex-end" }}>{scholar.arabic}</Txt>
        <Txt variant="small" muted>{scholar.description}</Txt>
      </View>
    </View>
  );
}

export function ScholarCarousel() {
  const cardWidth = Math.min(width * 0.78, 360);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={cardWidth + space.md}
      decelerationRate="fast"
      contentContainerStyle={{ gap: space.md, paddingHorizontal: space.xl }}
      style={{ marginHorizontal: -space.xl }}
      accessibilityLabel="Scholar endorsements"
    >
      {scholars.map((scholar) => (
        <ScholarCard key={scholar.index} scholar={scholar} cardWidth={cardWidth} />
      ))}
    </ScrollView>
  );
}

export function CourseCard({ course, wide }: { course: PublicCourse; wide?: boolean }) {
  const c = useColors();
  const accent = courseAccents[course.id];
  const cardWidth = wide ? undefined : Math.min(width * 0.74, 320);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${course.title} — ${course.action}`}
      onPress={() => {
        tap();
        router.push(`/course/${course.id}`);
      }}
      style={({ pressed }) => [
        { width: cardWidth, borderRadius: radius.xl, overflow: "hidden", backgroundColor: c.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line },
        pressed && { opacity: 0.88, transform: [{ scale: 0.99 }] },
      ]}
    >
      <View style={{ height: wide ? 190 : 170 }}>
        <Image source={images.covers[course.id]} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        <LinearGradient colors={["rgba(14,15,17,0.05)", "rgba(14,15,17,0.7)"]} style={StyleSheet.absoluteFill} />
        <View style={{ position: "absolute", top: space.lg, left: space.lg, right: space.lg, flexDirection: "row", justifyContent: "space-between" }}>
          <Txt variant="kicker" color="#F2F0EB">COURSE {course.number} / 03</Txt>
          <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(242,240,235,0.94)", alignItems: "center", justifyContent: "center" }}>
            <Feather name="arrow-up-right" size={17} color="#0E0F11" />
          </View>
        </View>
        {course.arabic ? (
          <Txt variant="arabic" color="#F2F0EB" style={{ position: "absolute", bottom: space.md, right: space.lg, fontSize: 24 }}>{course.arabic}</Txt>
        ) : null}
      </View>
      <View style={{ padding: space.lg, gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: accent.accent }} />
          <Txt variant="kicker" muted>{course.teacher}</Txt>
        </View>
        <Txt variant="title">{course.title}</Txt>
        <Txt variant="small" muted>{course.detail}</Txt>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 }}>
          <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 14 }} color={accent.accent}>{course.action}</Txt>
          <Feather name="arrow-right" size={14} color={accent.accent} />
        </View>
      </View>
    </Pressable>
  );
}

export function PathwayRow({ index, title, arabic, detail, onPress }: { index: string; title: string; arabic: string; detail: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [{ paddingVertical: space.xl, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line, gap: space.sm }, pressed && { opacity: 0.75 }]}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Txt variant="kicker" accent>{index}</Txt>
        <Txt variant="arabic" muted style={{ fontSize: 20 }}>{arabic}</Txt>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", gap: space.lg }}>
        <View style={{ flex: 1, gap: 6 }}>
          <Txt variant="display">{title}</Txt>
          <Txt variant="small" muted>{detail}</Txt>
        </View>
        <View style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.lineStrong, alignItems: "center", justifyContent: "center" }}>
          <Feather name="arrow-up-right" size={19} color={c.text} />
        </View>
      </View>
    </Pressable>
  );
}

export function Footer() {
  const c = useColors();
  return (
    <View style={{ marginTop: space.xxxl, paddingTop: space.xl, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line, gap: space.md, alignItems: "center" }}>
      <Image source={images.emblem} tintColor={c.scheme === "light" ? forest : undefined} style={{ width: 40, height: 45, opacity: 0.8 }} contentFit="contain" />
      <Txt variant="kicker" faint center>AL-RAAJIH · LONDON · QUR’AN · ARABIC</Txt>
    </View>
  );
}
