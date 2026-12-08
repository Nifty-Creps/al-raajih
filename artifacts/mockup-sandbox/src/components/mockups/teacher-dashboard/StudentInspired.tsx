import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowDownUp, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, ChevronRight,
  CircleHelp, Clock3, Eye, FileText, FileVideo2, Home, Link2, LogOut, Menu, Plus,
  Search, ShieldCheck, Trash2, UserPlus, X, Edit3,
} from "lucide-react";
import "./_group.css";
import "./StudentInspired.css";

type LessonStatus = "Published" | "Draft";
type LessonType = "video" | "reading" | "resource" | "practice" | "quiz";
type QuizQuestion = {
  id: number;
  type: "multiple_choice" | "short_answer";
  prompt: string;
  options: string[];
  correctOptionIndex: number;
  acceptedAnswers: string;
  explanation: string;
};
type Lesson = {
  id: number;
  title: string;
  unit: string;
  type: LessonType;
  duration: string;
  status: LessonStatus;
  edited: string;
  editedAt: number;
  url: string;
  body: string;
  linkLabel: string;
  questions: QuizQuestion[];
};

const initialLessons: Lesson[] = [
  { id: 1, title: "A welcome to the poem", unit: "Begin here", type: "video", duration: "06:42", status: "Published", edited: "Today", editedAt: 3, url: "", body: "", linkLabel: "", questions: [] },
  { id: 2, title: "The four clear openings", unit: "Nūn sākinah & tanwīn", type: "video", duration: "18:36", status: "Published", edited: "1 day ago", editedAt: 2, url: "", body: "", linkLabel: "", questions: [] },
  { id: 3, title: "Idghām — joining the sound", unit: "Nūn sākinah & tanwīn", type: "reading", duration: "08 min", status: "Draft", edited: "2 days ago", editedAt: 1, url: "", body: "", linkLabel: "", questions: [] },
];
const makeQuestion = (): QuizQuestion => ({
  id: Date.now(),
  type: "multiple_choice",
  prompt: "",
  options: ["", ""],
  correctOptionIndex: 0,
  acceptedAnswers: "",
  explanation: "",
});
const courseArt = "/__mockup/images/course-lesson-still.png";
const typeLabels: Record<LessonType, string> = {
  video: "Video lesson",
  reading: "Reading",
  resource: "Resource link",
  practice: "Guided practice",
  quiz: "Quiz",
};
const iconForType = (type: LessonType) => {
  if (type === "video") return <FileVideo2 size={16} />;
  if (type === "quiz") return <CircleHelp size={16} />;
  if (type === "resource") return <Link2 size={16} />;
  return <FileText size={16} />;
};

