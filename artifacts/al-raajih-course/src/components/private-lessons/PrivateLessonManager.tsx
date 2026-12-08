import { useMemo, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetPrivateLessonHomeQueryKey,
  getListTeacherPrivateLessonsQueryKey,
  getListTeacherPrivateStudentsQueryKey,
  useCreateTeacherPrivateLesson,
  useDeleteTeacherPrivateLesson,
  useListTeacherPrivateLessons,
  useListTeacherPrivateStudents,
  useUpdateTeacherPrivateLesson,
  type PrivateLesson,
  type PrivateLessonInput,
  type PrivateLessonStudent,
} from "@workspace/api-client-react";
import { ArrowUpRight, CalendarDays, Clock3, Edit3, Link2, MessageCircle, Plus, Trash2, UserRound } from "lucide-react";
import ClassMessages from "../class-messages/ClassMessages";
import "./PrivateLessonManager.css";

type LessonDraft = {
  studentId: string;
  title: string;
  details: string;
  meetingUrl: string;
  localStart: string;
  durationMinutes: string;
};

const localTimeZone = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; }
  catch { return "UTC"; }
};

const toLocalInput = (instant: string) => {
  const date = new Date(instant);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
};

const formatSession = (startsAt: string, timeZone: string) => new Intl.DateTimeFormat(undefined, {
  weekday: "short", month: "short", day: "numeric", year: "numeric",
  hour: "numeric", minute: "2-digit", timeZone,
}).format(new Date(startsAt));

const blankDraft = (studentId = ""): LessonDraft => ({
  studentId, title: "", details: "", meetingUrl: "", localStart: "", durationMinutes: "45",
});

function makeDraft(lesson: PrivateLesson): LessonDraft {
  return {
    studentId: lesson.studentId,
    title: lesson.title,
    details: lesson.details ?? "",
    meetingUrl: lesson.meetingUrl,
    localStart: toLocalInput(lesson.startsAt),
    durationMinutes: String(lesson.durationMinutes),
  };
}

function isSupportedMeetingUrl(value: string) {
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.toLowerCase();
    return parsed.protocol === "https:" &&
      (host === "meet.google.com" || host === "zoom.us" || host.endsWith(".zoom.us"));
  } catch { return false; }
}

function SessionRow({ lesson, onEdit, onDelete, busy }: {
  lesson: PrivateLesson;
  onEdit: (lesson: PrivateLesson) => void;
  onDelete: (lesson: PrivateLesson) => void;
  busy: boolean;
}) {
  const isUpcoming = Date.parse(lesson.startsAt) >= Date.now();
  return (
    <article className="plm-session-row" data-testid={`teacher-private-lesson-${lesson.id}`}>
      <div className="plm-session-time">
        <span>{isUpcoming ? "UPCOMING" : "PAST SESSION"}</span>
        <strong>{formatSession(lesson.startsAt, lesson.timeZone)}</strong>
        <small><Clock3 size={13} aria-hidden="true" /> {lesson.durationMinutes} minutes · {lesson.timeZone}</small>
      </div>
      <div className="plm-session-detail">
        <span className="plm-student-tag"><UserRound size={13} aria-hidden="true" /> {lesson.studentName}</span>
        <h3>{lesson.title}</h3>
        {lesson.details && <p>{lesson.details}</p>}
        <a href={lesson.meetingUrl} target="_blank" rel="noreferrer"><Link2 size={13} aria-hidden="true" /> Open meeting link <ArrowUpRight size={13} aria-hidden="true" /></a>
      </div>
      <div className="plm-row-actions">
        <button type="button" onClick={() => onEdit(lesson)} disabled={busy} aria-label={`Edit ${lesson.title}`} data-testid={`button-edit-private-lesson-${lesson.id}`}><Edit3 size={15} />Edit</button>
        <button type="button" className="is-delete" onClick={() => onDelete(lesson)} disabled={busy} aria-label={`Delete ${lesson.title}`} data-testid={`button-delete-private-lesson-${lesson.id}`}><Trash2 size={15} />Delete</button>
      </div>
    </article>
  );
}

