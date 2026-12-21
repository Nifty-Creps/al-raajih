import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Platform, View } from "react-native";
import { space } from "@/theme";
import { useColors, useTone } from "./theme";
import { Button, Field, Txt } from "./ui";
import { locale } from "@/lib/i18n";

const toLocalInput = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

/** Date and time picker that works on iOS, Android and web. */
export function DateTimeField({ label, value, onChange }: { label: string; value: Date; onChange: (d: Date) => void }) {
  const c = useColors();
  const tone = useTone();
  if (Platform.OS === "web") {
    return (
      <Field
        label={label}
        defaultValue={toLocalInput(value)}
        placeholder="YYYY-MM-DD HH:MM"
        onChangeText={(text) => {
          const parsed = new Date(text.replace(" ", "T"));
          if (!Number.isNaN(parsed.getTime())) onChange(parsed);
        }}
        hint="Local time, e.g. 2026-12-14 18:30"
      />
    );
  }
  if (Platform.OS === "android") {
    const open = (mode: "date" | "time") =>
      DateTimePickerAndroid.open({
        value,
        mode,
        is24Hour: true,
        onChange: (_event, date) => {
          if (date) onChange(date);
        },
      });
    return (
      <View style={{ gap: 8 }}>
        <Txt variant="kicker" muted>{label}</Txt>
        <View style={{ flexDirection: "row", gap: space.sm }}>
          <Button compact kind="secondary" icon="calendar" label={value.toLocaleDateString(locale())} onPress={() => open("date")} style={{ flex: 1 }} />
          <Button compact kind="secondary" icon="clock" label={value.toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" })} onPress={() => open("time")} style={{ flex: 1 }} />
        </View>
      </View>
    );
  }
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="kicker" muted>{label}</Txt>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm, paddingVertical: 6, paddingHorizontal: space.sm, borderRadius: 14, borderWidth: 1, borderColor: c.line, alignSelf: "flex-start" }}>
        <DateTimePicker value={value} mode="datetime" display="compact" themeVariant={tone === "night" ? "dark" : "light"} accentColor={c.accent} onChange={(_event, date) => date && onChange(date)} />
      </View>
    </View>
  );
}
