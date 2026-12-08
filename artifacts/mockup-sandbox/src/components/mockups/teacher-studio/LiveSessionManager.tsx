import { useState, type FormEvent } from "react";
import { useListTeacherLiveSessions, getListTeacherLiveSessionsQueryKey, type LiveSession } from "./preview-support";
import { CalendarDays, Clock3, Edit3, ExternalLink, Link2, Plus, Radio, Trash2, X } from "lucide-react";

type SessionForm = {
  title: string;
  details: string;
  meetingUrl: string;
  startsAt: string;
  timeZone: string;
  durationMinutes: string;
  accessDetails: string;
};

type Props = {
  request: (path: string, method?: string, body?: unknown) => Promise<unknown>;
  onNotice: (message: string) => void;
};

function localDateTimeValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function emptyForm(): SessionForm {
  const startsAt = new Date(Date.now() + 60 * 60 * 1000);
  startsAt.setMinutes(Math.ceil(startsAt.getMinutes() / 15) * 15, 0, 0);
  return {
    title: "",
    details: "",
    meetingUrl: "",
    startsAt: localDateTimeValue(startsAt),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London",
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

export default function LiveSessionManager({ request, onNotice }: Props) {
  const sessionsQuery = useListTeacherLiveSessions({
    query: { queryKey: getListTeacherLiveSessionsQueryKey(), refetchInterval: 60_000, staleTime: 0 },
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<LiveSession | null>(null);
  const [form, setForm] = useState<SessionForm>(emptyForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sessions = sessionsQuery.data ?? [];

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
      startsAt: localDateTimeValue(new Date(session.startsAt)),
      timeZone: session.timeZone,
      durationMinutes: String(session.durationMinutes),
      accessDetails: session.accessDetails,
    });
    setDialogOpen(true);
  };
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const start = new Date(form.startsAt);
    const durationMinutes = Number(form.durationMinutes);
    if (Number.isNaN(start.getTime())) {
      setError("Choose a valid date and time.");
      return;
    }
    if (!Number.isInteger(durationMinutes) || durationMinutes < 15 || durationMinutes > 480) {
      setError("Class duration must be a whole number from 15 to 480 minutes.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      await request(
        editing ? `teacher/live-sessions/${editing.id}` : "teacher/live-sessions",
        editing ? "PATCH" : "POST",
        {
          title: form.title.trim(),
          details: form.details.trim(),
          meetingUrl: form.meetingUrl.trim(),
          startsAt: start.toISOString(),
          timeZone: form.timeZone.trim(),
          durationMinutes,
          accessDetails: form.accessDetails.trim(),
        },
      );
      await sessionsQuery.refetch();
      setDialogOpen(false);
      onNotice(editing ? "Live class details updated." : "Live class shared with students.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save the live class.");
    } finally {
      setBusy(false);
    }
  };
  const remove = async (session: LiveSession) => {
    if (busy || !window.confirm(`Remove “${session.title}” from the student dashboard?`)) return;
    setBusy(true);
    setError("");
    try {
      await request(`teacher/live-sessions/${session.id}`, "DELETE");
      await sessionsQuery.refetch();
      onNotice("Live class removed from the student dashboard.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Could not remove the live class.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="teacher-live-sessions" aria-labelledby="teacher-live-sessions-title">
      <div className="teacher-section-heading">
        <div><span className="teacher-eyebrow">JOINING DETAILS FOR STUDENTS</span><h3 id="teacher-live-sessions-title">Live classes</h3></div>
        <button className="teacher-secondary" type="button" onClick={openCreate}><Plus size={14} /> Schedule a class</button>
      </div>
      {error && !dialogOpen && <p className="teacher-error" role="alert">{error}</p>}
      {sessionsQuery.isLoading ? <div className="teacher-live-empty" role="status">Loading live classes…</div>
        : sessionsQuery.error ? <div className="teacher-live-empty" role="alert"><span>{sessionsQuery.error.message}</span><button type="button" onClick={() => void sessionsQuery.refetch()}>Try again</button></div>
          : sessions.length === 0 ? <div className="teacher-live-empty"><CalendarDays size={17} /><span>No live classes scheduled yet.</span><button type="button" onClick={openCreate}>Schedule the first class</button></div>
            : <div className="teacher-live-list">
              {sessions.map(session => {
                const state = sessionState(session, Date.now());
                return <article className={`teacher-live-row ${state === "ended" ? "is-ended" : ""}`} key={session.id}>
                  <span className={`teacher-live-indicator ${state}`}><Radio size={15} /></span>
                  <div className="teacher-live-copy">
                    <strong>{session.title}</strong>
                    <span><Clock3 size={12} /> {displaySessionTime(session)} · {session.durationMinutes} min</span>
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
                <div><span className="teacher-eyebrow">STUDENT DASHBOARD LINK</span><h2 id="teacher-live-dialog-title">{editing ? "Edit live class" : "Schedule a live class"}</h2><p>Students will see the class link and time in their learning home.</p></div>
                <button className="teacher-icon" type="button" onClick={() => setDialogOpen(false)} aria-label="Close dialog"><X size={18} /></button>
              </div>
              {error && <p className="teacher-error" role="alert">{error}</p>}
              <label className="teacher-field">Class title
                <input required maxLength={160} value={form.title} onChange={event => setForm(value => ({ ...value, title: event.target.value }))} placeholder="Weekly tajweed class" />
              </label>
              <label className="teacher-field">Secure meeting link
                <span className="teacher-link-input"><Link2 size={14} /><input required type="url" inputMode="url" value={form.meetingUrl} onChange={event => setForm(value => ({ ...value, meetingUrl: event.target.value }))} placeholder="https://…" /><ExternalLink size={13} /></span>
                <small>Use the HTTPS link shared by your meeting provider.</small>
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
                <button className="teacher-primary" type="submit" disabled={busy}>{busy ? "Saving…" : editing ? "Save class details" : "Share with students"}</button>
              </div>
            </fieldset>
          </form>
        </section>
      </div>}
    </section>
  );
}