export default function PrivateLessonManager() {
  const queryClient = useQueryClient();
  const studentsQuery = useListTeacherPrivateStudents({
    query: { queryKey: getListTeacherPrivateStudentsQueryKey(), refetchOnWindowFocus: true },
  });
  const lessonsQuery = useListTeacherPrivateLessons({
    query: { queryKey: getListTeacherPrivateLessonsQueryKey(), refetchOnWindowFocus: true },
  });
  const create = useCreateTeacherPrivateLesson();
  const update = useUpdateTeacherPrivateLesson();
  const remove = useDeleteTeacherPrivateLesson();
  const students = studentsQuery.data ?? [];
  const lessons = useMemo(
    () => [...(lessonsQuery.data ?? [])].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)),
    [lessonsQuery.data],
  );
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<PrivateLesson | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<LessonDraft>(blankDraft());
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const timeZone = useMemo(localTimeZone, []);
  const busy = create.isPending || update.isPending || remove.isPending;
  const filteredLessons = lessons.filter(lesson =>
    `${lesson.title} ${lesson.studentName} ${lesson.details}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const invalidateRelated = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getListTeacherPrivateLessonsQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getListTeacherPrivateStudentsQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getGetPrivateLessonHomeQueryKey() }),
    ]);
  };

  const openCreate = (studentId = "") => {
    setEditing(null);
    setDraft(blankDraft(studentId));
    setFormError("");
    setActionError("");
    setFormOpen(true);
  };

  const openEdit = (lesson: PrivateLesson) => {
    setEditing(lesson);
    setDraft(makeDraft(lesson));
    setFormError("");
    setActionError("");
    setFormOpen(true);
  };

  async function saveLesson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = draft.title.trim();
    if (!draft.studentId) { setFormError("Choose an assigned student."); return; }
    if (!title) { setFormError("Add a title for this session."); return; }
    if (!draft.localStart || Number.isNaN(new Date(draft.localStart).getTime())) { setFormError("Choose a valid local date and time."); return; }
    const minutes = Number(draft.durationMinutes);
    if (!Number.isInteger(minutes) || minutes < 15 || minutes > 240) { setFormError("Duration must be between 15 and 240 minutes."); return; }
    const meetingUrl = draft.meetingUrl.trim();
    if (!isSupportedMeetingUrl(meetingUrl)) { setFormError("Use an HTTPS Google Meet or Zoom meeting link."); return; }
    const data: PrivateLessonInput = {
      studentId: draft.studentId,
      title,
      details: draft.details.trim(),
      meetingUrl,
      startsAt: new Date(draft.localStart).toISOString(),
      timeZone,
      durationMinutes: minutes,
    };
    setFormError("");
    setActionError("");
    try {
      if (editing) await update.mutateAsync({ id: editing.id, data });
      else await create.mutateAsync({ data });
      await invalidateRelated();
      setFormOpen(false);
      setNotice(editing ? "Private session updated." : "Private session scheduled.");
      window.setTimeout(() => setNotice(""), 3500);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The session could not be saved. Please try again.");
    }
  }

  async function deleteLesson(lesson: PrivateLesson) {
    if (!window.confirm(`Delete “${lesson.title}” for ${lesson.studentName}?`)) return;
    setActionError("");
    try {
      await remove.mutateAsync({ id: lesson.id });
      await invalidateRelated();
      setNotice("Private session deleted.");
      window.setTimeout(() => setNotice(""), 3500);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "The session could not be deleted.");
    }
  }

  return (
    <main className="plm-page">
      <div className="plm-shell">
        <header className="plm-topbar">
          <a className="plm-brand" href="/teacher" aria-label="Al-Raajih Institute teacher home">
            <span className="plm-brand-mark" aria-hidden="true">ر</span>
            <span><strong>AL-RAAJIH INSTITUTE</strong></span>
          </a>
        </header>

        {(studentsQuery.isLoading || lessonsQuery.isLoading) ? (
          <section className="plm-loading" role="status" aria-label="Loading private teaching space">
            <div className="plm-skeleton plm-skeleton-title" /><div className="plm-skeleton plm-skeleton-line" />
            <div className="plm-skeleton plm-skeleton-row" /><div className="plm-skeleton plm-skeleton-row" />
          </section>
        ) : (studentsQuery.error || lessonsQuery.error) ? (
          <section className="plm-state" role="alert">
            <span className="plm-kicker">TEACHER SPACE</span><h1>Private teaching could not load.</h1>
            <p>{(studentsQuery.error ?? lessonsQuery.error)?.message || "Please try again in a moment."}</p>
            <div className="plm-retry-actions">
              {studentsQuery.error && <button type="button" onClick={() => void studentsQuery.refetch()}>Retry student list</button>}
              {lessonsQuery.error && <button type="button" onClick={() => void lessonsQuery.refetch()}>Retry schedule</button>}
            </div>
          </section>
        ) : (
          <>
            <section className="plm-welcome">
              <h1>Private lessons</h1>
              <button className="plm-primary" type="button" onClick={() => openCreate()} disabled={!students.length} data-testid="button-schedule-private-lesson">
                <Plus size={16} aria-hidden="true" /> Schedule a session
              </button>
            </section>

            {notice && <div className="plm-notice" role="status" data-testid="status-private-lesson-notice">{notice}</div>}
            {actionError && <div className="plm-alert" role="alert">{actionError}</div>}

            <div className="plm-overview">
              <section className="plm-roster-panel" aria-labelledby="plm-students-title">
                <div className="plm-section-heading">
                  <div><h2 id="plm-students-title">Private students</h2></div>
                  <span className="plm-counter">{String(students.length).padStart(2, "0")}</span>
                </div>
                {students.length ? (
                  <div className="plm-student-list">
                    {students.map((student: PrivateLessonStudent) => {
                      const count = lessons.filter(lesson => lesson.studentId === student.id && Date.parse(lesson.startsAt) >= Date.now()).length;
                      return <article className="plm-student-card" key={student.id} data-testid={`private-student-${student.id}`}>
                        <span className="plm-student-avatar" aria-hidden="true">{student.fullName.trim().slice(0, 1).toUpperCase()}</span>
                        <div className="plm-student-copy"><strong>{student.fullName}</strong><span>{count} upcoming {count === 1 ? "session" : "sessions"}</span></div>
                        <button type="button" className="plm-student-action" onClick={() => openCreate(student.id)} aria-label={`Schedule a session for ${student.fullName}`} data-testid={`button-schedule-for-${student.id}`}><Plus size={15} /> Schedule</button>
                      </article>;
                    })}
                  </div>
                ) : (
                  <div className="plm-empty plm-student-empty">
                    <UserRound size={21} aria-hidden="true" /><strong>No private students assigned</strong>
                    <p>Ask an administrator to assign your students.</p>
                  </div>
                )}
              </section>

              <aside className="plm-aside">
                <section className="plm-summary-card">
                  <div className="plm-summary-number">{students.length}<span>students</span></div>
                  <div className="plm-summary-divider" />
                  <div className="plm-summary-line"><CalendarDays size={15} aria-hidden="true" /><span>{lessons.filter(item => Date.parse(item.startsAt) >= Date.now()).length} upcoming sessions</span></div>
                  <p>Meeting times are entered in your local time zone: <strong>{timeZone}</strong>.</p>
                </section>
              </aside>
            </div>

            <section className="plm-schedule" aria-labelledby="plm-schedule-title">
              <div className="plm-section-heading plm-schedule-heading">
                <div><h2 id="plm-schedule-title">Schedule</h2></div>
                <label className="plm-search"><span className="plm-search-icon" aria-hidden="true">⌕</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Find a session or student" aria-label="Search private lessons" data-testid="input-search-private-lessons" /></label>
              </div>
              {filteredLessons.length ? (
                <div className="plm-session-list">
                  {filteredLessons.map(lesson => <SessionRow key={lesson.id} lesson={lesson} onEdit={openEdit} onDelete={item => void deleteLesson(item)} busy={busy} />)}
                </div>
              ) : (
                <div className="plm-empty">
                  <span className="plm-empty-icon"><CalendarDays size={20} aria-hidden="true" /></span>
                  <strong>{search ? "No sessions match that search." : "No private sessions scheduled"}</strong>
                  <p>{search ? "Try another student name or session title." : students.length ? "Students will see session details and the join link in their private learning space." : "Assign a private student before scheduling."}</p>
                  {!search && students.length > 0 && <button type="button" onClick={() => openCreate()} className="plm-text-action"><Plus size={14} /> Schedule the first session</button>}
                </div>
              )}
            </section>

            <section className="plm-messaging" aria-label="Private messages with students">
              <div className="plm-message-intro">
                <span className="plm-message-mark"><MessageCircle size={18} aria-hidden="true" /></span>
                <div><h2>Private messages</h2></div>
              </div>
              {students.length ? <ClassMessages mode="teacher" privateOnly /> : (
                <div className="plm-message-empty">Available when a private student is assigned.</div>
              )}
            </section>
          </>
        )}
      </div>

      {formOpen && (
        <div className="plm-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !busy) setFormOpen(false); }}>
          <section className="plm-dialog" role="dialog" aria-modal="true" aria-labelledby="plm-dialog-title">
            <header className="plm-dialog-head">
              <div><span className="plm-kicker">{editing ? "REFINE YOUR SCHEDULE" : "ADD TO YOUR SCHEDULE"}</span><h2 id="plm-dialog-title">{editing ? "Edit private session" : "Schedule a private session"}</h2><p>Details are shared only with the assigned student.</p></div>
              <button type="button" className="plm-close" onClick={() => setFormOpen(false)} disabled={busy} aria-label="Close session form" data-testid="button-close-private-lesson-form">×</button>
            </header>
            <form onSubmit={event => void saveLesson(event)} noValidate>
              <div className="plm-dialog-body">
                <label className="plm-field">Assigned student
                  <select value={draft.studentId} onChange={event => setDraft(current => ({ ...current, studentId: event.target.value }))} required data-testid="select-private-lesson-student">
                    <option value="">Choose a student</option>
                    {students.map(student => <option key={student.id} value={student.id}>{student.fullName}</option>)}
                  </select>
                </label>
                <label className="plm-field">Session title
                  <input value={draft.title} onChange={event => setDraft(current => ({ ...current, title: event.target.value }))} maxLength={200} required placeholder="For example, pronunciation practice" data-testid="input-private-lesson-title" />
                </label>
                <label className="plm-field">Date and start time <span className="plm-field-note">Your local time · {timeZone}</span>
                  <input type="datetime-local" value={draft.localStart} onChange={event => setDraft(current => ({ ...current, localStart: event.target.value }))} required data-testid="input-private-lesson-start" />
                </label>
                <div className="plm-form-row">
                  <label className="plm-field">Duration in minutes
                    <input type="number" min={15} max={240} step={5} value={draft.durationMinutes} onChange={event => setDraft(current => ({ ...current, durationMinutes: event.target.value }))} required data-testid="input-private-lesson-duration" />
                  </label>
                  <label className="plm-field">Time zone
                    <input value={timeZone} readOnly aria-readonly="true" data-testid="input-private-lesson-timezone" />
                  </label>
                </div>
                <label className="plm-field">Google Meet or Zoom link
                  <input type="url" inputMode="url" value={draft.meetingUrl} onChange={event => setDraft(current => ({ ...current, meetingUrl: event.target.value }))} placeholder="https://" required data-testid="input-private-lesson-meeting-url" />
                  <small>Use a secure HTTPS link from Google Meet or Zoom.</small>
                </label>
                <label className="plm-field">Session notes <span className="plm-field-note">Optional</span>
                  <textarea rows={3} maxLength={2000} value={draft.details} onChange={event => setDraft(current => ({ ...current, details: event.target.value }))} placeholder="Share what the student should prepare or focus on." data-testid="input-private-lesson-details" />
                </label>
                {formError && <p className="plm-form-error" role="alert">{formError}</p>}
              </div>
              <footer className="plm-dialog-foot">
                <button type="button" className="plm-cancel" onClick={() => setFormOpen(false)} disabled={busy} data-testid="button-cancel-private-lesson">Cancel</button>
                <button type="submit" className="plm-primary" disabled={busy || !students.length} data-testid="button-save-private-lesson">
                  {busy ? "Saving…" : editing ? "Save changes" : "Schedule session"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
