import { Feather } from "@/components/icon";
import { Linking, StyleSheet, View } from "react-native";
import type { LiveSession, PrivateLesson } from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, Txt } from "@/components/ui";
import { formatSessionTime, meetingProviderName } from "@/lib/format";
import { radius, space } from "@/theme";
import { t } from "@/lib/i18n";

type Session = Pick<LiveSession, "title" | "startsAt" | "timeZone" | "durationMinutes" | "meetingUrl"> & {
  secondMeetingUrl?: string;
  details?: string;
  accessDetails?: string;
  teacherName?: string;
  studentName?: string;
};

export function isLiveNow(session: Session) {
  const start = new Date(session.startsAt).getTime();
  const now = Date.now();
  return now >= start - 10 * 60_000 && now <= start + session.durationMinutes * 60_000;
}

export function SessionCard({ session, actions, perspective = "student" }: { session: Session | LiveSession | PrivateLesson; actions?: React.ReactNode; perspective?: "student" | "teacher" }) {
  const c = useColors();
  const time = formatSessionTime(session.startsAt, session.timeZone);
  const live = isLiveNow(session as Session);
  const s = session as Session;
  return (
    <View style={{ flexDirection: "row", borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: live ? c.danger : c.line, overflow: "hidden" }}>
      <View style={{ width: 78, alignItems: "center", justifyContent: "center", paddingVertical: space.lg, backgroundColor: live ? `${c.danger}1A` : c.accentSoft, gap: 2, borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: c.line }}>
        <Txt variant="kicker" color={live ? c.danger : c.accent}>{time.weekday}</Txt>
        <Txt variant="title" style={{ fontSize: 30, lineHeight: 34 }}>{time.day}</Txt>
        <Txt variant="caption" muted>{time.month}</Txt>
      </View>
      <View style={{ flex: 1, padding: space.lg, gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {live ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.danger }} /> : <Feather name="radio" size={12} color={c.accent} />}
          <Txt variant="caption" color={live ? c.danger : c.accent} style={{ fontFamily: "FamiljenGrotesk_600SemiBold" }}>{live ? "Live now" : `${time.time} · ${t("{n} min", { n: session.durationMinutes })}`}</Txt>
        </View>
        <Txt variant="heading">{session.title}</Txt>
        {s.details ? <Txt variant="small" muted numberOfLines={3}>{s.details}</Txt> : null}
        {s.accessDetails ? <Txt variant="small" faint>{s.accessDetails}</Txt> : null}
        <Txt variant="small" faint>
          {perspective === "teacher" && s.studentName ? t("With {name}", { name: s.studentName }) : s.teacherName ? t("With {name}", { name: s.teacherName }) : ""}
        </Txt>
        <View style={{ flexDirection: "row", gap: space.sm, flexWrap: "wrap", marginTop: 4 }}>
          <JoinButtons compact url={session.meetingUrl} second={s.secondMeetingUrl} kind={live ? "primary" : "secondary"} />
          {actions}
        </View>
      </View>
    </View>
  );
}

/**
 * "Join on Zoom", or "Join part 1" + "Join part 2" when the teacher added a second link
 * (for example because a free Zoom meeting stops after 40 minutes).
 */
export function JoinButtons({ url, second, compact, kind = "primary", style }: { url: string; second?: string | null; compact?: boolean; kind?: "primary" | "secondary"; style?: object }) {
  const provider = meetingProviderName(url);
  if (!second) {
    return <Button compact={compact} label={t("Join on {provider}", { provider })} icon="video" kind={kind} style={style} onPress={() => void Linking.openURL(url)} />;
  }
  return (
    <View style={[{ flexDirection: "row", gap: space.sm, flexWrap: "wrap" }, style]}>
      <Button compact={compact} label="Join part 1" icon="video" kind={kind} onPress={() => void Linking.openURL(url)} />
      <Button compact={compact} label="Join part 2" icon="video" kind="secondary" onPress={() => void Linking.openURL(second)} />
    </View>
  );
}
