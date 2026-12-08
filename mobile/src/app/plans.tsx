import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Footer } from "@/components/public";
import { useColors } from "@/components/theme";
import { Button, Gap, Headline, Kicker, Screen, TopBar, Txt } from "@/components/ui";
import { plans } from "@/lib/content";
import { radius, space } from "@/theme";

export default function PlansScreen() {
  const c = useColors();
  return (
    <Screen tone="night" header={<TopBar title="Plans & fees" />}>
      <View style={{ paddingTop: space.xl, gap: space.md }}>
        <Kicker>Flexible study / Plans & fees</Kicker>
        <Headline lead={"A pace that fits\n"} em="your season of study." variant="display" />
        <Txt muted>Tell us what you hope to learn and how often you can study. We’ll help you understand the options available to you.</Txt>
      </View>
      <View style={{ marginTop: space.xl, padding: space.xl, borderRadius: radius.xl, backgroundColor: c.surface, gap: space.sm }}>
        <Txt variant="kicker" accent>Published hourly range</Txt>
        <Txt variant="hero">£7 — £15</Txt>
        <Txt variant="small" muted>per hour</Txt>
        <Txt variant="small" faint style={{ marginTop: space.sm }}>Rates are subject to change by course, package and level. This range is for enquiry and planning; it is not a guaranteed quote.</Txt>
      </View>
      <Gap size={space.xl} />
      {plans.map((plan, index) => (
        <View key={plan.title} style={{ paddingVertical: space.xl, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line, gap: space.md }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
            <View style={{ flexDirection: "row", gap: space.md, alignItems: "baseline" }}>
              <Txt variant="kicker" accent>0{index + 1}</Txt>
              <Txt variant="title">{plan.title}</Txt>
            </View>
            <Txt variant="kicker" muted>{plan.pace}</Txt>
          </View>
          {plan.points.map((point) => (
            <View key={point} style={{ flexDirection: "row", gap: space.sm, alignItems: "center" }}>
              <Feather name="check" size={15} color={c.accent} />
              <Txt variant="small">{point}</Txt>
            </View>
          ))}
          <Button label="Discuss this plan" kind="ghost" iconRight="arrow-up-right" onPress={() => router.navigate("/contact")} />
        </View>
      ))}
      <Txt variant="small" faint>The right plan depends on your course, level and availability. Contact the institute for current details before making a decision.</Txt>
      <Footer />
    </Screen>
  );
}
