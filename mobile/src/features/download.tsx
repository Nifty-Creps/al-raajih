import { Feather } from "@/components/icon";
import { Linking, Text, View } from "react-native";
import { useCraft } from "@/features/scroll-craft";
import { mono, PressCard, useSite } from "@/features/visitor";
import { ANDROID_APP_URL } from "@/lib/surface";
import { fonts } from "@/theme";

const PERKS: { icon: React.ComponentProps<typeof Feather>["name"]; title: string; copy: string }[] = [
  { icon: "play-circle", title: "Your lessons", copy: "Course videos, notes and quizzes, picking up where you left off." },
  { icon: "calendar", title: "Your timetable", copy: "Every class in one calendar, with Join one tap away." },
  { icon: "edit-3", title: "Homework", copy: "What your teacher has set, and when it is due." },
  { icon: "bell", title: "Hifz reminders", copy: "A gentle daily nudge and a plan for today’s portion." },
  { icon: "message-circle", title: "Your teacher", copy: "Message your teacher directly between lessons." },
];

/** "Get the app": the website's way into the learner portal, which now lives only in the app. */
export function DownloadSection({ index = "05" }: { index?: string }) {
  const p = useSite();
  const { vw, gutter } = useCraft();
  const narrow = vw < 700;
  const side = (narrow ? 24 : 40) + gutter;
  return (
    <View nativeID="get-the-app" style={{ marginHorizontal: side, marginTop: narrow ? 56 : 88, marginBottom: 8, gap: narrow ? 28 : 36 }}>
      <View style={{ gap: 14, maxWidth: 640 }}>
        <Text style={mono(p.muted, narrow ? 9 : 10)}>
          <Text style={{ color: p.accent }}>{index}</Text>
          {"   "}Get the app
        </Text>
        <Text style={{ fontFamily: fonts.display, fontSize: narrow ? 34 : 48, lineHeight: narrow ? 39 : 54, letterSpacing: narrow ? -1 : -1.6, color: p.text }}>
          Your study space,{"\n"}in your <Text style={{ fontFamily: fonts.displayItalic, color: p.accent }}>pocket.</Text>
        </Text>
        <Text style={{ fontFamily: fonts.body, fontSize: narrow ? 15.5 : 17, lineHeight: narrow ? 24 : 27, color: p.muted }}>
          Enrolled students and teachers sign in through the Al-Raajih app. Download it and use the email and password the institute gave you.
        </Text>
      </View>
      <View style={{ flexDirection: narrow ? "column" : "row", flexWrap: "wrap", gap: 1, backgroundColor: p.line, borderWidth: 1, borderColor: p.line }}>
        {PERKS.map((perk) => (
          <View key={perk.title} style={{ flexBasis: narrow ? undefined : "32%", flexGrow: 1, backgroundColor: p.bg, padding: narrow ? 20 : 24, gap: 8, flexDirection: narrow ? "row" : "column", alignItems: narrow ? "flex-start" : undefined }}>
            <Feather name={perk.icon} size={18} color={p.accent} style={narrow ? { marginTop: 2 } : undefined} />
            <View style={{ flex: narrow ? 1 : undefined, gap: 4 }}>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 16, color: p.text }}>{perk.title}</Text>
              <Text style={{ fontFamily: fonts.body, fontSize: 14.5, lineHeight: 21, color: p.muted }}>{perk.copy}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: narrow ? "column" : "row", gap: 10 }}>
        <PressCard label="Download for Android" onPress={() => void Linking.openURL(ANDROID_APP_URL)} style={{ height: 54, paddingHorizontal: 26, borderRadius: 2, backgroundColor: p.action, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 10 }}>
          <Feather name="download" size={17} color={p.onAction} />
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: p.onAction }}>Download for Android</Text>
        </PressCard>
        <View accessibilityLabel="iPhone app coming soon" style={{ height: 54, paddingHorizontal: 26, borderRadius: 2, borderWidth: 1, borderColor: p.line, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 10 }}>
          <Feather name="smartphone" size={17} color={p.muted} />
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: p.muted }}>iPhone · coming soon</Text>
        </View>
      </View>
      <Text style={{ fontFamily: fonts.body, fontSize: 13, lineHeight: 20, color: p.muted }}>
        On Android, open the download, then allow your browser to install apps if your phone asks.
      </Text>
    </View>
  );
}
