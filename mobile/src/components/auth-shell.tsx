import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState, type ReactNode } from "react";
import { View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { hadiths, images } from "@/lib/content";
import { forest, palette, space } from "@/theme";
import { useColors } from "./theme";
import { Gap, Headline, IconButton, Screen, Txt } from "./ui";

/** Quiet, minimal frame shared by every account screen. */
export function AuthShell({ kicker, title, em, intro, children, showHadith = false }: { kicker: string; title: string; em?: string; intro?: string; children: ReactNode; showHadith?: boolean }) {
  const c = useColors();
  const [hadithIndex, setHadithIndex] = useState(0);
  useEffect(() => {
    if (!showHadith) return;
    const timer = setInterval(() => setHadithIndex((i) => (i + 1) % hadiths.length), 7000);
    return () => clearInterval(timer);
  }, [showHadith]);
  const hadith = hadiths[hadithIndex];
  return (
    <Screen
      tone="night"
      edges={["top", "bottom"]}
      header={
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: space.xl, paddingVertical: space.md }}>
          <Image source={images.emblem} tintColor={c.scheme === "light" ? forest : undefined} style={{ width: 30, height: 34 }} contentFit="contain" />
          <IconButton name="x" label="Close" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
        </View>
      }
    >
      <Animated.View entering={FadeInDown.duration(450)} style={{ paddingTop: space.xl, gap: space.md }}>
        <Txt variant="kicker" accent>{kicker}</Txt>
        <Headline lead={title} em={em} variant="display" />
        {intro ? <Txt muted>{intro}</Txt> : null}
      </Animated.View>
      <Gap size={space.xl} />
      <View style={{ gap: space.lg }}>{children}</View>
      {showHadith ? (
        <Animated.View key={hadithIndex} entering={FadeIn.duration(600)} style={{ marginTop: space.xxxl, gap: space.sm, paddingLeft: space.lg, borderLeftWidth: 1, borderLeftColor: palette.brass }}>
          <Txt variant="kicker" color={palette.brass}>{hadith.topic}</Txt>
          <Txt variant="arabic" style={{ textAlign: "right" }}>{hadith.arabic}</Txt>
          <Txt variant="small" muted italic>“{hadith.translation}”</Txt>
          <Txt variant="kicker" faint>{hadith.citation}</Txt>
        </Animated.View>
      ) : null}
    </Screen>
  );
}
