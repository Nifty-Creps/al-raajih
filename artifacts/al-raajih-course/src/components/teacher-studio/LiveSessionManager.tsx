import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getListTeacherLiveSessionsQueryKey,
  useCreateLiveSession,
  useDeleteLiveSession,
  useListTeacherLiveSessions,
  useUpdateLiveSession,
  type LiveSession,
  type LiveSessionInput,
  type CourseId,
} from "@workspace/api-client-react";
import { CalendarDays, Clock3, Edit3, ExternalLink, Link2, Plus, Radio, Trash2, Video, X } from "lucide-react";
import { getMeetingProvider, meetingProviderName, type MeetingProvider } from "@/lib/meeting-provider";

type SessionForm = {
  title: string;
  details: string;
  meetingUrl: string;
  provider: MeetingProvider;
  startsAt: string;
  timeZone: string;
  durationMinutes: string;
  accessDetails: string;
};

type Props = {
  onNotice: (message: string) => void;
  openOnMount?: boolean;
  courseId?: CourseId;
};

function localDateTimeValue(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const value = (type: string) => parts.find(part => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}T${value("hour")}:${value("minute")}`;
}

function dateTimeInTimeZoneToIso(value: string, timeZone: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) throw new RangeError("Choose a valid date and time.");
  const [, yearValue, monthValue, dayValue, hourValue, minuteValue] = match;
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  const hour = Number(hourValue);
  const minute = Number(minuteValue);
  const desiredUtc = Date.UTC(year, month - 1, day, hour, minute);
  let instant = desiredUtc;
  const formatter = new Intl.DateTimeFormat("en", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const partsAt = (date: Date) => {
    const parts = formatter.formatToParts(date);
    const valueOf = (type: string) => Number(parts.find(part => part.type === type)?.value);
    return { year: valueOf("year"), month: valueOf("month"), day: valueOf("day"), hour: valueOf("hour"), minute: valueOf("minute") };
  };
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = partsAt(new Date(instant));
    const representedUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
    instant = desiredUtc - (representedUtc - instant);
  }
  const resolved = partsAt(new Date(instant));
  if (resolved.year !== year || resolved.month !== month || resolved.day !== day || resolved.hour !== hour || resolved.minute !== minute) {
    throw new RangeError("That local time is skipped when the clocks change. Choose another time.");
  }
  return new Date(instant).toISOString();
}

function emptyForm(): SessionForm {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London";
  const startsAt = new Date(Date.now() + 60 * 60 * 1000);
  startsAt.setMinutes(Math.ceil(startsAt.getMinutes() / 15) * 15, 0, 0);
  return {
    title: "",
    details: "",
    meetingUrl: "",
    provider: "google-meet",
    startsAt: localDateTimeValue(startsAt, timeZone),
    timeZone,
    durationMinutes: "60",
    accessDetails: "",
  };
}

function displaySessionTime(session: LiveSession): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: session.timeZone,
  }).format(new Date(session.startsAt));
}

function sessionState(session: LiveSession, now: number): "live" | "upcoming" | "ended" {
  const start = new Date(session.startsAt).getTime();
  if (start <= now && start + session.durationMinutes * 60_000 > now) return "live";
  return start > now ? "upcoming" : "ended";
}

export default function LiveSessionManager({ onNotice, openOnMount = false, courseId = "tuhfatul-atfaal" }: Props) {
  const queryClient = useQueryClient();
  const createSession = useCreateLiveSession();
  const updateSession = useUpdateLiveSession();
  const deleteSession = useDeleteLiveSession();
  const params = { courseId };
  const queryKey = getListTeacherLiveSessionsQueryKey(params);
  const sessionsQuery = useListTeacherLiveSessions(params, {
    query: { queryKey, refetchInterval: 60_000, staleTime: 0 },
  });
  const [dialogOpen, setDialogOpen] = useState(openOnMount);
  const [editing, setEditing] = useState<LiveSession | null>(null);
  const [form, setForm] = useState<SessionForm>(emptyForm);
  const [error, setError] = useState("");
  const sessions = sessionsQuery.data ?? [];
  const busy = createSession.isPending || updateSession.isPending || deleteSession.isPending;

  const openCreate = () => {
    setError("");
    setEditing(null);
    setForm(emptyForm());
    setDialogOpen(true);
  };
  const openEdit = (session: LiveSession) => {
    setError("");
    setEditing(session);
    setForm({
      title: session.title,
      details: session.details,
      meetingUrl: session.meetingUrl,
      provider: getMeetingProvider(session.meetingUrl) ?? "google-meet",
      startsAt: localDateTimeValue(new Date(session.startsAt), session.timeZone),
      timeZone: session.timeZone,
      durationMinutes: String(session.durationMinutes),
      accessDetails: session.accessDetails,
    });
    setDialogOpen(true);
  };
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    let startsAt: string;
    const durationMinutes = Number(form.durationMinutes);
    try {
      startsAt = dateTimeInTimeZoneToIso(form.startsAt, form.timeZone.trim());
    } catch (dateError) {
      setError(dateError instanceof Error ? dateError.message : "Choose a valid date and time.");
      return;
    }
    if (getMeetingProvider(form.meetingUrl) !== form.provider) {
      setError(`Add a valid ${meetingProviderName(form.provider)} link that starts with https://.`);
      return;
    }
    if (!Number.isInteger(durationMinutes) || durationMinutes < 15 || durationMinutes > 480) {
      setError("Class duration must be a whole number from 15 to 480 minutes.");
      return;
    }

    setError("");
    try {
      const data: LiveSessionInput = {
        courseId,
        title: form.title.trim(),
        ...(form.details.trim() ? { details: form.details.trim() } : {}),
        meetingUrl: form.meetingUrl.trim(),
        startsAt,
        timeZone: form.timeZone.trim(),
        durationMinutes,
        ...(form.accessDetails.trim() ? { accessDetails: form.accessDetails.trim() } : {}),
      };
      if (editing) await updateSession.mutateAsync({ id: editing.id, data });
      else await createSession.mutateAsync({ data });
      await queryClient.invalidateQueries({ queryKey });
      await sessionsQuery.refetch();
      setDialogOpen(false);
      onNotice(editing ? "Live class details updated." : "Live class shared with students.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save the live class.");
    }
  };
  const remove = async (session: LiveSession) => {
    if (busy || !window.confirm(`Remove “${session.title}” from the student dashboard?`)) return;
    setError("");
    try {
      await deleteSession.mutateAsync({ id: session.id });
      await queryClient.invalidateQueries({ queryKey });
      await sessionsQuery.refetch();
      onNotice("Live class removed from the student dashboard.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Could not remove the live class.");
    }
  };

  return (
    <section className="teacher-live-sessions" aria-labelledby="teacher-live-sessions-title">
      <div className="teacher-section-heading">
        <div><span className="teacher-eyebrow">SHARED ON THE STUDENT HOME</span><h3 id="teacher-live-sessions-title">Class schedule</h3></div>
        <button className="teacher-primary" type="button" onClick={openCreate}><Plus size={15} /> Schedule live class</button>
      </div>
      {error && !dialogOpen && <p className="teacher-error" role="alert">{error}</p>}
      {sessionsQuery.isLoading ? <div className="teacher-live-empty" role="status">Loading live classes…</div>
        : sessionsQuery.error ? <div className="teacher-live-empty" role="alert"><span>{sessionsQuery.error.message}</span><button type="button" onClick={() => void sessionsQuery.refetch()}>Try again</button></div>
          : sessions.length === 0 ? <div className="teacher-live-empty"><CalendarDays size={17} /><span>No live classes scheduled yet.</span><button type="button" onClick={openCreate}>Schedule a class</button></div>
            : <div className="teacher-live-list">
              {sessions.map(session => {
                const state = sessionState(session, Date.now());
                return <article className={`teacher-live-row ${state === "ended" ? "is-ended" : ""}`} key={session.id}>
                  <span className={`teacher-live-indicator ${state}`}><Radio size={15} /></span>
                  <div className="teacher-live-copy">
                    <strong>{session.title}</strong>
                    <span><Clock3 size={12} /> {displaySessionTime(session)} · {session.durationMinutes} min</span>
                    {getMeetingProvider(session.meetingUrl) && <small><Video size={12} /> {meetingProviderName(getMeetingProvider(session.meetingUrl)!)} link</small>}
                    {session.details && <small>{session.details}</small>}
                  </div>
                  <span className={`teacher-live-status ${state}`}>{state === "live" ? "LIVE NOW" : state === "upcoming" ? "UPCOMING" : "ENDED"}</span>
                  <div className="teacher-live-actions">
                    <a href={session.meetingUrl} target="_blank" rel="noreferrer" aria-label={`Open class link for ${session.title}`}><ExternalLink size={14} /></a>
                    <button type="button" onClick={() => openEdit(session)} aria-label={`Edit ${session.title}`}><Edit3 size={14} /></button>
                    <button type="button" disabled={busy} onClick={() => void remove(session)} aria-label={`Remove ${session.title}`}><Trash2 size={14} /></button>
                  </div>
                </article>;
              })}
            </div>}

      {dialogOpen && <div className="teacher-modal-backdrop" onMouseDown={event => { if (!busy && event.target === event.currentTarget) setDialogOpen(false); }}>
        <section className="teacher-modal teacher-live-modal" role="dialog" aria-modal="true" aria-labelledby="teacher-live-dialog-title" onKeyDown={event => { if (event.key === "Escape" && !busy) setDialogOpen(false); }}>
          <form onSubmit={event => void save(event)}>
            <fieldset disabled={busy} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
              <div className="teacher-modal-head">
              <div><span className="teacher-eyebrow">STUDENT HOME</span><h2 id="teacher-live-dialog-title">{editing ? "Edit live class" : "Schedule a live class"}</h2><p>Share a Zoom or Google Meet link. Students see the class in their learning home as soon as you save.</p></div>
                <button className="teacher-icon" type="button" onClick={() => setDialogOpen(false)} aria-label="Close dialog"><X size={18} /></button>
              </div>
              {error && <p className="teacher-error" role="alert">{error}</p>}
              <label className="teacher-field">Class title
                <input required maxLength={160} value={form.title} onChange={event => setForm(value => ({ ...value, title: event.target.value }))} placeholder="Weekly tajweed class" />
              </label>
              <div className="teacher-field">
                <span>Meeting platform</span>
                <div className="teacher-meeting-options" role="radiogroup" aria-label="Meeting platform">
                  {(["google-meet", "zoom"] as const).map(provider => <button
                    key={provider}
                    type="button"
                    role="radio"
                    aria-checked={form.provider === provider}
                    className={form.provider === provider ? "is-selected" : ""}
                    onClick={() => setForm(value => ({ ...value, provider }))}
                  ><Video size={15} /> {meetingProviderName(provider)}</button>)}
                </div>
              </div>
              <label className="teacher-field">{meetingProviderName(form.provider)} link
                <span className="teacher-link-input"><Link2 size={14} /><input required type="url" inputMode="url" value={form.meetingUrl} onChange={event => setForm(value => {
                  const meetingUrl = event.target.value;
                  return { ...value, meetingUrl, provider: getMeetingProvider(meetingUrl) ?? value.provider };
                })} placeholder={form.provider === "google-meet" ? "https://meet.google.com/…" : "https://zoom.us/j/…"} /><ExternalLink size={13} /></span>
                <small>Paste the secure link students should use to join.</small>
              </label>
              <label className="teacher-field">Date and time
                <input required type="datetime-local" value={form.startsAt} onChange={event => setForm(value => ({ ...value, startsAt: event.target.value }))} />
              </label>
              <div className="teacher-field-row">
                <label className="teacher-field">Time zone
                  <input required maxLength={80} value={form.timeZone} onChange={event => setForm(value => ({ ...value, timeZone: event.target.value }))} placeholder="Europe/London" />
                </label>
                <label className="teacher-field">Duration (minutes)
                  <input required type="number" min={15} max={480} step={1} value={form.durationMinutes} onChange={event => setForm(value => ({ ...value, durationMinutes: event.target.value }))} />
                </label>
              </div>
              <label className="teacher-field">Student note <span className="teacher-optional">OPTIONAL</span>
                <textarea maxLength={1000} rows={3} value={form.details} onChange={event => setForm(value => ({ ...value, details: event.target.value }))} placeholder="What students should prepare…" />
              </label>
              <label className="teacher-field">Access details <span className="teacher-optional">OPTIONAL</span>
                <textarea maxLength={500} rows={2} value={form.accessDetails} onChange={event => setForm(value => ({ ...value, accessDetails: event.target.value }))} placeholder="Passcode or joining instructions…" />
              </label>
              <div className="teacher-modal-foot">
                <button className="teacher-cancel" type="button" disabled={busy} onClick={() => setDialogOpen(false)}>Cancel</button>
                <button className="teacher-primary" type="submit" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Save and share with students"}</button>
              </div>
            </fieldset>
          </form>
        </section>
      </div>}
    </section>
  );
}
