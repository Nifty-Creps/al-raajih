import { useState } from "react";
import { View } from "react-native";
import { LessonTimePicker, type Booked } from "@/components/lesson-time";
import { Button, Field, Notice, Txt } from "@/components/ui";
import { deviceTimeZone } from "@/lib/format";
import { space } from "@/theme";

export type SessionDraft = {
  title: string;
  details: string;
  meetingUrl: string;
  /** Optional: e.g. a fresh Zoom link once a free meeting stops at 40 minutes. */
  secondMeetingUrl: string;
  startsAt: Date;
  durationMinutes: string;
  accessDetails: string;
  timeZone: string;
  /** New sessions only: how many weeks in a row to schedule (1 = once). */
  repeatWeeks: number;
};

export function emptySessionDraft(): SessionDraft {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  start.setHours(18, 0, 0, 0);
  return { title: "", details: "", meetingUrl: "", secondMeetingUrl: "", startsAt: start, durationMinutes: "60", accessDetails: "", timeZone: deviceTimeZone(), repeatWeeks: 1 };
}

function isMeetingLink(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return url.protocol === "https:" && (host === "meet.google.com" || host === "zoom.us" || host.endsWith(".zoom.us"));
  } catch {
    return false;
  }
}

export function validateSession(draft: SessionDraft, { titleOptional = false } = {}): string | null {
  if (!titleOptional && !draft.title.trim()) return "Give the session a title.";
  try {
    const url = new URL(draft.meetingUrl.trim());
    const host = url.hostname.toLowerCase();
    if (url.protocol !== "https:" || !(host === "meet.google.com" || host === "zoom.us" || host.endsWith(".zoom.us"))) {
      return "Use an https Google Meet or Zoom link.";
    }
  } catch {
    return "Add the Google Meet or Zoom link.";
  }
  const second = draft.secondMeetingUrl.trim();
  if (second && !isMeetingLink(second)) return "The second link should be an https Google Meet or Zoom link, or left empty.";
  const minutes = Number(draft.durationMinutes);
  if (!Number.isInteger(minutes) || minutes < 15 || minutes > 360) return "Duration should be between 15 and 360 minutes.";
  return null;
}

/** The draft's start time, moved on by whole weeks (local time, so clocks changing doesn't shift the lesson). */
export function weeklyStarts(draft: SessionDraft): Date[] {
  const weeks = Math.max(1, draft.repeatWeeks || 1);
  return Array.from({ length: weeks }, (_, i) => {
    const d = new Date(draft.startsAt);
    d.setDate(d.getDate() + i * 7);
    return d;
  });
}

/** Shared form for course live classes and private lessons. */
export function SessionForm({ draft, onChange, showAccess = true, showTitle = true, maxMinutes = 240, booked, allowRepeat, error, onDelete, deleting }: { draft: SessionDraft; onChange: (d: SessionDraft) => void; showAccess?: boolean; showTitle?: boolean; maxMinutes?: number; booked?: Booked[]; allowRepeat?: boolean; error?: string; onDelete?: () => void; deleting?: boolean }) {
  const set = <K extends keyof SessionDraft>(key: K, value: SessionDraft[K]) => onChange({ ...draft, [key]: value });
  return (
    <View style={{ gap: space.xl }}>
      {showTitle ? <Field label="Title" value={draft.title} onChangeText={(v) => set("title", v)} maxLength={160} placeholder="e.g. Noon sākinah and tanwīn" /> : null}
      <LessonTimePicker
        value={draft.startsAt}
        onChange={(d) => set("startsAt", d)}
        minutes={Number(draft.durationMinutes) || 60}
        onMinutesChange={(m) => set("durationMinutes", String(m))}
        maxMinutes={maxMinutes}
        booked={booked}
        repeat={allowRepeat ? draft.repeatWeeks : undefined}
        onRepeatChange={(w) => set("repeatWeeks", w)}
      />
      <Field label="Meeting link" value={draft.meetingUrl} onChangeText={(v) => set("meetingUrl", v)} autoCapitalize="none" keyboardType="url" placeholder="https://meet.google.com/…" />
      <View style={{ gap: 6 }}>
        <Field label="Second link (optional)" value={draft.secondMeetingUrl} onChangeText={(v) => set("secondMeetingUrl", v)} autoCapitalize="none" keyboardType="url" placeholder="https://zoom.us/j/…" />
        <Txt variant="small" faint>For lessons that need a new link partway, like free Zoom, which stops after 40 minutes. Learners see “Join part 1” and “Join part 2”.</Txt>
      </View>
      <Field label="Details" value={draft.details} onChangeText={(v) => set("details", v)} multiline placeholder={showTitle ? "What to prepare, pages to bring…" : "Notes for the learner (optional)"} />
      {showAccess ? <Field label="Access details" value={draft.accessDetails} onChangeText={(v) => set("accessDetails", v)} placeholder="Passcode or joining notes (optional)" /> : null}
      {error ? <Notice tone="danger">{error}</Notice> : null}
      {onDelete ? <Button label="Delete session" kind="danger" icon="trash-2" loading={deleting} onPress={onDelete} /> : null}
    </View>
  );
}
