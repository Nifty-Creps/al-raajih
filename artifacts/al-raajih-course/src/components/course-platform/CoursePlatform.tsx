import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, ChevronLeft,
  ChevronRight, Circle, Clock3, FileText, LogOut, Menu, Play, Search,
  Settings2, X,
} from "lucide-react";
import { INSTITUTE_LOGO_URL } from "@/lib/brand";
import { useCourseLessons } from "@/hooks/use-course-lessons";
import { useAppAuth } from "@/hooks/auth-context";
import "./CoursePlatform.css";
import "./StudentWorkspace.css";

type Lesson = {
  id: string;
  unit: string;
  title: string;
  duration: string;
  url: string;
  completed: boolean;
  notes: string;
};
type SavedStudy = { completed: string[]; notes: Record<string, string> };
const storageKey = (userId: string) => `al-raajih:tuhfatul-atfaal:study:v1:${userId}`;
const lessonStill = `${import.meta.env.BASE_URL}images/course-lesson-still.png`;

function readStudy(userId: string): SavedStudy {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey(userId)) || "{}") as Partial<SavedStudy>;
    return {
      completed: Array.isArray(parsed.completed) ? parsed.completed.filter((id): id is string => typeof id === "string") : [],
      notes: parsed.notes && typeof parsed.notes === "object" && !Array.isArray(parsed.notes)
        ? Object.fromEntries(Object.entries(parsed.notes).filter((entry): entry is [string, string] => typeof entry[1] === "string"))
        : {},
    };
  } catch {
    return { completed: [], notes: {} };
  }
}

