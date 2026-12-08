import { useMemo, useState } from "react";
import {
  ArrowRight, BookOpen, CalendarDays, Check, CheckCircle2, ChevronRight, Clock3, ExternalLink, LibraryBig,
  FileText, FolderOpen, Home, LogOut, Megaphone, MessageCircle, Play, Radio, Search, Video, X,
} from "lucide-react";
import type { CourseId, CourseLesson, LiveSession } from "@workspace/api-client-react";
import { Link } from "wouter";
import CommunityFeed from "./CommunityFeed";
import ResourceLibrary from "../resources/ResourceLibrary";
import ClassMessages from "../class-messages/ClassMessages";
import "./StudentDashboard.css";

type LessonFilter = "all" | "in-progress" | "completed";
type LessonUnit = [string, CourseLesson[]];
export type StudentDashboardPage = "study" | "lessons" | "resources" | "progress" | "announcements" | "messages";

type StudentDashboardProps = {
  activePage: StudentDashboardPage;
  onPageChange: (page: StudentDashboardPage) => void;
  lessons: CourseLesson[];
  completed: number[];
  completedCount: number;
  progress: number;
  units: LessonUnit[];
  nextStudyLesson: CourseLesson | null;
  filteredLessons: CourseLesson[];
  search: string;
  onSearchChange: (value: string) => void;
  onOpenLesson: (id: number) => void;
  onSignOut: () => void | Promise<void>;
  liveSessions: LiveSession[];
  liveSessionsLoading: boolean;
  liveSessionsError: string | null;
  onRetryLiveSessions: () => void;
  courseId: CourseId;
  courseTitle: string;
  courseDescription: string;
  instructorName: string;
  courseArt: string;
  courseMark: string;
};

const filters: { value: LessonFilter; label: string }[] = [
  { value: "all", label: "All lessons" },
  { value: "in-progress", label: "To study" },
  { value: "completed", label: "Completed" },
];

