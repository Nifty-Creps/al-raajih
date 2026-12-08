import { useMemo, useState } from "react";
import {
  ArrowLeft, BookOpen, Check, CheckCircle2, ChevronLeft, ChevronRight,
  Circle, Clock3, FileText, LogOut, Menu, Play, Search, Settings2, X,
} from "lucide-react";
import "./_group.css";
import "./Current.css";
import "./Aligned.css";

const courseArt = "/__mockup/images/course-lesson-still.png";
const instituteLogo = "/__mockup/images/al-raajih-logo.png";
const lessons = [
  { id: 1, title: "Lesson 1", unit: "Introduction to Tajweed", type: "video", duration: "12 min" },
  { id: 2, title: "The Arabic Alphabet", unit: "Introduction to Tajweed", type: "reading", duration: "8 min" },
  { id: 3, title: "Review and practice", unit: "Introduction to Tajweed", type: "quiz", duration: "5 min" },
];

export function Aligned() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [tab, setTab] = useState<"lesson" | "transcript" | "notes">("lesson");
  const [completed, setCompleted] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [noteEditing, setNoteEditing] = useState(false);
  const [search, setSearch] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const active = lessons[activeIndex];
  const progress = Math.round((completed.length / lessons.length) * 100);
  const visibleLessons = useMemo(
    () => lessons.filter((lesson) => `${lesson.unit} ${lesson.title}`.toLowerCase().includes(search.trim().toLowerCase())),
    [search],
  );
  const previous = lessons[activeIndex - 1];
  const next = lessons[activeIndex + 1];

  const openLesson = (index: number) => {
    setActiveIndex(index);
    setTab("lesson");
    setMobileNav(false);
    setNoteEditing(false);
  };
  const markComplete = () => setCompleted((current) =>
    current.includes(active.id) ? current.filter((id) => id !== active.id) : [...current, active.id],
  );

  return (
    <main className="learning-space aligned-lesson">
      <header className="ls-header">
        <button className="ls-brand" aria-label="Return to course overview"><img src={instituteLogo} alt="Al-Raajih Institute" /></button>
        <div className="ls-context"><span>STUDENT SPACE</span><i /> TUHFATUL ATFAAL</div>
        <div className="ls-header-actions">
          <button className="ls-back"><ArrowLeft size={14} /> Course overview</button>
          <button className="ls-icon" aria-label="Course settings" aria-expanded={settingsOpen} onClick={() => setSettingsOpen((value) => !value)}><Settings2 size={17} /></button>
          {settingsOpen && <div className="ls-settings"><small>YOUR STUDY SPACE</small><p>Your progress and notes are private to this account and device.</p><button onClick={() => setTab("notes")}>Open private notes <ChevronRight size={14} /></button><button><LogOut size={14} /> Sign out</button></div>}
        </div>
      </header>
      <div className="ls-workspace">
        <aside className={`ls-rail ${mobileNav ? "open" : ""}`}>
          <div className="ls-rail-top"><button><ArrowLeft size={14} /> Course overview</button><button className="ls-icon ls-close" aria-label="Close course contents" onClick={() => setMobileNav(false)}><X size={17} /></button></div>
          <div className="ls-rail-progress"><div><small>YOUR PROGRESS</small><b>{progress}%</b></div><span><i style={{ width: `${progress}%` }} /></span><small>{completed.length} of {lessons.length} lessons complete</small></div>
          <div className="ls-rail-label">COURSE CONTENTS <label><Search size={14} /><input aria-label="Search course contents" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search" /></label></div>
          <nav aria-label="Published course lessons"><section><div><small>01</small><strong>Introduction to Tajweed</strong></div>{visibleLessons.map((lesson) => { const index = lessons.findIndex((item) => item.id === lesson.id); return <button key={lesson.id} className={lesson.id === active.id ? "current" : ""} aria-current={lesson.id === active.id ? "page" : undefined} onClick={() => openLesson(index)}><span>{completed.includes(lesson.id) ? <CheckCircle2 size={15} /> : lesson.type === "video" ? <Play size={13} /> : lesson.type === "quiz" ? <CheckCircle2 size={14} /> : <FileText size={14} />}</span><span><strong>{lesson.title}</strong><small>{lesson.duration}</small></span></button>; })}</section></nav>
          <div className="ls-rail-teacher"><span>I</span><div><small>YOUR TEACHER</small><strong>Ustadh Ibrahim</strong></div></div>
        </aside>
        {mobileNav && <button className="ls-scrim" aria-label="Close course contents" onClick={() => setMobileNav(false)} />}
        <section className="ls-main">
          <div className="ls-mobile-bar"><button className="ls-icon" aria-label="Open lesson list" onClick={() => setMobileNav(true)}><Menu size={19} /></button><span>Tuhfatul Atfaal</span><small>{activeIndex + 1} / {lessons.length}</small></div>
          <div className="ls-lesson-content">
            <div className="ls-breadcrumb"><button>Tuhfatul Atfaal</button><ChevronRight size={13} /><span>{active.unit}</span></div>
            <div className="ls-heading"><div><small>{active.type.toUpperCase()} LESSON <i /> <Clock3 size={12} /> {active.duration || "SELF-PACED"}</small><h1>{active.title}</h1><p>Ustadh Ibrahim <span>· {active.unit}</span></p></div><button className={`ls-complete ${completed.includes(active.id) ? "complete" : ""}`} aria-pressed={completed.includes(active.id)} onClick={markComplete}>{completed.includes(active.id) ? <Check size={15} /> : <Circle size={15} />}<span>{completed.includes(active.id) ? "Completed" : "Mark complete"}</span></button></div>
            <div className="ls-material-stage"><div className="ls-video-placeholder"><img src={courseArt} alt="" /><span>AL-RAAJIH · GUIDED LESSON</span><strong>Lesson video coming soon</strong></div></div>
            <div className="ls-player-caption"><span><BookOpen size={13} /> TUHFATUL ATFAAL</span><span>WITH USTADH IBRAHIM</span></div>
            <div className="ls-tabs" role="tablist" aria-label="Lesson materials">{(["lesson", "transcript", "notes"] as const).map((name) => <button key={name} role="tab" id={`ls-tab-${name}`} aria-controls={`ls-panel-${name}`} aria-selected={tab === name} onClick={() => setTab(name)}>{name === "lesson" ? <BookOpen size={14} /> : name === "transcript" ? <FileText size={14} /> : <Circle size={13} />}{name === "lesson" ? "Overview" : name === "transcript" ? "Transcript" : "Private notes"}</button>)}</div>
            <section className="ls-panel" role="tabpanel" id={`ls-panel-${tab}`} aria-labelledby={`ls-tab-${tab}`}>
              {tab === "lesson" && <><small>LESSON OVERVIEW</small><p>Study this video lesson as part of {active.unit}. Take your time, and return to the course contents whenever you need to.</p><blockquote>Pause, reflect, and continue when you are ready.</blockquote></>}
              {tab === "transcript" && <><small>LESSON TRANSCRIPT</small><p className="ls-transcript">A transcript has not been added for this lesson yet.</p></>}
              {tab === "notes" && <><small>YOUR PRIVATE NOTES <button onClick={() => setNoteEditing((value) => !value)}>{noteEditing ? "Done" : "Edit notes"}</button></small>{noteEditing ? <textarea aria-label="Your private lesson notes" autoFocus value={note} onChange={(event) => setNote(event.target.value)} placeholder="Write a thought, question, or reminder…" /> : <p>{note || "Nothing written here yet. Add a thought, question, or reminder for next time."}</p>}<span className="ls-private">Private to this account on this device</span></>}
            </section>
            <div className="ls-pagination">{previous ? <button onClick={() => openLesson(activeIndex - 1)}><ChevronLeft size={16} /><span><small>PREVIOUS</small>{previous.title}</span></button> : <span><small>COURSE START</small>This is the first lesson</span>}<i />{next ? <button onClick={() => openLesson(activeIndex + 1)}><span><small>NEXT LESSON</small>{next.title}</span><ChevronRight size={16} /></button> : <span><small>END OF PUBLISHED LESSONS</small>You have reached the latest lesson</span>}</div>
            <footer className="ls-footer">AL-RAAJIH INSTITUTE <i /> A STUDY IN THE FOUNDATIONS OF TAJWEED</footer>
          </div>
        </section>
      </div>
    </main>
  );
}
