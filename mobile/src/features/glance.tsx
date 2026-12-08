import { Feather } from "@expo/vector-icons";
import { Fragment } from "react";
import { StyleSheet, View } from "react-native";
import { useColors } from "@/components/theme";
import { Glass, Tappable, Txt } from "@/components/ui";
import { radius, space } from "@/theme";

type IconName = React.ComponentProps<typeof Feather>["name"];

export type GlanceStat = { icon: IconName; color: string; value: number | string; label: string; hint: string; onPress?: () => void; active?: boolean };
export type GlanceFocus = { text: string; icon: IconName; onPress?: () => void } | null;

function Stat({ icon, color, value, label, onPress, active }: GlanceStat) {
  return (
    <Tappable accessibilityLabel={`${value} ${label}`} onPress={onPress} disabled={!onPress} scaleTo={0.95} style={{ flex: 1, paddingVertical: 12, paddingHorizontal: space.md, gap: 2, borderRadius: radius.lg, backgroundColor: active ? `${color}18` : undefined }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
        <Feather name={icon} size={13} color={color} />
        <Txt variant="display" style={{ fontSize: 22, lineHeight: 26 }} numberOfLines={1}>{value}</Txt>
      </View>
      <Txt variant="caption" faint numberOfLines={1} style={{ fontSize: 11.5 }}>{label}</Txt>
    </Tappable>
  );
}

function Divider() {
  return <View style={{ width: StyleSheet.hairlineWidth, alignSelf: "stretch", marginVertical: 12, backgroundColor: "rgba(173,191,202,0.28)" }} />;
}

/**
 * A slim glass strip of three stats for the top of each home. It sits under the greeting and
 * stays quiet, so the screen's one hero card keeps the attention. An optional focus line
 * underneath points at the single most useful next step.
 */
export function GlancePanel({ stats, focus }: { title?: string; stats: GlanceStat[]; focus?: GlanceFocus }) {
  const c = useColors();
  return (
    <View style={{ gap: space.sm }}>
      <Glass style={{ borderRadius: radius.lg, flexDirection: "row", alignItems: "stretch", padding: 3 }}>
        {stats.map((s, i) => (
          <Fragment key={s.label}>
            {i ? <Divider /> : null}
            <Stat {...s} />
          </Fragment>
        ))}
      </Glass>
      {focus ? (
        <Tappable accessibilityLabel={focus.text} onPress={focus.onPress} disabled={!focus.onPress} scaleTo={0.99} style={{ flexDirection: "row", alignItems: "center", gap: space.sm, paddingHorizontal: space.xs }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.accent }} />
          <Txt variant="small" muted style={{ flex: 1 }} numberOfLines={1}>{focus.text}</Txt>
          {focus.onPress ? <Feather name="chevron-right" size={15} color={c.accent} /> : null}
        </Tappable>
      ) : null}
    </View>
  );
}
