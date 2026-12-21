import { Feather } from "@/components/icon";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { useColors } from "@/components/theme";
import { Button, Sheet, Tappable, Txt, tap } from "@/components/ui";
import { fonts, radius, space } from "@/theme";
import { useTimetable } from "./timetable";
import { locale } from "@/lib/i18n";

const DISMISSED_KEY = "al-raajih.widgetHint.dismissed";
const fmt = (o: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat(locale(), o).format(d);

/**
 * A quiet one-line invitation on Today to add the "Next class" widget, with a how-to sheet.
 * Only on phones and tablets (the web has no Home Screen widgets). Can be dismissed for good.
 */
export function WidgetHint({ force }: { force?: boolean }) {
  const c = useColors();
  const [state, setState] = useState<"loading" | "shown" | "hidden">("loading");
  const [open, setOpen] = useState(false);
  const native = Platform.OS === "ios" || Platform.OS === "android";

  useEffect(() => {
    if (!native && !force) return;
    AsyncStorage.getItem(DISMISSED_KEY)
      .then((v) => setState(v ? "hidden" : "shown"))
      .catch(() => setState("shown"));
  }, [native, force]);

  if ((!native && !force) || state !== "shown") return null;

  const dismiss = () => {
    tap();
    setState("hidden");
    void AsyncStorage.setItem(DISMISSED_KEY, "1");
  };

  return (
    <>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm, paddingVertical: 12, paddingHorizontal: space.md, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.lineStrong }}>
        <Tappable accessibilityLabel="Add the Next class widget to your Home Screen" onPress={() => setOpen(true)} scaleTo={0.99} style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: space.md }}>
          <MiniWidgetIcon />
          <View style={{ flex: 1 }}>
            <Txt variant="caption">Add the Next class widget</Txt>
            <Txt variant="caption" faint style={{ fontSize: 11.5 }}>Next class and Join, on your Home Screen</Txt>
          </View>
          <Feather name="chevron-right" size={15} color={c.faint} />
        </Tappable>
        <Pressable accessibilityRole="button" accessibilityLabel="Hide this tip" hitSlop={10} onPress={dismiss} style={{ paddingLeft: 4 }}>
          <Feather name="x" size={14} color={c.faint} />
        </Pressable>
      </View>
      <WidgetHowTo visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** A tiny 2×2 grid with one filled tile: reads as "Home Screen widget" without words. */
function MiniWidgetIcon() {
  const c = useColors();
  const tile = (filled: boolean) => <View style={{ width: 9, height: 9, borderRadius: 2.5, backgroundColor: filled ? c.accent : "transparent", borderWidth: filled ? 0 : 1, borderColor: c.lineStrong }} />;
  return (
    <View style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: c.accentSoft, alignItems: "center", justifyContent: "center", gap: 3 }}>
      <View style={{ flexDirection: "row", gap: 3 }}>{tile(true)}{tile(false)}</View>
      <View style={{ flexDirection: "row", gap: 3 }}>{tile(false)}{tile(false)}</View>
    </View>
  );
}

/** A faithful little copy of the small widget, filled with the user's own next class. */
function WidgetPreview() {
  const c = useColors();
  const { events } = useTimetable();
  const now = Date.now();
  const next = events.find((e) => e.start.getTime() + e.minutes * 60_000 > now);
  const today = new Date();
  const bg = c.scheme === "light" ? "#F6F8F9" : "#14191C";
  const when = next
    ? `${fmt({ weekday: "short" }, next.start)} · ${fmt({ hour: "numeric", minute: "2-digit" }, next.start)}–${fmt({ hour: "numeric", minute: "2-digit" }, new Date(next.start.getTime() + next.minutes * 60_000))}`
    : "";
  return (
    <View style={{ alignItems: "center", paddingVertical: space.lg }}>
      <View style={{ width: 158, height: 158, borderRadius: 24, backgroundColor: bg, padding: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: c.lineStrong, shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } }}>
        <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 1.4, color: c.accent }}>{fmt({ weekday: "short" }, today).toUpperCase()}</Txt>
        <Txt style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: c.text }}>{today.getDate()}</Txt>
        <View style={{ flex: 1 }} />
        {next ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={{ width: 3, height: 40, borderRadius: 1.5, backgroundColor: next.color }} />
            <View style={{ flex: 1 }}>
              <Txt numberOfLines={2} style={{ fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 16, color: c.text }}>{next.title}</Txt>
              <Txt numberOfLines={1} style={{ fontSize: 11, color: c.muted }}>{when}</Txt>
            </View>
          </View>
        ) : (
          <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 13, color: c.text }}>No classes coming up</Txt>
        )}
      </View>
    </View>
  );
}

function Step({ n, text }: { n: number; text: string }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", gap: space.md, alignItems: "flex-start" }}>
      <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: c.lineStrong, alignItems: "center", justifyContent: "center" }}>
        <Txt variant="caption" muted style={{ fontSize: 11 }}>{n}</Txt>
      </View>
      <Txt variant="small" muted style={{ flex: 1 }}>{text}</Txt>
    </View>
  );
}

export function WidgetHowTo({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const android = Platform.OS === "android";
  const steps = android
    ? ["Touch and hold an empty space on your Home Screen.", "Tap Widgets, then find Al-Raajih.", "Hold Next class and drag it into place."]
    : ["Touch and hold an empty space on your Home Screen until the apps jiggle.", "Tap Edit, then Add Widget, and search for Al-Raajih.", "Pick Next class, choose small or medium, and tap Add Widget."];
  return (
    <Sheet visible={visible} onClose={onClose} kicker="Home Screen" title="Next class, one glance away" footer={<Button label="Done" onPress={onClose} />}>
      <WidgetPreview />
      <Txt variant="small" muted>
        It shows when your next class is and, from an hour before, a Join button that opens the meeting straight away. It updates on its own.
      </Txt>
      <View style={{ gap: space.md, marginTop: space.sm }}>
        {steps.map((s, i) => (
          <Step key={s} n={i + 1} text={s} />
        ))}
      </View>
      {!android ? <Txt variant="caption" faint>You can also add it to your Lock Screen: touch and hold the Lock Screen, tap Customise, then Lock Screen.</Txt> : null}
    </Sheet>
  );
}
