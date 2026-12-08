import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton, bookPrivateLesson, GlassFill, SiteBackdrop, mono, PAD, PRIVATE_LESSON_PRICE, useSite } from "@/features/visitor";
import { IconButton } from "@/components/ui";
import { arabicTeachers } from "@/lib/content";
import { fonts } from "@/theme";

const INCLUDED = [
  { icon: "user", text: "One-to-one with an institute teacher" },
  { icon: "book-open", text: "Qur’an reading, tajwid, hifz or Arabic" },
  { icon: "clock", text: "Times arranged around you" },
] as const;

const STEPS = [
  { title: "Message us", copy: "Tell us what you’d like to study." },
  { title: "Meet your teacher", copy: "We match you with the right teacher." },
  { title: "Book your sessions", copy: "Choose times that suit you." },
];

const FOCUS = ["Qur’an reading", "Tajwid", "Hifz & revision", "Arabic"];

export default function PrivateLessonsScreen() {
  const p = useSite();
  const insets = useSafeAreaInsets();
  const card = { backgroundColor: p.card, borderRadius: 22, borderWidth: 1, borderColor: p.line, overflow: "hidden" } as const;
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <SiteBackdrop />
      <StatusBar style={p.light ? "dark" : "light"} />
      <View style={{ paddingTop: insets.top + 6, paddingHorizontal: PAD - 4, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <IconButton name="chevron-left" label="Go back" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
        <Text style={mono(p.muted, 9)}>One-to-one</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: PAD, paddingBottom: 130 + insets.bottom, gap: 16 }}>
        <Animated.View entering={FadeInDown.duration(600)} style={{ paddingTop: 8, paddingBottom: 6 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 40, lineHeight: 42, letterSpacing: -1.8, color: p.text }}>
            Private lessons{"\n"}
            <Text style={{ color: p.accent }}>at your pace.</Text>
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(600).delay(100)} style={[card, { padding: 22, gap: 18 }]}>
          <GlassFill />
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 60, lineHeight: 62, letterSpacing: -2.4, color: p.text }}>{PRIVATE_LESSON_PRICE}</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 15, color: p.muted, marginBottom: 12 }}>per session</Text>
          </View>
          <View style={{ height: 1, backgroundColor: p.line }} />
          <View style={{ gap: 14 }}>
            {INCLUDED.map((item) => (
              <View key={item.text} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: p.light ? "rgba(69,93,107,0.09)" : "rgba(173,191,202,0.1)", alignItems: "center", justifyContent: "center" }}>
                  <Feather name={item.icon} size={15} color={p.accent} />
                </View>
                <Text style={{ fontFamily: fonts.body, fontSize: 14.5, color: p.text, flex: 1 }}>{item.text}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(600).delay(180)} style={{ gap: 10, marginTop: 8 }}>
          <Text style={mono(p.muted, 9)}>What you can study</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {FOCUS.map((f) => (
              <View key={f} style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, overflow: "hidden", backgroundColor: p.card, borderWidth: 1, borderColor: p.line }}>
                <GlassFill />
                <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13.5, color: p.text }}>{f}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(600).delay(260)} style={{ gap: 10, marginTop: 8 }}>
          <Text style={mono(p.muted, 9)}>How it works</Text>
          <View style={[card, { paddingHorizontal: 18 }]}>
            <GlassFill />
            {STEPS.map((step, i) => (
              <View key={step.title} style={{ flexDirection: "row", gap: 14, paddingVertical: 16, borderTopWidth: i ? 1 : 0, borderTopColor: p.line }}>
                <Text style={{ fontFamily: fonts.display, fontSize: 22, color: p.accent, width: 26 }}>{i + 1}</Text>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: p.text }}>{step.title}</Text>
                  <Text style={{ fontFamily: fonts.body, fontSize: 13.5, color: p.muted }}>{step.copy}</Text>
                </View>
              </View>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(600).delay(340)} style={{ gap: 10, marginTop: 8 }}>
          <Text style={mono(p.muted, 9)}>Some of our teachers</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -PAD }} contentContainerStyle={{ gap: 14, paddingHorizontal: PAD }}>
            {arabicTeachers.map((t) => (
              <View key={t.name} style={{ width: 88, alignItems: "center", gap: 8 }}>
                <Image source={t.image} style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: p.card }} contentFit="cover" contentPosition="top" />
                <Text style={{ fontFamily: fonts.body, fontSize: 12, color: p.muted, textAlign: "center" }} numberOfLines={2}>{t.name}</Text>
              </View>
            ))}
          </ScrollView>
        </Animated.View>
      </ScrollView>

      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: PAD, paddingTop: 12, paddingBottom: insets.bottom + 14, backgroundColor: p.card, borderTopWidth: 1, borderTopColor: p.line, flexDirection: "row", alignItems: "center", gap: 14, overflow: "hidden" }}>
        <GlassFill />
        <View>
          <Text style={{ fontFamily: fonts.display, fontSize: 24, color: p.text }}>{PRIVATE_LESSON_PRICE}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 12, color: p.muted }}>per session</Text>
        </View>
        <ActionButton label="Book a session" icon="message-circle" onPress={bookPrivateLesson} style={{ flex: 1, height: 52 }} />
      </View>
    </View>
  );
}
