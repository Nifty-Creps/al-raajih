import { useEffect, useMemo, useRef, useState } from "react";
import {
  getListLessonsQueryKey, useListLessons, useCheckLessonQuizAnswer, useListUpcomingLiveSessions,
  getListUpcomingLiveSessionsQueryKey,
  type CourseLesson, type LiveSession, type StudentQuizQuestion, type CourseId,
} from "@workspace/api-client-react";
import { useAppAuth } from "@/hooks/auth-context";
import {
  ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, ChevronLeft, ChevronRight, LibraryBig,
  Circle, Clock3, ExternalLink, FileText, Link2, LogOut, Menu, Play, Search, Settings2, X,
} from "lucide-react";
import { Link } from "wouter";
import { INSTITUTE_LOGO_URL } from "@/lib/brand";
import StudentDashboard, { type StudentDashboardPage } from "./StudentDashboard";
import "./LearningSpace.css";
import "./LearningSpaceAligned.css";

type SavedStudy = { completed: number[]; notes: Record<string, string> };
const keyFor = (courseId: CourseId, id: string) => `al-raajih:${courseId}:study:v2:${id}`;
function readSaved(courseId: CourseId, id: string): SavedStudy {
  try { const parsed = JSON.parse(localStorage.getItem(keyFor(courseId, id)) || "{}"); return { completed: Array.isArray(parsed.completed) ? parsed.completed.filter((value: unknown): value is number => typeof value === "number") : [], notes: parsed.notes && typeof parsed.notes === "object" ? parsed.notes : {} }; }
  catch { return { completed: [], notes: {} }; }
}
function youtubeEmbed(url: string) {
  try { const parsed = new URL(url); if (parsed.protocol !== "https:") return null; let videoId = parsed.hostname === "youtu.be" ? parsed.pathname.slice(1) : ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(parsed.hostname) ? (parsed.pathname === "/watch" ? parsed.searchParams.get("v") : parsed.pathname.split("/")[2]) : null; return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId) ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}` : null; }
  catch { return null; }
}

export default function LearningSpace({ userId: authenticatedUserId, courseId, courseTitle, courseDescription, instructorName }: {
  userId: string;
  courseId: CourseId;
  courseTitle: string;
  courseDescription: string;
  instructorName: string;
}) {
  const { signOut, user } = useAppAuth();
  const userId = user?.id ?? authenticatedUserId;
  const courseArt = `${import.meta.env.BASE_URL}images/course-covers/${courseId}.webp`;
  const courseMark = courseId === "tuhfatul-atfaal" ? "ط" : courseId === "jazariyyah" ? "ج" : "ش";
  const courseParams = { courseId };
  const query = useListLessons(courseParams, {
    query: { queryKey: getListLessonsQueryKey(courseParams) },
  });
  const liveSessionsQuery = useListUpcomingLiveSessions(courseParams, {
    query: { queryKey: getListUpcomingLiveSessionsQueryKey(courseParams), enabled: !!userId, refetchInterval: 60_000, staleTime: 0 },
  });
  const checker = useCheckLessonQuizAnswer();
  const lessons = query.data ?? [];
  const [activeId, setActiveId] = useState<number | null>(null);
  const [dashboardPage, setDashboardPage] = useState<StudentDashboardPage>("study");
  const [tab, setTab] = useState<"lesson" | "transcript" | "notes">("lesson");
  const [completed, setCompleted] = useState<number[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [noteEditing, setNoteEditing] = useState(false);
  const [search, setSearch] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ isCorrect: boolean; explanation: string; expectedAnswer: string | null } | null>(null);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizChecked, setQuizChecked] = useState(0);
  const [quizEnded, setQuizEnded] = useState(false);
  const studyLoaded = useRef("");
  const persistReady = useRef(false);
  const active = lessons.find(lesson => lesson.id === activeId) ?? null;
  const progress = lessons.length ? Math.round(completed.filter(id => lessons.some(lesson => lesson.id === id)).length / lessons.length * 100) : 0;
  const completedCount = completed.filter(id => lessons.some(lesson => lesson.id === id)).length;
  const nextStudyLesson = lessons.find(lesson => !completed.includes(lesson.id)) ?? lessons[0] ?? null;
  const filtered = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    return normalized ? lessons.filter(lesson => `${lesson.unit} ${lesson.title}`.toLowerCase().includes(normalized)) : lessons;
  }, [lessons, search]);
  const units = useMemo(() => {
    const grouped = new Map<string, CourseLesson[]>();
    lessons.forEach(lesson => grouped.set(lesson.unit, [...(grouped.get(lesson.unit) ?? []), lesson]));
    return [...grouped.entries()];
  }, [lessons]);

  useEffect(() => {
    if (!userId || studyLoaded.current === userId) return;
    const saved = readSaved(courseId, userId);
    setCompleted(saved.completed); setNotes(saved.notes); studyLoaded.current = userId; persistReady.current = false;
  }, [courseId, userId]);
  useEffect(() => {
    if (userId && studyLoaded.current === userId) {
      if (!persistReady.current) { persistReady.current = true; return; }
      try { localStorage.setItem(keyFor(courseId, userId), JSON.stringify({ completed, notes })); } catch { /* progress remains usable for this visit */ }
    }
  }, [completed, courseId, notes, userId]);
  const openLesson = (id: number) => {
    setActiveId(id); setTab("lesson"); setNoteEditing(false); setMobileNav(false);
    resetQuiz();
  };
  const openPrivateNotes = () => {
    const lesson = active ?? nextStudyLesson ?? lessons[0];
    if (!lesson) return;
    if (!active) { setActiveId(lesson.id); setMobileNav(false); resetQuiz(); }
    setTab("notes"); setNoteEditing(false); setSettingsOpen(false);
  };
  function resetQuiz() { setQuizIndex(0); setQuizAnswer(null); setQuizFeedback(null); setQuizCorrect(0); setQuizChecked(0); setQuizEnded(false); }
  const activeIndex = active ? lessons.findIndex(lesson => lesson.id === active.id) : -1;
  const next = activeIndex >= 0 ? lessons[activeIndex + 1] : undefined;
  const previous = activeIndex > 0 ? lessons[activeIndex - 1] : undefined;
  const markComplete = (lesson: CourseLesson) => setCompleted(current => current.includes(lesson.id) ? current.filter(id => id !== lesson.id) : [...current, lesson.id]);
  const currentQuestion: StudentQuizQuestion | undefined = active?.content.questions?.[quizIndex];
  const answerQuiz = async () => {
    if (!active || !currentQuestion || quizAnswer === null || checker.isPending) return;
    try {
      const result = await checker.mutateAsync({ id: active.id, data: currentQuestion.type === "multiple_choice"
        ? { questionId: currentQuestion.id, optionIndex: Number(quizAnswer) }
        : { questionId: currentQuestion.id, answer: String(quizAnswer) } });
      setQuizFeedback(result); setQuizChecked(value => value + 1); if (result.isCorrect) setQuizCorrect(value => value + 1);
    } catch { /* generated mutation exposes the error below */ }
  };
  const moveQuizForward = () => {
    if (!active) return;
    if (quizIndex + 1 >= (active.content.questions?.length ?? 0)) setQuizEnded(true);
    else { setQuizIndex(value => value + 1); setQuizAnswer(null); setQuizFeedback(null); }
  };
  const skipQuestion = () => {
    if (!active) return;
    if (quizIndex + 1 >= (active.content.questions?.length ?? 0)) setQuizEnded(true);
    else { setQuizIndex(value => value + 1); setQuizAnswer(null); setQuizFeedback(null); }
  };

  if (query.isLoading) return <main className="ls-state"><div><img src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" /><small>YOUR STUDY SPACE</small><h1>Opening your course</h1><p>Gathering your published lessons and saved progress.</p><i /><i /><i /></div></main>;
  if (query.error) return <main className="ls-state"><div role="alert"><img src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" /><small>A MOMENT, PLEASE</small><h1>Your lessons did not load.</h1><p>{query.error.message}</p><button onClick={() => void query.refetch()}>Try again <ArrowRight size={15} /></button></div></main>;
  if (!active) return <StudentDashboard
    activePage={dashboardPage}
    onPageChange={setDashboardPage}
    lessons={lessons}
    completed={completed}
    completedCount={completedCount}
    progress={progress}
    units={units}
    nextStudyLesson={nextStudyLesson}
    filteredLessons={filtered}
    search={search}
    onSearchChange={setSearch}
    onOpenLesson={openLesson}
    onSignOut={signOut}
    liveSessions={liveSessionsQuery.data ?? []}
    liveSessionsLoading={liveSessionsQuery.isLoading}
    liveSessionsError={liveSessionsQuery.error ? "Live class information could not be loaded." : null}
    onRetryLiveSessions={() => void liveSessionsQuery.refetch()}
    courseId={courseId}
    courseTitle={courseTitle}
    courseDescription={courseDescription}
    instructorName={instructorName}
    courseArt={courseArt}
    courseMark={courseMark}
  />;
  return <main className="learning-space aligned-lesson">
    <header className="ls-header"><button className="ls-brand" aria-label="Return to course overview" onClick={() => setActiveId(null)}><img src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" /></button><div className="ls-context"><span>STUDENT SPACE</span><i /> {courseTitle.toUpperCase()}</div><div className="ls-header-actions"><Link className="ls-library-link" href="/learn" aria-label="Back to my assigned courses" data-testid="link-my-courses-lesson"><LibraryBig size={14} aria-hidden="true" /><span>My courses</span></Link><button className="ls-back" onClick={() => setActiveId(null)}><ArrowLeft size={14} /> Course overview</button><button className="ls-icon" aria-label="Course settings" aria-expanded={settingsOpen} onClick={() => setSettingsOpen(value => !value)}><Settings2 size={17} /></button>{settingsOpen && <div className="ls-settings"><small>YOUR STUDY SPACE</small><p>Your progress and notes are private to this account and device.</p><button onClick={openPrivateNotes}>Open private notes <ChevronRight size={14} /></button><button onClick={() => void signOut()}><LogOut size={14} /> Sign out</button></div>}</div></header>
      <div className="ls-workspace">
      <aside className={`ls-rail ${mobileNav ? "open" : ""}`}><div className="ls-rail-top"><button onClick={() => setActiveId(null)}><ArrowLeft size={14} /> Course overview</button><button className="ls-icon ls-close" aria-label="Close course contents" onClick={() => setMobileNav(false)}><X size={17} /></button></div><div className="ls-rail-progress"><div><small>YOUR PROGRESS</small><b>{progress}%</b></div><span><i style={{ width: `${progress}%` }} /></span><small>{completed.length} of {lessons.length} lessons complete</small></div><div className="ls-rail-label">COURSE CONTENTS <label><Search size={14} /><input aria-label="Search course contents" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search" /></label></div><nav aria-label="Published course lessons">{units.map(([unit, items], unitIndex) => { const matching = items.filter(lesson => filtered.some(match => match.id === lesson.id)); if (!matching.length) return null; return <section key={unit}><div><small>{String(unitIndex + 1).padStart(2, "0")}</small><strong>{unit}</strong></div>{matching.map(lesson => <button key={lesson.id} className={lesson.id === active.id ? "current" : ""} aria-current={lesson.id === active.id ? "page" : undefined} onClick={() => openLesson(lesson.id)}><span>{completed.includes(lesson.id) ? <CheckCircle2 size={15} /> : iconFor(lesson.type)}</span><span><strong>{lesson.title}</strong><small>{lesson.duration || lesson.type}</small></span></button>)}</section>; })}</nav><div className="ls-rail-teacher"><span>{instructorName.trim().charAt(0).toUpperCase()}</span><div><small>YOUR TEACHER</small><strong>{instructorName}</strong></div></div></aside>
      {mobileNav && <button className="ls-scrim" aria-label="Close course contents" onClick={() => setMobileNav(false)} />}
      <section className="ls-main"><div className="ls-mobile-bar"><button className="ls-icon" aria-label="Open lesson list" onClick={() => setMobileNav(true)}><Menu size={19} /></button><span>{courseTitle}</span><small>{activeIndex + 1} / {lessons.length}</small></div>
        <div className="ls-lesson-content"><div className="ls-breadcrumb"><button onClick={() => setActiveId(null)}>{courseTitle}</button><ChevronRight size={13} /><span>{active.unit}</span></div>
          <div className="ls-heading"><div><small>{active.type.toUpperCase()} LESSON <i /> <Clock3 size={12} /> {active.duration || "SELF-PACED"}</small><h1>{active.title}</h1><p>{instructorName} <span>· {active.unit}</span></p></div><button className={`ls-complete ${completed.includes(active.id) ? "complete" : ""}`} aria-pressed={completed.includes(active.id)} onClick={() => markComplete(active)}>{completed.includes(active.id) ? <Check size={15} /> : <Circle size={15} />}<span>{completed.includes(active.id) ? "Completed" : "Mark complete"}</span></button></div>
          <div className="ls-material-stage">
            {active.type === "video" ? youtubeEmbed(active.url) ? <iframe key={active.id} title={`${active.title} lesson video`} src={youtubeEmbed(active.url)!} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /> : <div className="ls-video-placeholder"><img src={courseArt} alt="" /><span>{courseTitle.toUpperCase()} · GUIDED LESSON</span><strong>{active.url ? "Video unavailable" : "Lesson video coming soon"}</strong></div>
            : active.type === "quiz" ? <QuizFlow lesson={active} index={quizIndex} answer={quizAnswer} feedback={quizFeedback} correct={quizCorrect} checked={quizChecked} ended={quizEnded} isPending={checker.isPending} error={checker.error} onAnswer={setQuizAnswer} onCheck={() => void answerQuiz()} onSkip={skipQuestion} onNext={moveQuizForward} onRetry={resetQuiz} />
            : active.type === "reading" ? <article className="ls-reading"><span><BookOpen size={18} /> READING</span><div>{active.content.body || "Your teacher has not added reading text yet."}</div></article>
            : active.type === "resource" ? <article className="ls-resource"><Link2 size={22} /><small>COURSE RESOURCE</small><h2>{active.content.linkLabel || "A resource for your study"}</h2><p>{active.content.body || "Open this material alongside your course notes."}</p>{active.url && /^https:\/\//i.test(active.url) ? <a href={active.url} target="_blank" rel="noreferrer">Open resource <ExternalLink size={14} /></a> : <span className="ls-unavailable">A secure resource link has not been added yet.</span>}</article>
            : <article className="ls-practice"><span><CheckCircle2 size={21} /></span><small>GUIDED PRACTICE</small><h2>Practice with care</h2><div>{active.content.body || "Practice instructions will appear here when your teacher adds them."}</div></article>}
          </div>
          <div className="ls-player-caption"><span><BookOpen size={13} /> {courseTitle.toUpperCase()}</span><span>WITH {instructorName.toUpperCase()}</span></div>
          <div className="ls-tabs" role="tablist" aria-label="Lesson materials">{(["lesson", "transcript", "notes"] as const).map(name => <button key={name} role="tab" id={`ls-tab-${name}`} aria-controls={`ls-panel-${name}`} aria-selected={tab === name} onClick={() => setTab(name)}>{name === "lesson" ? <BookOpen size={14} /> : name === "transcript" ? <FileText size={14} /> : <Circle size={13} />}{name === "lesson" ? "Overview" : name === "transcript" ? "Transcript" : "Private notes"}</button>)}</div>
          <section className="ls-panel" role="tabpanel" id={`ls-panel-${tab}`} aria-labelledby={`ls-tab-${tab}`}>
            {tab === "lesson" && <><small>LESSON OVERVIEW</small><p>{active.content.body || `Study this ${active.type} lesson as part of ${active.unit}. Take your time, and return to the course contents whenever you need to.`}</p><blockquote>Pause, reflect, and continue when you are ready.</blockquote></>}
            {tab === "transcript" && <><small>LESSON TRANSCRIPT</small><p className="ls-transcript">{active.content.body || "A transcript has not been added for this lesson yet."}</p></>}
            {tab === "notes" && <><small>YOUR PRIVATE NOTES <button onClick={() => setNoteEditing(value => !value)}>{noteEditing ? "Done" : "Edit notes"}</button></small>{noteEditing ? <textarea aria-label="Your private lesson notes" autoFocus value={notes[String(active.id)] ?? ""} onChange={event => setNotes(current => ({ ...current, [String(active.id)]: event.target.value }))} placeholder="Write a thought, question, or reminder…" /> : <p>{notes[String(active.id)] || "Nothing written here yet. Add a thought, question, or reminder for next time."}</p>}<span className="ls-private">Private to this account on this device</span></>}
          </section>
          <div className="ls-pagination">{previous ? <button onClick={() => openLesson(previous.id)}><ChevronLeft size={16} /><span><small>PREVIOUS</small>{previous.title}</span></button> : <span><small>COURSE START</small>This is the first lesson</span>}<i />{next ? <button onClick={() => openLesson(next.id)}><span><small>NEXT LESSON</small>{next.title}</span><ChevronRight size={16} /></button> : <span><small>END OF PUBLISHED LESSONS</small>You have reached the latest lesson</span>}</div><footer className="ls-footer">AL-RAAJIH INSTITUTE <i /> A GUIDED STUDY · {courseTitle.toUpperCase()}</footer>
        </div>
      </section>
     </div>
  </main>;
}

function iconFor(type: CourseLesson["type"]) { return type === "video" ? <Play size={13} /> : type === "quiz" ? <CheckCircle2 size={14} /> : type === "resource" ? <Link2 size={14} /> : <FileText size={14} />; }

function QuizFlow({ lesson, index, answer, feedback, correct, checked, ended, isPending, error, onAnswer, onCheck, onSkip, onNext, onRetry }: {
  lesson: CourseLesson; index: number; answer: number | string | null; feedback: { isCorrect: boolean; explanation: string; expectedAnswer: string | null } | null;
  correct: number; checked: number; ended: boolean; isPending: boolean; error: Error | null;
  onAnswer: (answer: number | string | null) => void; onCheck: () => void; onSkip: () => void; onNext: () => void; onRetry: () => void;
}) {
  const questions = lesson.content.questions ?? [];
  const question = questions[index];
  if (!questions.length) return <div className="ls-quiz-empty"><Circle size={23} /><h2>Quiz questions are on their way.</h2><p>Your teacher has not added questions to this quiz yet.</p></div>;
  if (ended) return <div className="ls-quiz-end"><CheckCircle2 size={27} /><small>QUIZ COMPLETE</small><h2>Your result</h2><strong>{correct}<i> / {questions.length}</i></strong><p>{checked ? `${checked} question${checked === 1 ? "" : "s"} checked` : "You can try these questions again."}</p><button onClick={onRetry}>Try again <ArrowRight size={15} /></button></div>;
  return <div className="ls-quiz" aria-live="polite">
    <div className="ls-quiz-top"><span><small>TAJWEED CHECK</small><strong>{lesson.title}</strong></span><span className="ls-question-count">QUESTION {index + 1} <i>/</i> {questions.length}</span></div>
    <div className="ls-quiz-progress" role="progressbar" aria-label="Quiz progress" aria-valuenow={index} aria-valuemin={0} aria-valuemax={questions.length}><span style={{ width: `${(index / questions.length) * 100}%` }} /></div>
    <div className="ls-quiz-question"><small>{question?.type === "multiple_choice" ? "Choose one answer" : "Write your answer"}</small><h2>{question?.prompt}</h2>
      {question?.type === "multiple_choice" ? <div className="ls-choices" role="radiogroup" aria-label="Answer options">{(question.options ?? []).map((option, optionIndex) => <button key={`${question.id}-${optionIndex}`} role="radio" aria-checked={answer === optionIndex} className={answer === optionIndex ? "selected" : ""} disabled={!!feedback} onClick={() => onAnswer(optionIndex)}><i>{String.fromCharCode(65 + optionIndex)}</i>{option}</button>)}</div>
      : <label className="ls-answer-label"><span className="sr-only">Your written answer</span><textarea aria-label="Your written answer" rows={3} disabled={!!feedback} value={typeof answer === "string" ? answer : ""} onChange={event => onAnswer(event.target.value)} placeholder="Write your answer…" /></label>}
      {error && <p className="ls-quiz-error" role="alert">{error.message || "We could not check this answer. Please try again."}</p>}
      {feedback && <div className={`ls-feedback ${feedback.isCorrect ? "correct" : "incorrect"}`} role="status"><strong>{feedback.isCorrect ? "Correct." : "Not quite."}</strong>{feedback.expectedAnswer && <p>Expected answer: {feedback.expectedAnswer}</p>}{feedback.explanation && <p>{feedback.explanation}</p>}</div>}
    </div>
    <div className="ls-quiz-bottom"><span className="ls-quiz-meter"><i style={{ width: `${(index / questions.length) * 100}%` }} />{index + 1}/{questions.length}</span><div>{feedback ? <button className="ls-check-answer" onClick={onNext}>{index + 1 === questions.length ? "See result" : "Next question"} <ArrowRight size={14} /></button> : <><button className="ls-skip" onClick={onSkip}>Skip</button><button className="ls-check-answer" disabled={answer === null || String(answer).trim() === "" || isPending} onClick={onCheck}>{isPending ? "Checking…" : "Check"}</button></>}</div></div>
  </div>;
}