import { useMemo, useState, type AnchorHTMLAttributes } from "react";
import {
  ArrowRight, BookOpen, CalendarDays, Check, CheckCircle2, ChevronRight, Clock3, ExternalLink, LibraryBig,
  FileText, FolderOpen, Home, LogOut, Megaphone, Play, Radio, Search, Settings2, Video, X,
} from "lucide-react";
import "./_group.css";
import "./Preview.css";

type CourseId = string;
type LessonFilter = "all" | "in-progress" | "completed";
type LessonUnit = [string, CourseLesson[]];
type StudentDashboardPage = "study" | "lessons" | "resources" | "progress" | "announcements";
type CourseLesson = {
  id: number;
  title: string;
  unit: string;
  type: string;
  duration?: string;
  url?: string;
};
type LiveSession = {
  title: string;
  startsAt: string;
  durationMinutes: number;
  timeZone: string;
  meetingUrl: string;
  details?: string;
  accessDetails?: string;
  teacherName: string;
};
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
  onOpenPrivateNotes: () => void;
  onSignOut: () => void | Promise<void>;
  settingsOpen: boolean;
  onSettingsToggle: () => void;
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
  theme?: "current" | "blue";
};

function Link({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a href={href} {...props} />;
}

const filters: { value: LessonFilter; label: string }[] = [
  { value: "all", label: "All lessons" },
  { value: "in-progress", label: "To study" },
  { value: "completed", label: "Completed" },
];

function getMeetingProvider(url: string) {
  const host = new URL(url).hostname.toLowerCase();
  if (host.includes("meet.google")) return "meet";
  if (host.includes("zoom")) return "zoom";
  if (host.includes("teams")) return "teams";
  return null;
}
function meetingProviderName(provider: string) {
  return provider === "meet" ? "Google Meet" : provider === "zoom" ? "Zoom" : "Microsoft Teams";
}
function meetingProviderDomain(provider: string) {
  return provider === "meet" ? "meet.google.com" : provider === "zoom" ? "zoom.us" : "teams.microsoft.com";
}

function CommunityFeed({ courseTitle }: { courseId: CourseId; courseTitle: string }) {
  return <section className="sw-community">
    <header className="sw-community-heading">
      <div><span className="sw-eyebrow">YOUR LEARNING COMMUNITY</span><h1>Learn <em>together.</em></h1><p>Updates and reflections for your {courseTitle} study.</p></div>
      <button className="sw-community-refresh" type="button"><Radio size={15} /> Refresh updates</button>
    </header>
    <div className="sw-community-state"><Megaphone size={20} /><strong>Your course community</strong><span>Announcements from your teacher will appear here.</span></div>
  </section>;
}

function ResourceLibrary({ courseTitle }: { mode: "student"; courseId: CourseId; courseTitle: string }) {
  const resources = [
    { name: "Poem text and translation", detail: "A printable reference for following the verses during each lesson.", file: "tuhfatul-atfaal-reference.pdf" },
    { name: "Pronunciation guide", detail: "Key Arabic terms and articulation points for the opening units.", file: "pronunciation-guide.pdf" },
  ];
  return <main className="rl-library">
    <div className="rl-wrap">
      <header className="rl-intro"><div className="rl-intro-copy"><span className="rl-eyebrow">{courseTitle.toUpperCase()} · COURSE CONTENT</span><h1>Study <em>resources.</em></h1><p>A quiet shelf for the notes, references, and study files that support your {courseTitle} learning.</p></div><span className="rl-intro-mark" lang="ar" dir="rtl" aria-hidden="true">ط</span></header>
      <div className="rl-toolbar"><div className="rl-count"><strong>02</strong><span>course resources</span></div><label className="rl-search"><Search size={15} /><input type="search" aria-label="Search course resources" placeholder="Search resources" /></label></div>
      <div className="rl-list">{resources.map(resource => <article className="rl-card" key={resource.file}>
        <span className="rl-file-icon pdf" data-ext="pdf" aria-label="PDF file"><FileText size={21} /></span>
        <div className="rl-card-copy"><div className="rl-card-topline"><time>12 May 2025</time></div><h3>{resource.name}</h3><p>{resource.detail}</p><div className="rl-meta"><span className="rl-filename">{resource.file}</span><i /><span>2.4 MB</span><i /><span>Ustadh Ibrahim</span></div></div>
        <div className="rl-actions"><button className="rl-open" type="button">Open file <ExternalLink size={14} /></button></div>
      </article>)}</div>
      <p className="rl-footnote"><CheckCircle2 size={14} /><span>Course resources are shared within the Tuhfatul Atfaal learning space. Open a file to view or download it.</span></p>
    </div>
  </main>;
}

/* Extracted from the current StudentDashboard.tsx. Only API types, service helpers,
   CommunityFeed and ResourceLibrary are replaced with local, fixture-backed dependencies. */
export function StudentDashboardExtracted({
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
  onOpenPrivateNotes,
  onSignOut,
  settingsOpen,
  onSettingsToggle,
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
  theme = "current",
}: StudentDashboardProps) {
  const [filter, setFilter] = useState<LessonFilter>("all");
  const activePageLabel = activePage === "study" ? "My study" : activePage === "lessons" ? "Course lessons" : activePage === "resources" ? "Resources" : activePage === "progress" ? "Progress" : "Announcements";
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
  const resumeLabel = nextStudyLesson
    ? completed.includes(nextStudyLesson.id)
      ? "Revisit lesson"
      : completedCount
        ? "Continue lesson"
        : "Start first lesson"
    : "";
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
      timeZone: nextLiveClass.timeZone,
    }).format(new Date(nextLiveClass.startsAt))
    : "";

  return (
    <main className={`sw-app ${theme === "blue" ? "sw-blue" : ""}`}>
      <div className="sw-shell">
        <aside className="sw-sidebar" aria-label="Student workspace navigation">
          <button className="sw-brand" type="button" onClick={() => navigateToPage("study")} aria-label="Al-Raajih student home" data-testid="link-student-home">
            <span className="sw-brand-mark">AR</span>
            <span className="sw-brand-type"><strong>AL-RAAJIH</strong><small>LEARNING SPACE</small></span>
          </button>

          <div className="sw-side-label">YOUR WORKSPACE</div>
          <nav className="sw-nav">
            <button className={activePage === "study" ? "active" : ""} type="button" aria-current={activePage === "study" ? "page" : undefined} onClick={() => navigateToPage("study")} data-testid="link-my-study"><Home size={17} /><span>My study</span></button>
            <button className={activePage === "lessons" ? "active" : ""} type="button" aria-current={activePage === "lessons" ? "page" : undefined} onClick={() => navigateToPage("lessons")} data-testid="link-course-lessons"><BookOpen size={17} /><span>Course lessons</span><i>{String(lessons.length).padStart(2, "0")}</i></button>
            <button className={activePage === "resources" ? "active" : ""} type="button" aria-current={activePage === "resources" ? "page" : undefined} onClick={() => navigateToPage("resources")} data-testid="link-course-resources"><FolderOpen size={17} /><span>Resources</span></button>
            <button className={activePage === "progress" ? "active" : ""} type="button" aria-current={activePage === "progress" ? "page" : undefined} onClick={() => navigateToPage("progress")} data-testid="link-course-progress"><CheckCircle2 size={17} /><span>Progress</span></button>
            <button className={activePage === "announcements" ? "active" : ""} type="button" aria-current={activePage === "announcements" ? "page" : undefined} onClick={() => navigateToPage("announcements")} data-testid="link-course-announcements"><Megaphone size={17} /><span>Announcements</span></button>
          </nav>

          <div className="sw-side-label sw-course-label">CURRENT COURSE</div>
          <button className="sw-sidebar-course" type="button" onClick={() => navigateToPage("lessons")} data-testid="link-sidebar-course">
            <div className="sw-sidebar-cover"><img src={courseArt} alt="" /><span lang="ar" dir="rtl">{courseMark}</span></div>
            <span className="sw-sidebar-course-copy"><strong>{courseTitle}</strong><span>{courseDescription}</span></span>
            <span className="sw-mini-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></span>
            <span className="sw-mini-progress-caption"><span>{progress}% complete</span><span>{String(completedCount).padStart(2, "0")} / {String(lessons.length).padStart(2, "0")}</span></span>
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
              <div className="sw-settings-wrap">
                <button className="sw-settings-button" type="button" aria-label="Course settings" aria-expanded={settingsOpen} aria-controls="sw-settings-menu" onClick={onSettingsToggle} data-testid="button-course-settings">
                  <Settings2 size={17} />
                </button>
                {settingsOpen && <div className="sw-settings-menu" id="sw-settings-menu">
                  <small>YOUR STUDY SPACE</small>
                  <p>Your progress and notes are private to this account and device.</p>
                  <button type="button" onClick={onOpenPrivateNotes} disabled={!lessons.length} data-testid="button-open-private-notes">Open private notes <ChevronRight size={14} /></button>
                  <button type="button" onClick={() => void onSignOut()} data-testid="button-sign-out"><LogOut size={14} /> Sign out</button>
                </div>}
              </div>
            </div>
          </header>

          <div className="sw-content">
            {activePage === "study" && <>
              <section className="sw-welcome" id="overview">
                <div>
                  <div className="sw-eyebrow"><span /> YOUR LEARNING HOME</div>
                  <h1>Good to see you <em>back.</em></h1>
                  <p>Your {courseTitle} study, all in one place.</p>
                </div>
                <a className="sw-instructor-chip" href="#instructor" data-testid="link-instructor">
                  <span className="sw-instructor-initial" aria-hidden="true">{instructorName.trim().charAt(0).toUpperCase()}</span>
                  <span><small>LEARNING WITH</small><strong>{instructorName}</strong></span>
                  <ChevronRight size={16} />
                </a>
              </section>

              <div className="sw-dashboard-grid">
                <div className="sw-primary-column">
                  <section className="sw-feature-card" aria-labelledby="sw-feature-title">
                    <div className="sw-media">
                      <img src={courseArt} alt={`${courseTitle} course cover`} />
                      <div className="sw-media-top">
                        <span><i /> {nextStudyLesson ? completed.includes(nextStudyLesson.id) ? "RETURN TO YOUR STUDY" : "NEXT IN YOUR STUDY" : "YOUR COURSE"}</span>
                        {nextStudyLesson && <span className="sw-media-unit">{nextStudyLesson.unit}</span>}
                      </div>
                      <span className="sw-arabic-title" lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</span>
                      {nextStudyLesson && <button className="sw-play" type="button" aria-label={`Open lesson: ${nextStudyLesson.title}`} onClick={() => onOpenLesson(nextStudyLesson.id)} data-testid="button-open-next-lesson">
                        <Play size={19} fill="currentColor" />
                      </button>}
                      <div className="sw-media-bottom"><span>{nextStudyLesson ? "LESSON" : "COURSE OVERVIEW"}</span><span>WITH USTADH IBRAHIM</span></div>
                    </div>
                    <div className="sw-feature-copy">
                      <div className="sw-feature-meta">
                        <span className="sw-up-next">{nextStudyLesson ? completed.includes(nextStudyLesson.id) ? "READY TO REVISIT" : "UP NEXT" : "COURSE UPDATE"}</span>
                        {nextStudyLesson && <><i /> {nextStudyLesson.type.toUpperCase()} <i /> <Clock3 size={13} /> {(nextStudyLesson.duration || "SELF-PACED").toUpperCase()}</>}
                      </div>
                      <h2 id="sw-feature-title">{nextStudyLesson?.title ?? "Your study space is ready."}</h2>
                      <p>{nextStudyLesson
                        ? <>{nextStudyLesson.unit} <span>·</span> {completed.includes(nextStudyLesson.id) ? "Revisit this lesson at your own pace." : "Continue with the next published lesson."}</>
                        : `Published lessons from ${instructorName} will appear here as they become available.`}</p>
                      <div className="sw-feature-actions">
                        {nextStudyLesson && <button className="sw-continue" type="button" onClick={() => onOpenLesson(nextStudyLesson.id)} data-testid="button-continue-lesson">
                          {resumeLabel}<ArrowRight size={16} />
                        </button>}
                        <button className="sw-secondary-action" type="button" onClick={() => navigateToPage("lessons")} data-testid="link-browse-lessons"><BookOpen size={16} /><span>Browse lessons</span></button>
                      </div>
                    </div>
                  </section>
                </div>

                <aside className="sw-dashboard-aside" aria-label="Your instructor">
                  <section className="sw-live-class-card" aria-labelledby="sw-live-class-title" data-testid="card-live-class">
                    <div className="sw-live-card-heading">
                      <span className={liveClassStarted ? "sw-live-pill is-live" : "sw-live-pill"}>
                        <i /> {liveClassStarted ? "LIVE NOW" : "LIVE CLASS"}
                      </span>
                      <Radio size={17} aria-hidden="true" />
                    </div>
                    {liveSessionsLoading ? <div className="sw-live-state" role="status">Checking for your next class…</div>
                      : liveSessionsError ? <div className="sw-live-state" role="alert">
                        <strong>Class details unavailable</strong>
                        <span>{liveSessionsError}</span>
                        <button type="button" onClick={onRetryLiveSessions}>Try again</button>
                      </div>
                        : nextLiveClass ? <>
                          <div className="sw-live-copy">
                            <h2 id="sw-live-class-title">{nextLiveClass.title}</h2>
                            <p className="sw-live-time"><CalendarDays size={14} /> {liveClassTime} <span>· {nextLiveClass.durationMinutes} min</span></p>
                            {getMeetingProvider(nextLiveClass.meetingUrl) && <div className="sw-live-platform">
                              <span className="sw-live-platform-icon"><Video size={16} /></span>
                              <span><strong>{meetingProviderName(getMeetingProvider(nextLiveClass.meetingUrl)!)}</strong><small>{meetingProviderDomain(getMeetingProvider(nextLiveClass.meetingUrl)!)}</small></span>
                              <span className="sw-live-platform-status">READY</span>
                            </div>}
                            {nextLiveClass.details && <p className="sw-live-details">{nextLiveClass.details}</p>}
                            {nextLiveClass.accessDetails && <p className="sw-live-access">{nextLiveClass.accessDetails}</p>}
                          </div>
                          <a className="sw-live-join" href={nextLiveClass.meetingUrl} target="_blank" rel="noopener noreferrer" data-testid="link-join-live-class">
                            Join {getMeetingProvider(nextLiveClass.meetingUrl) ? meetingProviderName(getMeetingProvider(nextLiveClass.meetingUrl)!) : "live class"} <ExternalLink size={15} />
                          </a>
                          <span className="sw-live-open-note">Opens in a new tab</span>
                          <span className="sw-live-teacher">WITH {nextLiveClass.teacherName.toUpperCase()}</span>
                        </> : <div className="sw-live-state">
                          <strong id="sw-live-class-title">No class scheduled</strong>
                          <span>Your teacher’s next live class will appear here.</span>
                        </div>}
                  </section>
                  <section className="sw-guide-card" id="instructor" aria-label="Your instructor">
                    <div className="sw-guide-avatar" aria-hidden="true">I</div>
                    <div><span className="sw-eyebrow">YOUR INSTRUCTOR</span><strong>{instructorName}</strong><p>Guidance for your {courseTitle} study.</p></div>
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
        </nav>
      </div>
    </main>
  );
}