function videoEmbed(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    let id: string | null = null;
    if (host === "youtu.be") id = parsed.pathname.split("/")[1] ?? null;
    if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)) {
      id = parsed.pathname === "/watch" ? parsed.searchParams.get("v")
        : /^\/(embed|shorts|live)\//.test(parsed.pathname) ? parsed.pathname.split("/")[2] ?? null : null;
    }
    return id && /^[a-zA-Z0-9_-]{11}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`
      : null;
  } catch {
    return null;
  }
}

function CoursePlatformContent({ userId }: { userId: string }) {
  const { signOut } = useAppAuth();
  const { data, isLoading, error, refetch } = useCourseLessons();
  const [completed, setCompleted] = useState<string[]>(() => readStudy(userId).completed);
  const [notes, setNotes] = useState<Record<string, string>>(() => readStudy(userId).notes);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<"lesson" | "transcript" | "notes">("lesson");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notesEditing, setNotesEditing] = useState(false);

  const lessons = useMemo<Lesson[]>(() => {
    const saved = readStudy(userId);
    return (data ?? []).map(item => ({
      id: String(item.id), unit: item.unit, title: item.title, duration: item.duration || "—",
      url: item.url || "", completed: completed.includes(String(item.id)) || saved.completed.includes(String(item.id)),
      notes: notes[String(item.id)] ?? saved.notes[String(item.id)] ?? "",
    }));
  }, [data, userId, completed, notes]);
  const units = useMemo(() => {
    const grouped = new Map<string, Lesson[]>();
    lessons.forEach(lesson => grouped.set(lesson.unit, [...(grouped.get(lesson.unit) ?? []), lesson]));
    return [...grouped.entries()].map(([title, items]) => ({ title, lessons: items }));
  }, [lessons]);
  const activeLesson = lessons.find(item => item.id === selectedId);
  const currentIndex = activeLesson ? lessons.findIndex(item => item.id === activeLesson.id) : -1;
  const embeddedVideoUrl = activeLesson ? videoEmbed(activeLesson.url) : null;
  const doneCount = lessons.filter(item => item.completed).length;
  const progress = lessons.length ? Math.round(doneCount / lessons.length * 100) : 0;
  const filteredLessons = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return term ? lessons.filter(item => `${item.title} ${item.unit}`.toLocaleLowerCase().includes(term)) : lessons;
  }, [lessons, search]);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey(userId), JSON.stringify({ completed, notes }));
    } catch {
      // The study space remains usable if local storage is unavailable.
    }
  }, [completed, notes, userId]);

  const selectLesson = (id: string) => {
    setSelectedId(id);
    setTab("lesson");
    setNotesEditing(false);
    setMobileNav(false);
    setSettingsOpen(false);
  };
  const toggleComplete = (id: string) => setCompleted(current =>
    current.includes(id) ? current.filter(item => item !== id) : [...current, id],
  );
  const saveNote = (id: string, value: string) => setNotes(current => ({ ...current, [id]: value }));
  const signOutNow = () => void signOut();

  if (isLoading) return (
    <main className="student-state-shell" aria-label="Loading course">
      <div className="student-state-card" role="status" data-testid="status-course-loading">
        <img src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" />
        <span className="state-overline">YOUR STUDY SPACE</span><h1>Opening your course</h1>
        <p>Gathering your published lessons and saved progress.</p>
        <div className="state-skeleton"><i /><i /><i /></div>
      </div>
    </main>
  );
  if (error) return (
    <main className="student-state-shell">
      <div className="student-state-card" role="alert" data-testid="status-course-error">
        <img src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" />
        <span className="state-overline">A MOMENT, PLEASE</span><h1>Your lessons did not load.</h1>
        <p>{error instanceof Error ? error.message : "We could not reach your course just now."}</p>
        <button className="student-primary-button" data-testid="button-retry-lessons" onClick={() => void refetch()}>Try again <ArrowRight size={16} /></button>
      </div>
    </main>
  );

  const lessonIndex = lessons.findIndex(item => item.id === selectedId);
  const previousLesson = lessons[lessonIndex - 1];
  const nextLesson = lessons[lessonIndex + 1];

  return (
    <main className={`student-app ${activeLesson ? "student-app--lesson" : "student-app--overview"}`}>
      <header className="student-header">
        <button className="brand-lockup" aria-label="Al-Raajih Institute learner home" onClick={() => setSelectedId(null)} data-testid="button-course-home">
          <img src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" />
        </button>
        <div className="header-context"><span>STUDENT SPACE</span><i /> TUHFATUL ATFAAL</div>
        <div className="header-actions">
          {activeLesson && <button className="header-back" data-testid="button-back-overview" onClick={() => setSelectedId(null)}><ArrowLeft size={15} /> Course overview</button>}
          <button className="icon-button" aria-label="Course settings" aria-expanded={settingsOpen} data-testid="button-settings" onClick={() => setSettingsOpen(value => !value)}><Settings2 size={18} /></button>
          {settingsOpen && <div className="settings-popover" data-testid="panel-settings">
            <span>YOUR STUDY SPACE</span><p>Your progress and private notes are saved in this browser on this device.</p>
            {activeLesson && <button data-testid="button-open-notes" onClick={() => { setTab("notes"); setSettingsOpen(false); }}>Open my notes <ChevronRight size={14} /></button>}
            <button className="settings-signout" data-testid="button-sign-out" onClick={signOutNow}><LogOut size={14} /> Sign out</button>
          </div>}
        </div>
      </header>

      {!activeLesson ? (
        <div className="overview-page">
          <section className="overview-intro">
            <div className="overview-copy">
              <span className="section-eyebrow"><span /> YOUR GUIDED COURSE</span>
              <h1>Tuhfatul<br /><em>Atfaal</em></h1>
              <p className="overview-subtitle">A considered study of tajweed, guided by Ustadh Ibrahim.</p>
              <div className="instructor-line"><span className="instructor-seal">I</span><span><small>YOUR TEACHER</small><strong>Ustadh Ibrahim</strong></span></div>
            </div>
            <div className="overview-art" role="img" aria-label="An open Arabic manuscript on a teacher's reading desk">
              <img src={lessonStill} alt="" />
              <div className="art-overlay" />
              <span className="art-caption">AL-RAAJIH INSTITUTE <i /> A STUDY IN TAJWEED</span>
              <span className="art-arabic" lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</span>
            </div>
          </section>

          <section className="progress-overview" aria-label="Course progress">
            <div className="progress-overview-label"><span>YOUR PROGRESS</span><strong data-testid="text-course-progress">{progress}<small>%</small></strong></div>
            <div className="overview-progress-track" role="progressbar" aria-label="Course completion" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${progress}%` }} /></div>
            <div className="progress-overview-foot"><span data-testid="text-completed-lessons">{doneCount} of {lessons.length} lessons complete</span><span>{lessons.length ? `${lessons.length - doneCount} to go` : "Your course begins here"}</span></div>
          </section>

          <section className="continue-panel">
            <div className="continue-mark"><BookOpen size={19} strokeWidth={1.5} /></div>
            <div className="continue-copy">
              <span>{lessons.length ? (doneCount ? "PICK UP WHERE YOU LEFT OFF" : "READY WHEN YOU ARE") : "YOUR COURSE SPACE"}</span>
              <h2>{lessons.length ? (doneCount === lessons.length ? "Return to your lessons" : doneCount ? "Continue your study" : "Begin your study") : "Your learning path is taking shape."}</h2>
              <p>{lessons.length ? (lessons.find(item => !item.completed)?.title ?? "Revisit any lesson at your own pace.") : "Published lessons from Ustadh Ibrahim will appear here as they become available."}</p>
            </div>
            {lessons.length > 0 && <button className="student-primary-button" data-testid="button-continue-learning" onClick={() => selectLesson((lessons.find(item => !item.completed) ?? lessons[0]).id)}>{doneCount === 0 ? "Start learning" : "Continue learning"} <ArrowRight size={16} /></button>}
          </section>

          <section className="lesson-catalog" aria-labelledby="catalog-heading">
            <div className="catalog-heading">
              <div><span className="section-eyebrow">THE COURSE</span><h2 id="catalog-heading">Published lessons <span>{lessons.length.toString().padStart(2, "0")}</span></h2></div>
              {lessons.length > 0 && <label className="catalog-search"><Search size={16} /><input aria-label="Search published lessons" data-testid="input-search-lessons" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search lessons" /><button type="button" aria-label="Clear lesson search" data-testid="button-clear-search" onClick={() => setSearch("")}><X size={14} /></button></label>}
            </div>
            {lessons.length === 0 ? (
              <div className="catalog-empty" data-testid="status-no-published-lessons">
                <span className="empty-book"><BookOpen size={22} /></span>
                <div><strong>No lessons published yet</strong><p>When Ustadh Ibrahim shares the first lesson, it will be ready here. Your course progress will begin then.</p></div>
                <span className="empty-note">LESSONS WILL APPEAR HERE</span>
              </div>
            ) : filteredLessons.length ? (
              <div className="overview-lesson-list">
                {filteredLessons.map(item => (
                  <button key={item.id} className="overview-lesson-row" data-testid={`button-open-lesson-${item.id}`} onClick={() => selectLesson(item.id)}>
                    <span className="catalog-index">{String(lessons.indexOf(item) + 1).padStart(2, "0")}</span>
                    <span className={`catalog-status ${item.completed ? "is-done" : ""}`}>{item.completed ? <Check size={15} /> : <Play size={13} />}</span>
                    <span className="catalog-lesson-copy"><small>{item.unit}</small><strong>{item.title}</strong></span>
                    <span className="catalog-duration"><Clock3 size={14} />{item.duration}</span>
                    <span className="catalog-open"><ArrowRight size={16} /></span>
                  </button>
                ))}
              </div>
            ) : <div className="catalog-empty catalog-no-match" data-testid="status-search-empty"><Search size={18} /><p>No published lessons match “{search}”.</p><button onClick={() => setSearch("")} data-testid="button-reset-search">Clear search</button></div>}
          </section>
          <footer className="overview-footer"><span>AL-RAAJIH INSTITUTE</span><i /><span>A STUDY IN THE FOUNDATIONS OF TAJWEED</span></footer>
        </div>
      ) : (
        <div className="lesson-workspace">
          <aside className={`lesson-rail ${mobileNav ? "lesson-rail--open" : ""}`}>
            <div className="rail-topline"><button className="rail-home" onClick={() => setSelectedId(null)} data-testid="button-rail-overview"><ArrowLeft size={15} /> Course overview</button><button className="icon-button rail-close" aria-label="Close course lessons" data-testid="button-close-lesson-menu" onClick={() => setMobileNav(false)}><X size={18} /></button></div>
            <div className="rail-progress"><div><span>YOUR PROGRESS</span><strong>{progress}%</strong></div><div className="rail-progress-track"><span style={{ width: `${progress}%` }} /></div><small>{doneCount} of {lessons.length} lessons complete</small></div>
            <div className="rail-catalog-heading"><span>COURSE CONTENTS</span><button className="icon-button" aria-label={searchOpen ? "Close lesson search" : "Search lessons"} data-testid="button-toggle-search" onClick={() => { setSearchOpen(value => !value); setSearch(""); }}><Search size={16} /></button></div>
            {searchOpen && <label className="rail-search"><Search size={14} /><input autoFocus aria-label="Search lessons" data-testid="input-rail-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Find a lesson…" /><button aria-label="Clear search" data-testid="button-clear-rail-search" onClick={() => setSearch("")}><X size={13} /></button></label>}
            <nav className="rail-lesson-list" aria-label="Published course lessons">
              {units.map((unit, unitIndex) => {
                const unitItems = unit.lessons.filter(item => filteredLessons.some(match => match.id === item.id));
                if (!unitItems.length) return null;
                return <section className="rail-unit" key={unit.title}><div className="rail-unit-title"><span>{String(unitIndex + 1).padStart(2, "0")}</span><strong>{unit.title}</strong><small>{unitItems.filter(item => item.completed).length}/{unitItems.length}</small></div>
                  {unitItems.map(item => <button key={item.id} className={`rail-lesson ${item.id === activeLesson.id ? "rail-lesson--active" : ""}`} data-testid={`button-rail-lesson-${item.id}`} aria-current={item.id === activeLesson.id ? "page" : undefined} onClick={() => selectLesson(item.id)}><span className="rail-lesson-icon">{item.completed ? <CheckCircle2 size={16} /> : <Play size={13} />}</span><span><strong>{item.title}</strong><small>{item.duration}</small></span></button>)}
                </section>;
              })}
              {filteredLessons.length === 0 && <p className="rail-no-results">No lessons match “{search}”.</p>}
            </nav>
            <div className="rail-teacher"><span className="instructor-seal">I</span><span><small>YOUR TEACHER</small><strong>Ustadh Ibrahim</strong></span></div>
          </aside>
          {mobileNav && <button className="rail-scrim" aria-label="Close lesson menu" data-testid="button-dismiss-lesson-menu" onClick={() => setMobileNav(false)} />}
          <section className="lesson-main">
            <div className="lesson-mobile-bar"><button className="icon-button" aria-label="Open lesson list" data-testid="button-open-lesson-menu" onClick={() => setMobileNav(true)}><Menu size={19} /></button><span>Tuhfatul Atfaal</span><span className="mobile-lesson-count">{currentIndex + 1} / {lessons.length}</span></div>
            <div className="lesson-scroll">
              <div className="lesson-content">
                <div className="lesson-breadcrumb"><button onClick={() => setSelectedId(null)} data-testid="button-lesson-breadcrumb">Tuhfatul Atfaal</button><ChevronRight size={14} /><span>{activeLesson.unit}</span></div>
                <div className="lesson-player">
                  {embeddedVideoUrl ? <iframe key={activeLesson.id} className="lesson-video" src={embeddedVideoUrl} title={`${activeLesson.title} — lesson video`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen data-testid="frame-lesson-video" /> : <div className="lesson-artwork"><img src={lessonStill} alt="Open Arabic manuscript on a teacher's reading desk" /><div className="lesson-artwork-wash" /><span className="lesson-film-label"><span /> AL-RAAJIH · GUIDED LESSON</span><span className="lesson-artwork-title" lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</span><div className="lesson-video-pending" role="status" data-testid="status-video-unavailable"><Play size={17} /><strong>{activeLesson.url ? "Video unavailable" : "Lesson video coming soon"}</strong></div></div>}
                  <div className="player-caption"><span><BookOpen size={14} /> TUHFATUL ATFAAL</span><span>WITH USTADH IBRAHIM</span></div>
                </div>
                <div className="lesson-heading">
                  <div><div className="lesson-meta"><span><Play size={12} /> VIDEO LESSON</span><i /><span><Clock3 size={13} /> {activeLesson.duration}</span></div><h1>{activeLesson.title}</h1><p className="teacher-byline"><span className="byline-rule" /> Ustadh Ibrahim <span className="lesson-unit-label">· {activeLesson.unit}</span></p></div>
                  <button className={`complete-button ${activeLesson.completed ? "complete-button--done" : ""}`} aria-pressed={activeLesson.completed} data-testid="button-toggle-completion" onClick={() => toggleComplete(activeLesson.id)}>{activeLesson.completed ? <Check size={16} /> : <Circle size={16} />}<span>{activeLesson.completed ? "Completed" : "Mark complete"}</span></button>
                </div>
                <div className="lesson-tabs" role="tablist" aria-label="Lesson materials">
                  {([{ id: "lesson", label: "Overview" }, { id: "transcript", label: "Transcript" }, { id: "notes", label: "Private notes" }] as const).map(item => <button key={item.id} id={`tab-button-${item.id}`} role="tab" tabIndex={tab === item.id ? 0 : -1} aria-controls={`panel-${item.id}`} aria-selected={tab === item.id} className={`lesson-tab ${tab === item.id ? "lesson-tab--active" : ""}`} data-testid={`tab-${item.id}`} onClick={() => setTab(item.id)} onKeyDown={event => {
                    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
                    event.preventDefault();
                    const tabIds = ["lesson", "transcript", "notes"] as const;
                    const offset = event.key === "ArrowRight" ? 1 : -1;
                    const nextTab = tabIds[(tabIds.indexOf(item.id) + offset + tabIds.length) % tabIds.length];
                    setTab(nextTab);
                    document.getElementById(`tab-button-${nextTab}`)?.focus();
                  }}>{item.id === "transcript" ? <FileText size={15} /> : item.id === "notes" ? <Circle size={13} /> : <BookOpen size={15} />}{item.label}{item.id === "notes" && activeLesson.notes && <span className="tab-note-dot" />}</button>)}
                </div>
                <div className="resource-panel" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-button-${tab}`} data-testid={`panel-${tab}`}>
                  {tab === "lesson" && <><div className="resource-label">LESSON OVERVIEW</div><p className="lesson-description">Study this published lesson in the sequence of {activeLesson.unit}. Follow along with the lesson, and return to the transcript or your private notes whenever you need them.</p><div className="teacher-note"><span className="note-rule" /><p>Take your time with each lesson. Pause, listen again, and continue when you are ready.</p><span>USTADH IBRAHIM</span></div></>}
                  {tab === "transcript" && <><div className="resource-label">LESSON TRANSCRIPT <span>Read along</span></div><p className="transcript-copy">A transcript has not been added for this lesson yet.</p></>}
                  {tab === "notes" && <><div className="resource-label">YOUR PRIVATE NOTES <button data-testid="button-edit-notes" onClick={() => setNotesEditing(value => !value)}>{notesEditing ? "Done" : "Edit notes"}</button></div>{notesEditing ? <textarea className="notes-input" autoFocus aria-label="Your private lesson notes" data-testid="input-private-notes" value={activeLesson.notes} onChange={event => saveNote(activeLesson.id, event.target.value)} placeholder="Write a thought, question, or reminder…" /> : <p className="notes-copy">{activeLesson.notes || "Nothing written here yet. Add a thought, a question, or a reminder for next time."}</p>}<span className="notes-saved"><Check size={12} /> Private to this account on this device</span></>}
                </div>
                <div className="lesson-pagination">
                  {previousLesson ? <button data-testid="button-previous-lesson" onClick={() => selectLesson(previousLesson.id)}><ChevronLeft size={17} /><span><small>PREVIOUS</small>{previousLesson.title}</span></button> : <span className="pagination-start"><span><small>COURSE START</small>This is the first lesson</span></span>}
                  <span className="pagination-divider" />
                  {nextLesson ? <button className="pagination-next" data-testid="button-next-lesson" onClick={() => selectLesson(nextLesson.id)}><span><small>NEXT LESSON</small>{nextLesson.title}</span><ChevronRight size={17} /></button> : <span className="pagination-end"><span><small>END OF PUBLISHED LESSONS</small>You have reached the latest lesson</span></span>}
                </div>
                <footer className="lesson-footer"><span>AL-RAAJIH INSTITUTE</span><i /><span>A STUDY IN THE FOUNDATIONS OF TAJWEED</span></footer>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default function CoursePlatform({ userId }: { userId: string }) {
  return <div className="student-workspace"><CoursePlatformContent userId={userId} /></div>;
}