export default function StudentDashboard({
  activePage,
  onPageChange,
  lessons,
  completed,
  completedCount,
  progress,
  units,
  nextStudyLesson,
  filteredLessons,
  search,
  onSearchChange,
  onOpenLesson,
  onSignOut,
  liveSessions,
  liveSessionsLoading,
  liveSessionsError,
  onRetryLiveSessions,
  courseId,
  courseTitle,
  courseDescription,
  instructorName,
  courseArt,
  courseMark,
}: StudentDashboardProps) {
  const [filter, setFilter] = useState<LessonFilter>("all");
  const activePageLabel = activePage === "study" ? "My study" : activePage === "lessons" ? "Course lessons" : activePage === "resources" ? "Resources" : activePage === "progress" ? "Progress" : activePage === "messages" ? "Messages" : "Announcements";
  const navigateToPage = (page: StudentDashboardPage) => {
    onPageChange(page);
    window.scrollTo({ top: 0, behavior: "auto" });
  };
  const visibleLessons = useMemo(
    () => filteredLessons.filter(lesson => {
      const isComplete = completed.includes(lesson.id);
      return filter === "all" || (filter === "completed" ? isComplete : !isComplete);
    }),
    [completed, filter, filteredLessons],
  );

  const clearFilters = () => {
    onSearchChange("");
    setFilter("all");
  };
  const now = Date.now();
  const nextLiveClass = liveSessions.find(session => {
    const start = new Date(session.startsAt).getTime();
    return start + session.durationMinutes * 60_000 > now;
  });
  const liveClassStarted = !!nextLiveClass && new Date(nextLiveClass.startsAt).getTime() <= now;
  const liveClassTime = nextLiveClass
    ? new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
      timeZone: nextLiveClass.timeZone,
    }).format(new Date(nextLiveClass.startsAt))
    : "";

  return (
    <main className="sw-app">
      <div className="sw-shell">
        <aside className="sw-sidebar" aria-label="Student workspace navigation">
          <button className="sw-brand" type="button" onClick={() => navigateToPage("study")} aria-label="Al-Raajih student home" data-testid="link-student-home">
            <img className="sw-brand-logo" src="/images/al-raajih-logo-forest.png" alt="Al-Raajih Institute" />
          </button>

          <div className="sw-side-label">YOUR WORKSPACE</div>
          <nav className="sw-nav">
            <button className={activePage === "study" ? "active" : ""} type="button" aria-current={activePage === "study" ? "page" : undefined} onClick={() => navigateToPage("study")} data-testid="link-my-study"><Home size={17} /><span>My study</span></button>
            <button className={activePage === "lessons" ? "active" : ""} type="button" aria-current={activePage === "lessons" ? "page" : undefined} onClick={() => navigateToPage("lessons")} data-testid="link-course-lessons"><BookOpen size={17} /><span>Course lessons</span><i>{String(lessons.length).padStart(2, "0")}</i></button>
            <button className={activePage === "resources" ? "active" : ""} type="button" aria-current={activePage === "resources" ? "page" : undefined} onClick={() => navigateToPage("resources")} data-testid="link-course-resources"><FolderOpen size={17} /><span>Resources</span></button>
            <button className={activePage === "progress" ? "active" : ""} type="button" aria-current={activePage === "progress" ? "page" : undefined} onClick={() => navigateToPage("progress")} data-testid="link-course-progress"><CheckCircle2 size={17} /><span>Progress</span></button>
            <button className={activePage === "announcements" ? "active" : ""} type="button" aria-current={activePage === "announcements" ? "page" : undefined} onClick={() => navigateToPage("announcements")} data-testid="link-course-announcements"><Megaphone size={17} /><span>Announcements</span></button>
            <button className={activePage === "messages" ? "active" : ""} type="button" aria-current={activePage === "messages" ? "page" : undefined} onClick={() => navigateToPage("messages")} data-testid="link-class-messages"><MessageCircle size={17} /><span>Messages</span></button>
          </nav>

          <div className="sw-side-label sw-course-label">CURRENT COURSE</div>
          <button className="sw-sidebar-course" type="button" onClick={() => navigateToPage("lessons")} data-testid="link-sidebar-course">
            <div className="sw-sidebar-cover"><img src={courseArt} alt="" /><span lang="ar" dir="rtl">{courseMark}</span></div>
            <span className="sw-sidebar-course-copy"><strong>{courseTitle}</strong><span>{courseDescription}</span></span>
            {lessons.length > 0 ? <>
              <span className="sw-mini-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></span>
              <span className="sw-mini-progress-caption"><span>{progress}% complete</span><span>{String(completedCount).padStart(2, "0")} / {String(lessons.length).padStart(2, "0")}</span></span>
            </> : <span className="sw-course-live-label"><Radio size={12} aria-hidden="true" /> LIVE COURSE</span>}
          </button>

          <div className="sw-sidebar-bottom">
            <div className="sw-teacher-avatar" aria-hidden="true">{instructorName.trim().charAt(0).toUpperCase()}</div>
            <div><small>YOUR INSTRUCTOR</small><strong>{instructorName}</strong></div>
            <span className="sw-online-dot" aria-hidden="true" />
          </div>
        </aside>

        <section className="sw-main">
          <header className="sw-topbar">
            <div className="sw-breadcrumb"><span>Student space</span><ChevronRight size={14} /><strong>{activePageLabel}</strong></div>
            <div className="sw-topbar-actions">
              <Link className="sw-course-library-link" href="/learn" data-testid="link-my-courses-student">
                <LibraryBig size={15} aria-hidden="true" /><span>My courses</span>
              </Link>
              <button className="sw-topbar-signout" type="button" aria-label="Sign out" title="Sign out" onClick={() => void onSignOut()} data-testid="button-sign-out">
                <LogOut size={16} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="sw-content">
            {activePage === "study" && <>
              <section className="sw-live-welcome" id="overview">
                <div>
                  <h1>Course <em>overview</em></h1>
                  <p>Upcoming sessions, published lessons and resources for {courseTitle}.</p>
                </div>
              </section>

              <div className="sw-live-first-grid">
                <div className="sw-live-first-primary">
                  <section className="sw-next-session-card" aria-labelledby="sw-live-class-title" data-testid="card-live-class">
                    <div className="sw-next-session-heading">
                      <h2 id="sw-live-class-title">{liveClassStarted ? "Live session" : "Next live session"}</h2>
                      {liveClassStarted && <span className="sw-live-pill is-live"><i /> LIVE NOW</span>}
                    </div>
                    {liveSessionsLoading ? <div className="sw-session-empty" role="status">
                      <span className="sw-session-icon"><Radio size={20} /></span>
                      <span><strong>Checking your live-session details…</strong><small>This usually takes a moment.</small></span>
                    </div>
                      : liveSessionsError ? <div className="sw-session-empty is-error" role="alert">
                        <span className="sw-session-icon"><CalendarDays size={20} /></span>
                        <span><strong>We couldn’t load your class details.</strong><small>Try again. Your live-session information will appear here.</small>
                          <button type="button" onClick={onRetryLiveSessions}>Try again</button></span>
                      </div>
                        : nextLiveClass ? <>
                          <div className="sw-session-copy">
                            <p className="sw-live-time"><CalendarDays size={15} /> {liveClassTime} <span>· {nextLiveClass.durationMinutes} min</span></p>
                            <div className="sw-live-class-title">
                              <span className="sw-live-class-title-icon"><Video size={16} aria-hidden="true" /></span>
                              <strong>{nextLiveClass.title}</strong>
                            </div>
                            {nextLiveClass.details && <p className="sw-live-details">{nextLiveClass.details}</p>}
                            {nextLiveClass.accessDetails && <p className="sw-live-access">{nextLiveClass.accessDetails}</p>}
                          </div>
                          {nextLiveClass.meetingUrl ? <a className="sw-live-join" href={nextLiveClass.meetingUrl} target="_blank" rel="noopener noreferrer" data-testid="link-join-live-class">
                            Join session <ExternalLink size={15} />
                          </a> : <p className="sw-session-link-pending">Your teacher’s joining link will appear here when it’s ready.</p>}
                          <span className="sw-live-open-note">The joining link opens in a new tab.</span>
                        </> : <div className="sw-session-empty">
                          <span className="sw-session-icon"><CalendarDays size={20} /></span>
                          <span><strong>No live session is scheduled yet.</strong><small>Check here for the date, time and joining link once your teacher shares them.</small></span>
                        </div>}
                  </section>

                </div>

                <aside className="sw-live-first-aside" aria-label="Course links">
                  <section className="sw-course-shortcuts" aria-labelledby="sw-course-shortcuts-title">
                    <div><h2 id="sw-course-shortcuts-title">Course links</h2></div>
                    <div className="sw-course-shortcut-list">
                      <button type="button" onClick={() => navigateToPage("lessons")} data-testid="link-browse-lessons">
                        <BookOpen size={17} /><span><strong>Course lessons</strong><small>{lessons.length ? `${lessons.length} published ${lessons.length === 1 ? "lesson" : "lessons"}.` : "No published lessons yet."}</small></span><ChevronRight size={16} />
                      </button>
                      <button type="button" onClick={() => navigateToPage("resources")} data-testid="link-course-resources-home">
                        <FolderOpen size={17} /><span><strong>Resources</strong><small>Study files shared by your teacher.</small></span><ChevronRight size={16} />
                      </button>
                      <button type="button" onClick={() => navigateToPage("announcements")} data-testid="link-course-announcements-home">
                        <Megaphone size={17} /><span><strong>Announcements</strong><small>Course updates from your teacher.</small></span><ChevronRight size={16} />
                      </button>
                    </div>
                  </section>
                </aside>
              </div>
            </>}

            {activePage === "lessons" && <section className="sw-lessons" id="lessons" aria-labelledby="sw-lessons-title">
              <div className="sw-section-heading">
                <div><div className="sw-eyebrow">YOUR COURSE</div><h1 id="sw-lessons-title">Course lessons <span>{String(lessons.length).padStart(2, "0")}</span></h1></div>
                {lessons.length > 0 && <a href="#lessons" className="sw-view-all">View all <ArrowRight size={15} /></a>}
              </div>

              {lessons.length === 0 ? <div className="sw-empty">
                <BookOpen size={19} /><strong>No lessons published yet</strong>
                <span>When your teacher shares the first lesson, it will be ready here.</span>
              </div> : <>
                <div className="sw-list-toolbar">
                  <div className="sw-filters" role="group" aria-label="Filter lessons">
                    {filters.map(option => <button key={option.value} className={filter === option.value ? "selected" : ""} type="button" aria-pressed={filter === option.value} onClick={() => setFilter(option.value)} data-testid={`filter-lessons-${option.value}`}>
                      {option.label}
                    </button>)}
                  </div>
                  <label className="sw-search"><Search size={15} /><input aria-label="Search lessons" value={search} onChange={event => onSearchChange(event.target.value)} placeholder="Find a lesson" data-testid="input-search-course-lessons" />
                    {search && <button type="button" aria-label="Clear search" onClick={() => onSearchChange("")} data-testid="button-clear-course-search"><X size={13} /></button>}
                  </label>
                </div>

                {visibleLessons.length ? <div className="sw-lesson-list">
                  {visibleLessons.map(lesson => {
                    const isComplete = completed.includes(lesson.id);
                    const isCurrent = nextStudyLesson?.id === lesson.id;
                    return <button key={lesson.id} className={`sw-lesson-row ${isCurrent ? "current" : ""}`} type="button" aria-current={isCurrent ? "true" : undefined} onClick={() => onOpenLesson(lesson.id)} data-testid={`button-open-lesson-${lesson.id}`}>
                      <span className={`sw-lesson-status ${isComplete ? "complete" : ""}`}>{isComplete ? <Check size={15} /> : <Play size={12} fill="currentColor" />}</span>
                      <span className="sw-lesson-copy"><small>{lesson.unit}</small><strong>{lesson.title}</strong></span>
                      <span className="sw-lesson-duration"><Clock3 size={13} /> {lesson.duration || "—"}</span>
                      <ChevronRight size={17} className="sw-row-arrow" />
                    </button>;
                  })}
                </div> : <div className="sw-empty">
                  <Search size={18} /><strong>No lessons found</strong><span>Try another search or filter.</span>
                  <button type="button" onClick={clearFilters} data-testid="button-reset-course-filters">Show all lessons</button>
                </div>}
              </>}
            </section>}

            {activePage === "progress" && <>
              <header className="sw-page-intro">
                <span className="sw-eyebrow">YOUR JOURNEY</span>
                <h1>Progress</h1>
                <p>See how your {courseTitle} study is taking shape.</p>
              </header>
              <div className="sw-progress-grid" id="progress">
                <section className="sw-progress-card" aria-labelledby="sw-progress-title">
                  <div className="sw-card-heading"><div><span className="sw-eyebrow">YOUR PROGRESS</span><h2 id="sw-progress-title">Steady steps.</h2></div><span className="sw-period">THIS COURSE</span></div>
                  <div className="sw-progress-body">
                    <div className="sw-progress-ring" role="progressbar" aria-label="Course completion" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-valuetext={`${progress}% complete`} style={{ background: `conic-gradient(var(--sw-olive) 0deg ${progress * 3.6}deg, #e7e8de ${progress * 3.6}deg 360deg)` }} data-testid="progress-course-home"><span>{progress}<i>%</i></span></div>
                    <div className="sw-progress-copy"><strong>{completedCount} of {lessons.length}</strong><span>lessons complete</span><small>{lessons.length ? `${lessons.length - completedCount} lessons left to explore` : "Progress begins when lessons are published."}</small></div>
                  </div>
                  <div className="sw-progress-track" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
                  <div className="sw-progress-footer"><span><CheckCircle2 size={15} /> Learning at your pace</span><strong>{progress}%</strong></div>
                </section>

                <section className="sw-course-card" aria-labelledby="sw-course-title">
                  <div className="sw-course-card-top">
                    <div><span className="sw-eyebrow">YOUR COURSE</span><h2 id="sw-course-title">{courseTitle}</h2></div>
                    <span className="sw-course-monogram" lang="ar" dir="rtl" aria-hidden="true">{courseMark}</span>
                  </div>
                  <p>{courseDescription}</p>
                  <div className="sw-course-stats"><span><BookOpen size={15} /> {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}</span><span><FileText size={15} /> {units.length} {units.length === 1 ? "unit" : "units"}</span></div>
                  {units.length > 0 && <div className="sw-unit-list">{units.slice(0, 3).map(([unit, unitLessons], index) => {
                    const unitCompleted = unitLessons.filter(lesson => completed.includes(lesson.id)).length;
                    return <div className="sw-unit" key={unit} data-testid={`row-course-unit-${index}`}><span>{String(index + 1).padStart(2, "0")}</span><strong>{unit}</strong><small>{unitCompleted}/{unitLessons.length}</small></div>;
                  })}</div>}
                  <button className="sw-course-link" type="button" onClick={() => navigateToPage("lessons")} data-testid="link-open-course-contents">Open course contents <ArrowRight size={15} /></button>
                </section>
              </div>
            </>}

            {activePage === "announcements" && <CommunityFeed courseId={courseId} courseTitle={courseTitle} />}
            {activePage === "messages" && <ClassMessages courseId={courseId} mode="student" />}
            {activePage === "resources" && <ResourceLibrary mode="student" courseId={courseId} courseTitle={courseTitle} />}

            <footer className="sw-footer"><span>AL-RAAJIH INSTITUTE</span><i /><span>{courseTitle.toUpperCase()} · STUDENT SPACE</span></footer>
          </div>
        </section>

        <nav className="sw-mobile-nav" aria-label="Student navigation">
          <button type="button" aria-current={activePage === "study" ? "page" : undefined} onClick={() => navigateToPage("study")} data-testid="mobile-link-study"><Home size={18} /><span>Study</span></button>
          <button type="button" aria-current={activePage === "lessons" ? "page" : undefined} onClick={() => navigateToPage("lessons")} data-testid="mobile-link-lessons"><BookOpen size={18} /><span>Lessons</span></button>
          <button type="button" aria-current={activePage === "resources" ? "page" : undefined} onClick={() => navigateToPage("resources")} data-testid="mobile-link-resources"><FolderOpen size={18} /><span>Resources</span></button>
          <button type="button" aria-current={activePage === "progress" ? "page" : undefined} onClick={() => navigateToPage("progress")} data-testid="mobile-link-progress"><CheckCircle2 size={18} /><span>Progress</span></button>
          <button type="button" aria-current={activePage === "announcements" ? "page" : undefined} onClick={() => navigateToPage("announcements")} data-testid="mobile-link-announcements"><Megaphone size={18} /><span>Updates</span></button>
          <button type="button" aria-current={activePage === "messages" ? "page" : undefined} onClick={() => navigateToPage("messages")} data-testid="mobile-link-messages"><MessageCircle size={18} /><span>Messages</span></button>
        </nav>
      </div>
    </main>
  );
}