const fixtureLessons: CourseLesson[] = [
  { id: 1, title: "A welcome to Tuhfatul Atfaal", unit: "Begin with the poem", type: "video", duration: "12 min" },
  { id: 2, title: "Nūn sākinah: the opening principles", unit: "Nūn sākinah & tanwīn", type: "video", duration: "18 min" },
  { id: 3, title: "The letters of Iẓhār", unit: "Nūn sākinah & tanwīn", type: "reading", duration: "14 min" },
  { id: 4, title: "Listening for clear pronunciation", unit: "Nūn sākinah & tanwīn", type: "practice", duration: "21 min" },
  { id: 5, title: "Idghām with and without ghunnah", unit: "Nūn sākinah & tanwīn", type: "video", duration: "19 min" },
];
const fixtureCompleted = [1];
const fixtureUnits: LessonUnit[] = [
  ["Begin with the poem", [fixtureLessons[0]]],
  ["Nūn sākinah & tanwīn", fixtureLessons.slice(1)],
];
const fixtureLiveSessions: LiveSession[] = [{
  title: "Weekly recitation circle",
  startsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
  durationMinutes: 45,
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  meetingUrl: "https://meet.google.com/abc-defg-hij",
  details: "Bring a question from your current lesson.",
  teacherName: "Ustadh Ibrahim",
}];

