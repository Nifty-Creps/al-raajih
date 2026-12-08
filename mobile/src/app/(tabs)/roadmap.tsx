import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { BrandBar } from "@/components/brand";
import { Footer } from "@/components/public";
import { useColors } from "@/components/theme";
import { Button, Gap, Headline, Kicker, Screen, Segmented, Txt, tap } from "@/components/ui";
import { pathways } from "@/lib/content";
import { fonts, radius, space } from "@/theme";

type PathKey = keyof typeof pathways;

function Timeline({ pathKey }: { pathKey: PathKey }) {
  const c = useColors();
  const pathway = pathways[pathKey];
  const [selected, setSelected] = useState(0);
  useEffect(() => setSelected(0), [pathKey]);
  const stage = pathway.stages[selected];
  return (
    <View style={{ gap: space.xl }}>
      <Animated.View key={`${pathKey}-${selected}`} entering={FadeIn.duration(250)} style={{ borderRadius: radius.xl, backgroundColor: c.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, padding: space.xl, gap: space.md }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Txt variant="kicker" accent>STAGE {stage.number}</Txt>
          <Txt variant="kicker" faint>{String(selected + 1).padStart(2, "0")} / {String(pathway.stages.length).padStart(2, "0")}</Txt>
        </View>
        <Txt variant="number" accent style={{ opacity: 0.09, position: "absolute", right: space.lg, bottom: space.xxxl + space.lg, fontSize: 110, lineHeight: 114 }}>{stage.number}</Txt>
        <Txt variant="title" style={{ marginTop: space.lg }}>{stage.title}</Txt>
        <Txt muted>{stage.copy}</Txt>
        {pathKey === "quran" && stage.number === "04" ? (
          <Button label="Current course: Tuhfatul Atfaal" kind="ghost" iconRight="arrow-up-right" onPress={() => router.push("/course/tuhfatul-atfaal")} />
        ) : null}
        <View style={{ flexDirection: "row", gap: space.md, marginTop: space.sm }}>
          <Button label="Previous" icon="chevron-left" kind="secondary" compact disabled={selected === 0} onPress={() => setSelected((s) => Math.max(0, s - 1))} style={{ flex: 1 }} />
          <Button label="Next" iconRight="chevron-right" kind="secondary" compact disabled={selected === pathway.stages.length - 1} onPress={() => setSelected((s) => Math.min(pathway.stages.length - 1, s + 1))} style={{ flex: 1 }} />
        </View>
      </Animated.View>

      <View>
        {pathway.stages.map((item, index) => {
          const active = index === selected;
          const last = index === pathway.stages.length - 1;
          return (
            <Pressable
              key={item.number}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Stage ${item.number}: ${item.title}`}
              onPress={() => {
                tap();
                setSelected(index);
              }}
              style={{ flexDirection: "row", gap: space.lg }}
            >
              <View style={{ alignItems: "center", width: 36 }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: active ? c.accent : c.lineStrong, backgroundColor: active ? c.accent : c.bg, alignItems: "center", justifyContent: "center" }}>
                  <Txt style={{ fontFamily: fonts.mono, fontSize: 11 }} color={active ? c.onAccent : c.muted}>{item.number}</Txt>
                </View>
                {!last ? <View style={{ width: 1, flex: 1, minHeight: 24, backgroundColor: index < selected ? c.accent : c.line }} /> : null}
              </View>
              <View style={{ flex: 1, paddingTop: 7, paddingBottom: space.xl, gap: 3 }}>
                <Txt variant="bodyStrong" color={active ? c.text : c.muted}>{item.title}</Txt>
                {active ? null : <Txt variant="small" faint numberOfLines={1}>{item.copy}</Txt>}
              </View>
              {active ? <Feather name="chevron-right" size={16} color={c.accent} style={{ marginTop: 10 }} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function RoadmapScreen() {
  const params = useLocalSearchParams<{ path?: string }>();
  const [pathKey, setPathKey] = useState<PathKey>(params.path === "arabic" ? "arabic" : "quran");
  useEffect(() => {
    if (params.path === "arabic" || params.path === "quran") setPathKey(params.path);
  }, [params.path]);
  const pathway = pathways[pathKey];
  return (
    <Screen tone="night" header={<BrandBar />} contentStyle={{ paddingBottom: 140 }}>
      <Animated.View entering={FadeInDown.duration(500)} style={{ paddingTop: space.xl, gap: space.md }}>
        <Kicker>Study roadmap</Kicker>
        <Headline lead={"Your path to\n"} em="excellence." variant="hero" />
        <Txt muted>Seven Qur’an stages and three Arabic stages, from foundational learning to advanced study.</Txt>
      </Animated.View>
      <Gap size={space.xl} />
      <Segmented
        scroll={false}
        value={pathKey}
        onChange={setPathKey}
        options={[
          { value: "quran", label: "Qur’an studies" },
          { value: "arabic", label: "Arabic studies" },
        ]}
      />
      <Gap size={space.xl} />
      <Animated.View key={pathKey} entering={FadeInDown.duration(350)} style={{ gap: space.sm }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Txt variant="kicker" accent>{pathway.tag}</Txt>
          <Txt variant="arabic" muted>{pathway.arabic}</Txt>
        </View>
        <Txt variant="display">{pathway.label}</Txt>
        <Txt muted>{pathway.description}</Txt>
      </Animated.View>
      <Gap size={space.xl} />
      <Timeline pathKey={pathKey} />
      <Txt variant="small" faint style={{ marginTop: space.lg }}>
        These published pathways outline progression; they do not confirm current enrolment or course availability. Contact us to discuss your level and learning goals.
      </Txt>
      <Button label="Discuss your level with us" iconRight="arrow-up-right" onPress={() => router.navigate("/contact")} style={{ marginTop: space.xl }} />
      <Footer />
    </Screen>
  );
}