export function StudentInspired() {
  const [page, setPage] = useState<"overview" | "library">("overview");
  const [lessons, setLessons] = useState(initialLessons);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"All lessons" | LessonStatus>("All lessons");
  const [oldestFirst, setOldestFirst] = useState(false);
  const [editor, setEditor] = useState<Lesson | "new" | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftUnit, setDraftUnit] = useState("Nūn sākinah & tanwīn");
  const [draftType, setDraftType] = useState<LessonType>("video");
  const [draftDuration, setDraftDuration] = useState("");
  const [draftUrl, setDraftUrl] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [draftLinkLabel, setDraftLinkLabel] = useState("");
  const [draftQuestions, setDraftQuestions] = useState<QuizQuestion[]>([]);
  const [formError, setFormError] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Lesson | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");

  const publishedCount = lessons.filter((lesson) => lesson.status === "Published").length;
  const draftCount = lessons.filter((lesson) => lesson.status === "Draft").length;
  const visibleLessons = useMemo(() => lessons
    .filter((lesson) => filter === "All lessons" || lesson.status === filter)
    .filter((lesson) => `${lesson.title} ${lesson.unit} ${lesson.type}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => oldestFirst ? a.editedAt - b.editedAt : b.editedAt - a.editedAt), [lessons, filter, query, oldestFirst]);

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2800);
  };
  const openNewLesson = () => {
    setDraftTitle("");
    setDraftUnit("Nūn sākinah & tanwīn");
    setDraftType("video");
    setDraftDuration("");
    setDraftUrl("");
    setDraftBody("");
    setDraftLinkLabel("");
    setDraftQuestions([]);
    setFormError("");
    setEditor("new");
  };
  const openEdit = (lesson: Lesson) => {
    setDraftTitle(lesson.title);
    setDraftUnit(lesson.unit);
    setDraftType(lesson.type);
    setDraftDuration(lesson.duration);
    setDraftUrl(lesson.url);
    setDraftBody(lesson.body);
    setDraftLinkLabel(lesson.linkLabel);
    setDraftQuestions(lesson.questions.map((question) => ({ ...question, options: [...question.options] })));
    setFormError("");
    setEditor(lesson);
  };
  const saveLesson = (status: LessonStatus) => {
    const title = draftTitle.trim();
    if (!title) {
      setFormError("Add a lesson title to continue.");
      return;
    }
    if (draftType === "resource" && draftUrl && !/^https:\/\//i.test(draftUrl.trim())) {
      setFormError("Resource links must use HTTPS.");
      return;
    }
    if (draftType === "quiz" && (!draftQuestions.length || draftQuestions.some((question) =>
      !question.prompt.trim()
      || (question.type === "multiple_choice" && (question.options.filter((option) => option.trim()).length < 2 || question.correctOptionIndex >= question.options.length))
      || (question.type === "short_answer" && !question.acceptedAnswers.trim()),
    ))) {
      setFormError("Complete each question, its answer options, and its answer key before saving.");
      return;
    }
    const content = {
      url: draftUrl.trim(),
      body: draftBody.trim(),
      linkLabel: draftLinkLabel.trim(),
      questions: draftQuestions.map((question) => ({
        ...question,
        prompt: question.prompt.trim(),
        options: question.options.map((option) => option.trim()).filter(Boolean),
        acceptedAnswers: question.acceptedAnswers.split("\n").map((answer) => answer.trim()).filter(Boolean).join("\n"),
        explanation: question.explanation.trim(),
      })),
    };
    setFormError("");
    if (editor === "new") {
      setLessons((current) => [...current, {
        id: Math.max(0, ...current.map((lesson) => lesson.id)) + 1,
        title,
        unit: draftUnit,
        type: draftType,
        duration: draftDuration.trim() || "Self-paced",
        status,
        edited: "Just now",
        editedAt: Date.now(),
        ...content,
      }]);
      flash(status === "Published" ? "Lesson published to your students." : "Draft saved.");
    } else if (editor) {
      setLessons((current) => current.map((lesson) => lesson.id === editor.id
        ? { ...lesson, title, unit: draftUnit, type: draftType, duration: draftDuration.trim() || "Self-paced", status, edited: "Just now", editedAt: Date.now(), ...content }
        : lesson));
      flash(status === "Published" ? "Lesson published to your students." : "Draft saved.");
    }
    setPage("library");
    setEditor(null);
  };
  const addQuestion = () => setDraftQuestions((current) => [
    ...current,
    { ...makeQuestion(), id: Math.max(0, ...current.map((question) => question.id)) + 1 },
  ]);
  const updateQuestion = (questionId: number, patch: Partial<QuizQuestion>) => setDraftQuestions((current) =>
    current.map((question) => question.id === questionId ? { ...question, ...patch } : question),
  );
  const toggleStatus = (lesson: Lesson) => {
    const status = lesson.status === "Published" ? "Draft" : "Published";
    setLessons((current) => current.map((item) => item.id === lesson.id ? { ...item, status, edited: "Just now", editedAt: Date.now() } : item));
    flash(status === "Published" ? "Lesson published to your students." : "Lesson returned to drafts.");
  };
  const removeLesson = () => {
    if (!deleteTarget) return;
    setLessons((current) => current.filter((lesson) => lesson.id !== deleteTarget.id));
    flash("Lesson removed from this preview.");
    setDeleteTarget(null);
  };
  const submitInvite = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInviteOpen(false);
    setInviteEmail("");
    flash("Invitation flow preview only — no invitation was sent.");
  };

  const lessonRows = (rows: Lesson[]) => rows.length ? (
    <div className="si-lesson-list" role="list" aria-label="Course lessons">
      {rows.map((lesson) => (
        <article className="si-lesson-row" role="listitem" key={lesson.id}>
          <span className="si-lesson-icon" aria-hidden="true">{iconForType(lesson.type)}</span>
          <div className="si-lesson-copy">
            <small>{lesson.unit}</small>
            <strong>{lesson.title}</strong>
            <span className="si-lesson-meta">{typeLabels[lesson.type]} <i /> <Clock3 size={12} /> {lesson.duration}</span>
          </div>
          <button
            type="button"
            className={`si-status ${lesson.status === "Published" ? "is-published" : ""}`}
            onClick={() => toggleStatus(lesson)}
            aria-label={`${lesson.status === "Published" ? "Move to drafts" : "Publish"}: ${lesson.title}`}
          ><i />{lesson.status}</button>
          <time>{lesson.edited}</time>
          <div className="si-row-actions">
            <button type="button" onClick={() => openEdit(lesson)} aria-label={`Edit ${lesson.title}`}><Edit3 size={15} /></button>
            <button type="button" onClick={() => setDeleteTarget(lesson)} aria-label={`Delete ${lesson.title}`}><Trash2 size={15} /></button>
          </div>
        </article>
      ))}
    </div>
  ) : (
    <div className="si-empty">
      <BookOpen size={20} />
      <strong>{query ? "No lessons found" : "Your lesson library is ready."}</strong>
      <span>{query ? "Try another search or filter." : "Add a first lesson to begin shaping this course."}</span>
      {query && <button type="button" onClick={() => { setQuery(""); setFilter("All lessons"); }}>Show all lessons</button>}
    </div>
  );

  return (
    <main className="si-app">
      <div className="si-shell">
        <aside className={`si-sidebar ${mobileMenu ? "is-open" : ""}`} aria-label="Teacher workspace">
          <div className="si-brand">
            <span className="si-brand-mark">AR</span>
            <span className="si-brand-type"><strong>AL-RAAJIH</strong><small>TEACHER STUDIO</small></span>
            <button className="si-icon-button si-mobile-close" type="button" onClick={() => setMobileMenu(false)} aria-label="Close navigation"><X size={18} /></button>
          </div>
          <div className="si-side-label">YOUR COURSE</div>
          <section className="si-sidebar-course">
            <div className="si-course-cover"><img src={courseArt} alt="" /><span lang="ar" dir="rtl">ط</span></div>
            <div className="si-sidebar-course-copy"><strong>Tuhfatul Atfaal</strong><span>Foundations of tajweed</span></div>
            <div className="si-sidebar-counts"><span><i /> {publishedCount} published</span><span>{draftCount} draft</span></div>
          </section>
          <div className="si-side-label si-workspace-label">WORKSPACE</div>
          <nav className="si-nav" aria-label="Teacher workspace navigation">
            <button type="button" className={page === "overview" ? "active" : ""} aria-current={page === "overview" ? "page" : undefined} onClick={() => { setPage("overview"); setMobileMenu(false); }}>
              <Home size={17} /><span>Course overview</span>
            </button>
            <button type="button" className={page === "library" ? "active" : ""} aria-current={page === "library" ? "page" : undefined} onClick={() => { setPage("library"); setMobileMenu(false); }}>
              <BookOpen size={17} /><span>Lesson library</span><i>{String(lessons.length).padStart(2, "0")}</i>
            </button>
          </nav>
          <div className="si-side-label si-links-label">COURSE LINKS</div>
          <nav className="si-nav si-link-nav" aria-label="Course links">
            <button type="button" onClick={() => { setPreviewOpen(true); setMobileMenu(false); }}><Eye size={17} /><span>Student preview</span><ArrowUpRight size={14} /></button>
            <button type="button" onClick={() => { flash("Sign out is not connected in this preview."); setMobileMenu(false); }}><LogOut size={17} /><span>Sign out</span></button>
          </nav>
          <div className="si-sidebar-bottom">
            <div className="si-teacher-avatar" aria-hidden="true">I</div>
            <div><small>COURSE INSTRUCTOR</small><strong>Ustadh Ibrahim</strong></div>
            <span className="si-online-dot" aria-hidden="true" />
          </div>
        </aside>
        {mobileMenu && <button className="si-scrim" type="button" aria-label="Close navigation" onClick={() => setMobileMenu(false)} />}

        <section className="si-main">
          <header className="si-topbar">
            <div className="si-breadcrumb">
              <button className="si-icon-button si-mobile-menu" type="button" onClick={() => setMobileMenu(true)} aria-label="Open navigation"><Menu size={19} /></button>
              <span>My courses</span><ChevronRight size={14} /><strong>Tuhfatul Atfaal</strong>
            </div>
            <div className="si-topbar-right">
              <span className="si-ready"><i /> Studio ready</span>
              <button type="button" className="si-signout" onClick={() => flash("Sign out is not connected in this preview.")}><LogOut size={14} /><span>Sign out</span></button>
            </div>
          </header>

          <div className="si-content">
            <section className="si-welcome">
              <div>
                <div className="si-eyebrow"><span /> COURSE MANAGEMENT <i /> INSTRUCTOR VIEW</div>
                <h1>{page === "overview" ? <>As-salāmu ʿalaykum, <em>Ustadh.</em></> : <>Your course <em>lessons.</em></>}</h1>
                <p>{page === "overview" ? "Shape the next clear step in your students’ study." : "Author, refine, and publish the materials in your course."}</p>
              </div>
              <div className="si-welcome-actions">
                <button type="button" className="si-secondary-button" onClick={() => setInviteOpen(true)}><UserPlus size={15} /> Invite a teacher</button>
                <button type="button" className="si-primary-button" onClick={openNewLesson}><Plus size={17} /> Add a lesson</button>
              </div>
            </section>

            <div className="si-preview-alert" role="note">
              <span className="si-preview-mark">i</span>
              <p><strong>Preview only — sample data.</strong> The lesson names and statuses below are illustrative, not live course content.</p>
            </div>

            {page === "overview" ? (
              <div className="si-dashboard-grid">
                <div className="si-primary-column">
                  <section className="si-feature-card" aria-label="Featured course">
                    <div className="si-feature-media">
                      <img src={courseArt} alt="Open Arabic manuscript on a teacher’s reading desk" />
                      <div className="si-media-wash" />
                      <span className="si-media-tag"><i /> YOUR FEATURED COURSE</span>
                      <span className="si-arabic-title" lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</span>
                      <span className="si-media-caption">A GUIDED STUDY IN TAJWEED</span>
                    </div>
                    <div className="si-feature-copy">
                      <span className="si-feature-kicker"><BookOpen size={13} /> COURSE OVERVIEW</span>
                      <h2>Tuhfatul Atfaal</h2>
                      <p>Give students a thoughtful path through tajweed, one lesson at a time.</p>
                      <button type="button" className="si-text-link" onClick={() => setPreviewOpen(true)}>Preview the student space <ArrowUpRight size={15} /></button>
                    </div>
                  </section>

                  <section className="si-lessons-panel" aria-labelledby="si-recent-title">
                    <div className="si-section-heading">
                      <div><span className="si-eyebrow">RECENTLY TOUCHED</span><h2 id="si-recent-title">Lessons in progress <span>{String(lessons.length).padStart(2, "0")}</span></h2></div>
                      <button type="button" className="si-view-all" onClick={() => setPage("library")}>Open lesson library <ArrowRight size={15} /></button>
                    </div>
                    {lessonRows(lessons.slice(0, 3))}
                  </section>
                </div>

                <aside className="si-aside" aria-label="Course summary">
                  <section className="si-status-card">
                    <div className="si-card-heading"><div><span className="si-eyebrow">COURSE STATUS</span><h2>A clear path.</h2></div><span className="si-course-pill">TAJWEED</span></div>
                    <div className="si-status-summary">
                      <div className="si-count-ring" aria-label={`${publishedCount} published lessons`} style={{ background: `conic-gradient(var(--si-olive) 0deg ${lessons.length ? (publishedCount / lessons.length) * 360 : 0}deg, #e7e8de ${lessons.length ? (publishedCount / lessons.length) * 360 : 0}deg 360deg)` }}><span>{String(publishedCount).padStart(2, "0")}</span></div>
                      <div><strong>Live for students</strong><span>published lessons</span><small>Only published lessons appear in the learning space.</small></div>
                    </div>
                    <div className="si-publish-track"><span style={{ width: `${lessons.length ? (publishedCount / lessons.length) * 100 : 0}%` }} /></div>
                    <div className="si-status-foot"><span><ShieldCheck size={14} /> {draftCount} kept in drafts</span><strong>{lessons.length} total</strong></div>
                  </section>

                  <section className="si-course-card">
                    <div className="si-course-card-top">
                      <div><span className="si-eyebrow">YOUR COURSE</span><h2>Tuhfatul<br />Atfaal</h2></div>
                      <span className="si-monogram" lang="ar" dir="rtl">ط</span>
                    </div>
                    <p>A focused study in the foundations of tajweed.</p>
                    <div className="si-course-stats">
                      <span><BookOpen size={14} /> {lessons.length} authored lessons</span>
                      <span><FileText size={14} /> 4 course units</span>
                    </div>
                    <div className="si-course-unit"><span>01</span><strong>Begin here</strong><small>Course welcome</small></div>
                    <div className="si-course-unit"><span>02</span><strong>Nūn sākinah &amp; tanwīn</strong><small>Core study</small></div>
                    <div className="si-course-unit"><span>03</span><strong>Mīm sākinah</strong><small>Course unit</small></div>
                    <div className="si-course-unit"><span>04</span><strong>Madd &amp; completion</strong><small>Course unit</small></div>
                  </section>

                  <section className="si-help-card">
                    <span className="si-help-icon"><CircleHelp size={17} /></span>
                    <div><span className="si-eyebrow">BUILD A CLEAR LESSON</span><strong>Choose a teaching format</strong><p>Video, reading, resource, guided practice or quiz.</p></div>
                    <button type="button" aria-label="Add a lesson" onClick={openNewLesson}><Plus size={17} /></button>
                  </section>
                </aside>
              </div>
            ) : (
              <section className="si-library" aria-labelledby="si-library-title">
                <div className="si-library-head">
                  <div><span className="si-eyebrow">COURSE CONTENT</span><h2 id="si-library-title">Lesson library <span>{String(lessons.length).padStart(2, "0")}</span></h2><p>Everything in the course, with drafts kept separate from the student space.</p></div>
                  <label className="si-search"><Search size={16} /><input aria-label="Search lessons" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a lesson" />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={14} /></button>}</label>
                </div>
                <div className="si-library-toolbar">
                  <div className="si-filters" role="group" aria-label="Filter lessons">
                    {(["All lessons", "Published", "Draft"] as const).map((item) => (
                      <button key={item} type="button" className={filter === item ? "selected" : ""} aria-pressed={filter === item} onClick={() => setFilter(item)}>
                        {item}<span>{item === "All lessons" ? lessons.length : lessons.filter((lesson) => lesson.status === item).length}</span>
                      </button>
                    ))}
                  </div>
                  <button type="button" className="si-sort" onClick={() => setOldestFirst((value) => !value)}><ArrowDownUp size={14} /> {oldestFirst ? "Oldest edited" : "Recently edited"} <ChevronDown size={14} /></button>
                </div>
                {lessonRows(visibleLessons)}
                <div className="si-student-note"><ShieldCheck size={17} /><span><strong>Only published lessons are visible to students.</strong> Drafts remain here while you refine them.</span></div>
              </section>
            )}

            <footer className="si-footer"><span>AL-RAAJIH INSTITUTE</span><i /><span>TEACHING WITH CARE, LEARNING WITH PURPOSE</span></footer>
          </div>
        </section>
      </div>

      {editor && <div className="si-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditor(null); }}>
        <form className="si-dialog" role="dialog" aria-modal="true" aria-labelledby="si-editor-title" onSubmit={(event) => { event.preventDefault(); saveLesson("Draft"); }}>
          <header><div><span className="si-eyebrow">{editor === "new" ? "ADD TO YOUR COURSE" : "REFINE YOUR COURSE"}</span><h2 id="si-editor-title">{editor === "new" ? "A new lesson." : "Edit lesson"}</h2><p>Build a purposeful step in the learning journey.</p></div><button type="button" className="si-icon-button" aria-label="Close editor" onClick={() => setEditor(null)}><X size={18} /></button></header>
          <div className="si-dialog-body">
            <label className="si-field">Lesson title<input autoFocus required maxLength={200} value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} placeholder="e.g. The four clear openings" /></label>
            <div className="si-form-row">
              <label className="si-field">Course unit<select value={draftUnit} onChange={(event) => setDraftUnit(event.target.value)}>{["Begin here", "Nūn sākinah & tanwīn", "Mīm sākinah", "Madd & completion"].map((unit) => <option key={unit}>{unit}</option>)}</select></label>
              <label className="si-field">Length <small>OPTIONAL</small><input maxLength={20} value={draftDuration} onChange={(event) => setDraftDuration(event.target.value)} placeholder="12 minutes" /></label>
            </div>
            <label className="si-field">Material type<select value={draftType} onChange={(event) => setDraftType(event.target.value as LessonType)}>{Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>

            {draftType === "video" && <>
              <label className="si-field">YouTube video link <small>PUBLIC OR UNLISTED</small><input type="url" value={draftUrl} onChange={(event) => setDraftUrl(event.target.value)} placeholder="https://youtube.com/watch?v=…" /></label>
              <p className="si-dialog-note">Students can watch the video directly in their course workspace.</p>
            </>}
            {draftType === "reading" && <label className="si-field">Reading text<textarea rows={7} maxLength={30000} value={draftBody} onChange={(event) => setDraftBody(event.target.value)} placeholder="Write the lesson text for students…" /></label>}
            {draftType === "resource" && <>
              <label className="si-field">Secure resource URL <small>HTTPS REQUIRED</small><input type="url" value={draftUrl} onChange={(event) => setDraftUrl(event.target.value)} placeholder="https://…" /></label>
              <label className="si-field">Link label<input maxLength={120} value={draftLinkLabel} onChange={(event) => setDraftLinkLabel(event.target.value)} placeholder="Open the illustrated rule sheet" /></label>
              <label className="si-field">Student guidance<textarea rows={3} maxLength={30000} value={draftBody} onChange={(event) => setDraftBody(event.target.value)} placeholder="What should students look for in this resource?" /></label>
            </>}
            {draftType === "practice" && <label className="si-field">Guided-practice instructions<textarea rows={7} maxLength={30000} value={draftBody} onChange={(event) => setDraftBody(event.target.value)} placeholder="Describe the practice steps and what students should listen for…" /></label>}
            {draftType === "quiz" && <div className="si-question-editor">
              <div className="si-question-title"><span>QUIZ QUESTIONS<small>Answer keys remain private</small></span><button type="button" onClick={addQuestion}><Plus size={14} /> Add question</button></div>
              {draftQuestions.map((question, questionIndex) => <article className="si-question-card" key={question.id}>
                <div className="si-question-head"><strong>Question {questionIndex + 1}</strong><button type="button" aria-label={`Remove question ${questionIndex + 1}`} onClick={() => setDraftQuestions((current) => current.filter((item) => item.id !== question.id))}><Trash2 size={14} /></button></div>
                <label className="si-field">Prompt<textarea rows={2} value={question.prompt} onChange={(event) => updateQuestion(question.id, { prompt: event.target.value })} placeholder="Write the question students will answer" /></label>
                <label className="si-field">Response format<select value={question.type} onChange={(event) => updateQuestion(question.id, { type: event.target.value as QuizQuestion["type"] })}><option value="multiple_choice">Multiple choice</option><option value="short_answer">Short answer</option></select></label>
                {question.type === "multiple_choice" ? <div className="si-options-editor">
                  <span className="si-options-heading">Options <small>Choose the correct answer</small></span>
                  {question.options.map((option, optionIndex) => <div className="si-option-row" key={`${question.id}-option-${optionIndex}`}>
                    <input type="radio" name={`correct-${question.id}`} aria-label={`Mark option ${optionIndex + 1} correct`} checked={question.correctOptionIndex === optionIndex} onChange={() => updateQuestion(question.id, { correctOptionIndex: optionIndex })} />
                    <input aria-label={`Answer option ${optionIndex + 1}`} value={option} onChange={(event) => updateQuestion(question.id, { options: question.options.map((value, index) => index === optionIndex ? event.target.value : value) })} placeholder={`Option ${optionIndex + 1}`} />
                    {question.options.length > 2 && <button type="button" aria-label={`Remove option ${optionIndex + 1}`} onClick={() => updateQuestion(question.id, { options: question.options.filter((_, index) => index !== optionIndex), correctOptionIndex: question.correctOptionIndex >= optionIndex ? Math.max(0, question.correctOptionIndex - 1) : question.correctOptionIndex })}><X size={13} /></button>}
                  </div>)}
                  <button type="button" className="si-text-action" onClick={() => updateQuestion(question.id, { options: [...question.options, ""] })}>+ Add option</button>
                </div> : <label className="si-field">Accepted answers <small>ONE PER LINE</small><textarea rows={3} value={question.acceptedAnswers} onChange={(event) => updateQuestion(question.id, { acceptedAnswers: event.target.value })} placeholder={"e.g.\nIkhfa\nالإخفاء"} /></label>}
                <label className="si-field">Explanation <small>OPTIONAL</small><textarea rows={2} value={question.explanation} onChange={(event) => updateQuestion(question.id, { explanation: event.target.value })} placeholder="A short explanation shown after checking" /></label>
              </article>)}
              {!draftQuestions.length && <div className="si-no-questions">Add at least one question for this quiz.</div>}
            </div>}
            {formError && <p className="si-form-error" role="alert">{formError}</p>}
            <p className="si-dialog-note">Interactive preview only — saving changes sample data in this screen, not the course.</p>
          </div>
          <footer><button type="button" className="si-secondary-button" onClick={() => setEditor(null)}>Cancel</button><button className="si-secondary-button" type="submit">Save draft</button><button className="si-primary-button" type="button" onClick={() => saveLesson("Published")}><Check size={15} /> Publish</button></footer>
        </form>
      </div>}

      {inviteOpen && <div className="si-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setInviteOpen(false); }}>
        <form className="si-dialog si-invite-dialog" role="dialog" aria-modal="true" aria-labelledby="si-invite-title" onSubmit={submitInvite}>
          <header><div><span className="si-eyebrow">GROW THE TEACHING TEAM</span><h2 id="si-invite-title">Invite a teacher.</h2><p>They’ll receive a secure link to join the course.</p></div><button type="button" className="si-icon-button" aria-label="Close invitation" onClick={() => setInviteOpen(false)}><X size={18} /></button></header>
          <div className="si-dialog-body"><label className="si-field">Teacher’s email<input required type="email" autoComplete="email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} placeholder="name@example.com" /></label><p className="si-dialog-note">Preview only — submitting will not send a real invitation.</p></div>
          <footer><button type="button" className="si-secondary-button" onClick={() => setInviteOpen(false)}>Cancel</button><button className="si-primary-button" type="submit"><UserPlus size={15} /> Send invitation</button></footer>
        </form>
      </div>}

      {previewOpen && <div className="si-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setPreviewOpen(false); }}>
        <section className="si-dialog si-student-preview" role="dialog" aria-modal="true" aria-labelledby="si-student-preview-title">
          <header><div><span className="si-eyebrow">STUDENT SPACE · PREVIEW ONLY</span><h2 id="si-student-preview-title">Tuhfatul Atfaal</h2><p>Only published lessons appear in a learner’s course.</p></div><button type="button" className="si-icon-button" aria-label="Close student preview" onClick={() => setPreviewOpen(false)}><X size={18} /></button></header>
          <div className="si-dialog-body">
            <div className="si-student-art"><img src={courseArt} alt="Open Arabic manuscript on a reading desk" /><span lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</span></div>
            <div className="si-student-preview-list"><span className="si-eyebrow">PUBLISHED LESSONS</span>{lessons.filter((lesson) => lesson.status === "Published").map((lesson) => <div key={lesson.id}><BookOpen size={15} /><span><small>{lesson.unit}</small><strong>{lesson.title}</strong></span><ChevronRight size={15} /></div>)}{!publishedCount && <p>No published lessons are available yet.</p>}</div>
          </div>
          <footer><span className="si-dialog-note">Sample lesson content only.</span><button type="button" className="si-primary-button" onClick={() => setPreviewOpen(false)}>Done</button></footer>
        </section>
      </div>}

      {deleteTarget && <div className="si-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteTarget(null); }}>
        <section className="si-dialog si-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="si-delete-title">
          <header><div><span className="si-eyebrow">REMOVE LESSON</span><h2 id="si-delete-title">Remove this lesson?</h2><p>“{deleteTarget.title}” will be removed from this preview.</p></div><button type="button" className="si-icon-button" aria-label="Close confirmation" onClick={() => setDeleteTarget(null)}><X size={18} /></button></header>
          <footer><button type="button" className="si-secondary-button" onClick={() => setDeleteTarget(null)}>Keep lesson</button><button type="button" className="si-danger-button" onClick={removeLesson}><Trash2 size={15} /> Remove lesson</button></footer>
        </section>
      </div>}
      {notice && <div className="si-toast" role="status">{notice}</div>}
    </main>
  );
}