import * as Notifications from "expo-notifications";
import { useEffect } from "react";
import { Platform } from "react-native";
import type { HifzRemind } from "./hifz-store";

/** Hour and minute of each reminder slot the learner can pick. */
export const REMIND_TIMES: Record<Exclude<HifzRemind, "off">, [number, number]> = {
  fajr: [6, 30],
  morning: [8, 30],
  afternoon: [13, 30],
  evening: [19, 30],
};

const PREFIX = "hifz-nudge-";
const DAYS_AHEAD = 14;

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

/** Gentle, varied lines so the daily nudge never reads like a nag. */
function message(dayIndex: number, lesson: string, streak: number) {
  const lines: { title: string; body: string }[] = [
    { title: "Your lesson is waiting", body: `${lesson}. A few quiet minutes is all it takes.` },
    { title: "A moment with the Qur’an", body: "Sit with today’s portion before the day gets busy." },
    { title: "Little and often", body: "The most beloved deeds are the constant ones, even if small." },
    { title: "Keep it close", body: "Read your close lesson once, then add something new." },
    { title: "Today’s portion", body: `${lesson}. Bismillah.` },
    { title: "Revision keeps it", body: "What you revise today stays with you tomorrow." },
    { title: "Five calm minutes", body: "Open your plan, listen once, recite once." },
  ];
  if (streak >= 2 && dayIndex === 0) return { title: `${streak + 1} days in a row?`, body: `Keep your streak going: ${lesson}.` };
  return lines[(dayIndex + new Date().getDate()) % lines.length];
}

export async function askNudgePermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Re-plans the next two weeks of daily hifz reminders. Called whenever the plan or today's
 * ticks change: today's nudge is skipped once the day's portion is done.
 */
export async function planNudges({ remind, lesson, streak, doneToday }: { remind: HifzRemind | undefined; lesson: string; streak: number; doneToday: boolean }) {
  if (Platform.OS === "web") return;
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(scheduled.filter((n) => n.identifier.startsWith(PREFIX)).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
    if (!remind || remind === "off") return;
    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted) return;
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("hifz", { name: "Hifz reminders", importance: Notifications.AndroidImportance.DEFAULT });
    }
    const [hour, minute] = REMIND_TIMES[remind];
    const now = new Date();
    for (let i = 0; i < DAYS_AHEAD; i++) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hour, minute);
      if (at <= now || (i === 0 && doneToday)) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: `${PREFIX}${i}`,
        content: { ...message(i, lesson, streak), data: { url: "/hifz" } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: "hifz" },
      });
    }
  } catch {
    // Reminders are a nicety; never let them break the app.
  }
}

/** Opens the hifz tracker when a reminder is tapped. */
export function useNudgeTaps(open: (url: string) => void) {
  const response = Notifications.useLastNotificationResponse();
  const id = response?.notification.request.identifier;
  const url = response?.notification.request.content.data?.url;
  useEffect(() => {
    if (id?.startsWith(PREFIX) && typeof url === "string") open(url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
}