export default function Current({ theme = "current" }: { theme?: "current" | "blue" }) {
  const [page, setPage] = useState<StudentDashboardPage>("study");
  const [search, setSearch] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const filteredLessons = useMemo(
    () => fixtureLessons.filter(lesson => `${lesson.title} ${lesson.unit}`.toLowerCase().includes(search.toLowerCase())),
    [search],
  );
  const progress = Math.round(fixtureCompleted.length / fixtureLessons.length * 100);
  const props: StudentDashboardProps = {
    activePage: page,
    onPageChange: setPage,
    lessons: fixtureLessons,
    completed: fixtureCompleted,
    completedCount: fixtureCompleted.length,
    progress,
    units: fixtureUnits,
    nextStudyLesson: fixtureLessons[1],
    filteredLessons,
    search,
    onSearchChange: setSearch,
    onOpenLesson: () => setPage("lessons"),
    onOpenPrivateNotes: () => setPage("lessons"),
    onSignOut: () => setSettingsOpen(false),
    settingsOpen,
    onSettingsToggle: () => setSettingsOpen(value => !value),
    liveSessions: fixtureLiveSessions,
    liveSessionsLoading: false,
    liveSessionsError: null,
    onRetryLiveSessions: () => undefined,
    courseId: "tuhfatul-atfaal",
    courseTitle: "Tuhfatul Atfaal",
    courseDescription: "A considered reading of the celebrated poem.",
    instructorName: "Ustadh Ibrahim",
    courseArt: "/images/course-covers/tuhfatul-atfaal.webp",
    courseMark: "ط",
  };
  return <StudentDashboardExtracted {...props} theme={theme} />;
}
