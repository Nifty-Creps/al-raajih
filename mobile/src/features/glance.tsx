import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Fragment } from "react";
import { StyleSheet, View } from "react-native";
import { useColors } from "@/components/theme";
import { Glass, Khatam, Tappable, Txt } from "@/components/ui";
import { hijriToday } from "@/lib/format";
import { fonts, radius, space } from "@/theme";

type IconName = React.ComponentProps<typeof Feather>["name"];

export type GlanceStat = { icon: IconName; color: string; value: number | string; label: string; hint: string; onPress?: () => void; active?: boolean };
export type GlanceFocus = { text: string; icon: IconName; onPress?: () => void } | null;

function Stat({ icon, color, value, label, hint, onPress, active }: GlanceStat) {
  return (
    <Tappable accessibilityLabel={`${value} ${label}`} onPress={onPress} disabled={!onPress} scaleTo={0.95} style={{ flex: 1, alignItems: "center", gap: 6, paddingVertical: space.sm, borderRadius: radius.lg, backgroundColor: active ? `${color}14` : undefined }}>
      <View style={{ width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", backgroundColor: `${color}1F`, borderWidth: 1, borderColor: `${color}55` }}>
        <Feather name={icon} size={16} color={color} />
      </View>
      <Txt variant="display" style={{ fontSize: 36, lineHeight: 42, marginTop: 4 }}>{value}</Txt>
      <Txt variant="caption" style={{ fontFamily: fonts.bodyBold, letterSpacing: 0.3 }}>{label}</Txt>
      <Txt variant="caption" faint numberOfLines={1} style={{ fontSize: 11 }}>{hint}</Txt>
    </Tappable>
  );
}

function Divider() {
  return <LinearGradient colors={["rgba(227,194,125,0)", "rgba(227,194,125,0.38)", "rgba(227,194,125,0)"]} style={{ width: 1, alignSelf: "stretch", marginVertical: space.sm }} />;
}

/**
 * One glass panel that summarises what matters to this person today: three stats split by gold
 * hairlines, the Hijri date, and a single "focus" line pointing at the most useful next step.
 */
export function GlancePanel({ title = "Today at a glance", stats, focus }: { title?: string; stats: GlanceStat[]; focus?: GlanceFocus }) {
  const c = useColors();
  const hijri = hijriToday();
  return (
    <Glass rim="rgba(227,194,125,0.28)" fill="rgba(255,255,255,0.045)" style={{ borderRadius: radius.xl }}>
      <LinearGradient pointerEvents="none" colors={["rgba(227,194,125,0.16)", "rgba(227,194,125,0)"]} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 0.8 }} style={StyleSheet.absoluteFill} />
      <LinearGradient pointerEvents="none" colors={["rgba(79,193,176,0)", "rgba(79,193,176,0.12)"]} start={{ x: 0.3, y: 0.2 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: space.xl, paddingTop: space.lg }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Khatam size={12} />
          <Txt variant="kicker" accent>{title}</Txt>
        </View>
        {hijri ? <Txt variant="caption" faint>{hijri}</Txt> : null}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: space.md, paddingVertical: space.lg }}>
        {stats.map((s, i) => (
          <Fragment key={s.label}>
            {i ? <Divider /> : null}
            <Stat {...s} />
          </Fragment>
        ))}
      </View>
      {focus ? (
        <Tappable accessibilityLabel={focus.text} onPress={focus.onPress} disabled={!focus.onPress} scaleTo={0.99} style={{ flexDirection: "row", alignItems: "center", gap: space.sm, paddingHorizontal: space.xl, paddingVertical: space.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "rgba(227,194,125,0.22)", backgroundColor: "rgba(227,194,125,0.07)" }}>
          <Feather name={focus.icon} size={14} color={c.accent} />
          <Txt variant="small" style={{ flex: 1, fontFamily: fonts.bodyMedium }} numberOfLines={1}>{focus.text}</Txt>
          {focus.onPress ? <Feather name="arrow-right" size={15} color={c.accent} /> : null}
        </Tappable>
      ) : null}
    </Glass>
  );
}
