import { useEffect, useMemo, useState } from 'react';
import type { AnchorHTMLAttributes } from 'react';
import {
  ArrowLeft, BookOpen, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  Circle, Clock3, FileText, Headphones, LogOut, Menu, MessageCircle,
  Play, Search, Settings2, X
} from 'lucide-react';
const INSTITUTE_LOGO_URL = '/__mockup/images/al-raajih-logo.png';
import './_group.css';
import './CoursePlatform.css';
import './StudentWorkspace.css';


type MockLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
function Link({ href, children, onClick, ...props }: MockLinkProps) {
  return <a href={href} {...props} onClick={event => { event.preventDefault(); onClick?.(event); }}>{children}</a>;
}

const demoCourseLessons: { id: string; unit: string; title: string; duration: string; url?: string }[] = [
  { id: 'nun-1', unit: 'Nūn sākinah & tanwīn', title: 'The hidden nūn and its signs', duration: '18 min' },
  { id: 'nun-2', unit: 'Nūn sākinah & tanwīn', title: 'Iẓhār — a clear beginning', duration: '24 min' },
  { id: 'nun-3', unit: 'Nūn sākinah & tanwīn', title: 'Idghām — joining with care', duration: '21 min' },
  { id: 'meem-1', unit: 'Mīm sākinah', title: 'The silent mīm', duration: '16 min' },
  { id: 'madd-1', unit: 'Madd & completion', title: 'Madd and measured length', duration: '20 min' },
  { id: 'madd-2', unit: 'Madd & completion', title: 'Reviewing the poem', duration: '14 min' },
];
function useCourseLessons() {
  return { data: demoCourseLessons, isLoading: false, error: null as Error | null, refetch: async () => undefined };
}
function useAppAuth() { return { signOut: async () => undefined }; }

type Lesson = {
  id: string;
  title: string;
  duration: string;
  kind: 'video' | 'reading' | 'practice';
  completed: boolean;
  description: string;
  transcript: string;
  notes: string;
  videoUrl?: string;
};
type Unit = { id: string; title: string; lessons: Lesson[] };
type SavedStudy = { completed: string[]; notes: Record<string, string> };

const courseUnits = [
  { id: 'welcome', title: 'Begin here' },
  { id: 'nūn', title: 'Nūn sākinah & tanwīn' },
  { id: 'mīm', title: 'Mīm sākinah' },
  { id: 'madd', title: 'Madd & completion' },
];

const unitMark: Record<string, string> = { welcome: 'I', nūn: 'II', mīm: 'III', madd: 'IV' };
const lessonStill = '/__mockup/images/course-lesson-still.png';
const studyStorageKey = (userId: string) => `al-raajih:tuhfatul-atfaal:study:v1:${userId}`;

function loadStudentUnits(userId: string, source: Unit[]): Unit[] {
  let saved: SavedStudy = { completed: [], notes: {} };
  try {
    const raw = window.localStorage.getItem(studyStorageKey(userId));
    if (raw) {
      const parsed = JSON.parse(raw) as { completed?: unknown; notes?: unknown };
      const notes: Record<string, string> = {};
      if (parsed.notes && typeof parsed.notes === 'object' && !Array.isArray(parsed.notes)) {
        for (const [id, note] of Object.entries(parsed.notes)) {
          if (typeof note === 'string') notes[id] = note;
        }
      }
      saved = {
        completed: Array.isArray(parsed.completed)
          ? parsed.completed.filter((id): id is string => typeof id === 'string')
          : [],
        notes,
      };
    }
  } catch {
    // A damaged local entry should not prevent the student from opening lessons.
  }

  const completed = new Set(saved.completed);
  return source.map(unit => ({
    ...unit,
    lessons: unit.lessons.map(lesson => ({
      ...lesson,
      completed: lesson.completed || completed.has(lesson.id),
      notes: saved.notes[lesson.id] ?? lesson.notes,
    })),
  }));
}

function CoursePlatformContent({ userId }: { userId: string }) {
  const { signOut } = useAppAuth();
  const { data, isLoading, error, refetch } = useCourseLessons();
  const [units, setUnits] = useState<Unit[]>([]);
  const allLessons = useMemo(() => units.flatMap(unit => unit.lessons), [units]);
  const [selectedId, setSelectedId] = useState('nun-1');
  const [openUnits, setOpenUnits] = useState<Set<string>>(new Set(['nūn']));
  const [tab, setTab] = useState<'lesson' | 'transcript' | 'notes'>('lesson');
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [notesEditing, setNotesEditing] = useState(false);
  const [quizRevealed, setQuizRevealed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const lesson = allLessons.find(item => item.id === selectedId) ?? allLessons[0];
  const unit = units.find(item => item.lessons.some(itemLesson => itemLesson.id === selectedId));
  const done = allLessons.filter(item => item.completed).length;
  const progress = Math.round(done / allLessons.length * 100);
  const filteredUnits = units.map(item => ({
    ...item, lessons: item.lessons.filter(l => l.title.toLowerCase().includes(search.toLowerCase()))
  })).filter(item => item.lessons.length);

  useEffect(() => {
    if (!data) return;
    setUnits(current => {
      const previous = new Map(current.flatMap(unit => unit.lessons).map(lesson => [lesson.id, lesson]));
      const next = courseUnits.map((unit, index) => ({
        id: unit.id, title: `${String(index + 1).padStart(2, '0')}  ·  ${unit.title}`,
        lessons: data.filter(item => item.unit === unit.title).map(item => ({
          id: String(item.id), title: item.title, duration: item.duration || '—',
          kind: 'video' as const, completed: previous.get(String(item.id))?.completed ?? false,
          description: `A guided lesson in ${unit.title}.`, transcript: 'No transcript has been added for this lesson.',
          notes: previous.get(String(item.id))?.notes ?? '', videoUrl: item.url,
        })),
      })).filter(unit => unit.lessons.length);
      return loadStudentUnits(userId, next);
    });
  }, [data, userId]);

  useEffect(() => {
    if (!units.length) return;
    const saved: SavedStudy = {
      completed: allLessons.filter(item => item.completed).map(item => item.id),
      notes: Object.fromEntries(allLessons.map(item => [item.id, item.notes])),
    };
    try {
      window.localStorage.setItem(studyStorageKey(userId), JSON.stringify(saved));
    } catch {
      // Keep the lesson usable if browser storage is disabled or full.
    }
  }, [allLessons, userId]);

  const toggleUnit = (id: string) => setOpenUnits(current => {
    const next = new Set(current);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });
  const updateLesson = (id: string, patch: Partial<Lesson>) => setUnits(current =>
    current.map(item => ({ ...item, lessons: item.lessons.map(l => l.id === id ? { ...l, ...patch } : l) }))
  );
  const goToLesson = (id: string) => {
    setSelectedId(id);
    setTab('lesson');
    setNotesEditing(false);
    setMobileNav(false);
    const target = units.find(item => item.lessons.some(l => l.id === id));
    if (target) setOpenUnits(current => new Set(current).add(target.id));
  };
  const nextLesson = allLessons[(allLessons.findIndex(item => item.id === selectedId) + 1) % allLessons.length];
  const previousLesson = allLessons[(allLessons.findIndex(item => item.id === selectedId) - 1 + allLessons.length) % allLessons.length];

  if (isLoading) return <div className="course-auth-loading">Loading your course lessons…</div>;
  if (error) return <div className="course-auth-loading"><h1>Your study space</h1><p role="alert">{error.message}</p><button onClick={() => void refetch()}>Try again</button></div>;
  if (!lesson) return (
    <main className="course-shell">
      <aside className={`course-sidebar ${mobileNav ? 'course-sidebar--open' : ''}`}>
        <div className="sidebar-brand">
          <Link className="sidebar-brand-link" href="/" aria-label="Al-Raajih Institute course home">
            <img className="sidebar-brand-logo" src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" />
          </Link>
          <button className="icon-button sidebar-close" aria-label="Close course contents" onClick={() => setMobileNav(false)}><X size={17} /></button>
        </div>
        <Link className="course-back course-empty-back" href="/"><ArrowLeft size={15} /><span>Course home</span></Link>
        <div className="sidebar-course-title">
          <span className="eyebrow">YOUR COURSE</span>
          <h1>Tuhfatul<br /><em>Atfaal.</em></h1>
          <p>A considered reading of the celebrated poem.</p>
        </div>
        <div className="progress-card">
          <div className="progress-heading"><span>Your progress</span><strong>0%</strong></div>
          <div className="progress-track"><div style={{ width: '0%' }} /></div>
          <div className="progress-foot">No lessons published yet</div>
        </div>
        <div className="contents-heading"><span>COURSE CONTENTS</span></div>
        <nav className="unit-list course-empty-unit-list" aria-label="Course lessons">
          <div className="course-empty-unit-note">
            <BookOpen size={17} />
            <span>Your lesson list is ready.</span>
            <small>Published lessons will appear here.</small>
          </div>
        </nav>
        <div className="sidebar-footer">
          <div className="teacher-mark">I</div><div><span>Your guide</span><strong>Ustadh Ibrahim</strong></div>
          <span className="teacher-online" title="Course instructor" />
        </div>
      </aside>

      {mobileNav && <button className="sidebar-scrim" aria-label="Close course contents" onClick={() => setMobileNav(false)} />}
      <section className="lesson-main">
        <header className="course-topbar">
          <div className="crumbs">
            <button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open course contents"><Menu size={19} /></button>
            <span className="crumb-course">Tuhfatul Atfaal</span><ChevronRight size={13} /><span className="crumb-unit">Course overview</span>
          </div>
          <div className="topbar-actions">
            <span className="study-streak"><span /> STUDY SPACE</span>
            <button className="icon-button" aria-label="Course settings" onClick={() => setSettingsOpen(!settingsOpen)}><Settings2 size={17} /></button>
            {settingsOpen && <div className="settings-popover"><span>YOUR STUDY SPACE</span><p>Your lesson progress and notes will be available when lessons are published.</p><button className="settings-signout" onClick={() => void signOut()}><LogOut size={13} /> Sign out</button></div>}
          </div>
        </header>
        <div className="lesson-scroll">
          <div className="lesson-content">
            <div className="lesson-kicker"><span>TAJWEED · GUIDED LESSON</span><span className="kicker-line" /><span>— / IV</span></div>
            <div className="video-stage course-empty-video-stage">
              <div className="video-label"><BookOpen size={12} /> AL-RAAJIH · VIDEO LESSONS</div>
              <div className="video-pending course-empty-video-pending" role="status">
                <span><BookOpen size={19} strokeWidth={1.25} /></span>
                <strong>Your first lesson is on its way</strong>
                <small>Your teacher hasn’t published a video yet.</small>
              </div>
            </div>
            <div className="lesson-heading course-empty-heading">
              <div>
                <div className="lesson-meta"><span><Circle size={8} /> COURSE UPDATE</span><i /><span>LESSONS PENDING</span></div>
                <h1>Your course space is ready.</h1>
                <p>Once lessons are published, your videos and study materials will appear here.</p>
              </div>
            </div>
            <section className="course-empty-materials" aria-label="Lesson materials placeholder">
              <div className="course-empty-materials-head"><span>LESSON MATERIALS</span><small>AVAILABLE WITH YOUR FIRST LESSON</small></div>
              <div className="course-empty-material-lines" aria-hidden="true"><i /><i /><i /></div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
  return (
    <main className="course-shell">
      <aside className={`course-sidebar ${mobileNav ? 'course-sidebar--open' : ''}`}>
        <div className="sidebar-brand">
          <Link className="sidebar-brand-link" href="/" aria-label="Al-Raajih Institute course home">
            <img className="sidebar-brand-logo" src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" />
          </Link>
          <button className="icon-button sidebar-close" aria-label="Close course contents" onClick={() => setMobileNav(false)}><X size={17} /></button>
        </div>
        <button className="course-back" onClick={() => { setMobileNav(false); setTab('lesson'); }}>
          <ArrowLeft size={15} /><span>Course home</span>
        </button>
        <div className="sidebar-course-title">
          <span className="eyebrow">YOUR COURSE</span>
          <h1>Tuhfatul<br /><em>Atfaal.</em></h1>
          <p>A considered reading of the celebrated poem.</p>
        </div>
        <div className="progress-card">
          <div className="progress-heading"><span>Your progress</span><strong>{progress}%</strong></div>
          <div className="progress-track"><div style={{ width: `${progress}%` }} /></div>
          <div className="progress-foot">{done} of {allLessons.length} lessons complete</div>
        </div>
        <div className="contents-heading">
          <span>COURSE CONTENTS</span>
          <button className="icon-button" aria-label={searchOpen ? 'Close search' : 'Search lessons'} onClick={() => { setSearchOpen(!searchOpen); setSearch(''); }}><Search size={16} /></button>
        </div>
        {searchOpen && <div className="lesson-search"><Search size={14} /><input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Find a lesson…" /><button aria-label="Clear search" onClick={() => setSearch('')}><X size={13} /></button></div>}
        <nav className="unit-list" aria-label="Course lessons">
          {filteredUnits.map(item => {
            const expanded = openUnits.has(item.id) || !!search;
            const complete = item.lessons.filter(l => l.completed).length;
            return <section className="unit" key={item.id}>
              <button className="unit-toggle" onClick={() => toggleUnit(item.id)} aria-expanded={expanded}>
                <span className="unit-number">{unitMark[item.id]}</span>
                <span className="unit-title-wrap"><strong>{item.title}</strong><small>{complete}/{item.lessons.length} lessons</small></span>
                <ChevronDown size={15} className={`unit-chevron ${expanded ? 'unit-chevron--open' : ''}`} />
              </button>
              {expanded && <div className="lesson-list">{item.lessons.map(itemLesson =>
                <button key={itemLesson.id} className={`lesson-link ${selectedId === itemLesson.id ? 'lesson-link--active' : ''}`} onClick={() => goToLesson(itemLesson.id)}>
                  <span className="lesson-status">{itemLesson.completed ? <CheckCircle2 size={16} /> : itemLesson.kind === 'video' ? <Play size={13} /> : itemLesson.kind === 'practice' ? <Headphones size={14} /> : <FileText size={14} />}</span>
                  <span className="lesson-link-copy"><span>{itemLesson.title}</span><small>{itemLesson.duration}</small></span>
                </button>
              )}</div>}
            </section>;
          })}
          {filteredUnits.length === 0 && <p className="search-empty">No lessons match “{search}”.</p>}
        </nav>
        <div className="sidebar-footer">
          <div className="teacher-mark">I</div><div><span>Your guide</span><strong>Ustadh Ibrahim</strong></div>
          <span className="teacher-online" title="Course instructor" />
        </div>
      </aside>

      {mobileNav && <button className="sidebar-scrim" aria-label="Close course contents" onClick={() => setMobileNav(false)} />}
      <section className="lesson-main">
        <header className="course-topbar">
          <div className="crumbs">
            <button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open course contents"><Menu size={19} /></button>
            <span className="crumb-course">Tuhfatul Atfaal</span><ChevronRight size={13} /><span className="crumb-unit">{unit?.title.replace(/^\d+\s·\s/, '')}</span>
          </div>
          <div className="topbar-actions">
            <span className="study-streak"><span /> STUDY SPACE</span>
            <button className="icon-button" aria-label="Course settings" onClick={() => setSettingsOpen(!settingsOpen)}><Settings2 size={17} /></button>
            {settingsOpen && <div className="settings-popover"><span>YOUR STUDY SPACE</span><p>Your progress and notes are saved in this browser on this device.</p><button onClick={() => { setSettingsOpen(false); setTab('notes'); }}>Open my notes <ChevronRight size={13} /></button><button className="settings-signout" onClick={() => void signOut()}><LogOut size={13} /> Sign out</button></div>}
          </div>
        </header>
        <div className="lesson-scroll">
          <div className="lesson-content">
            <div className="lesson-kicker"><span>TAJWEED · GUIDED LESSON</span><span className="kicker-line" /><span>{unitMark[unit?.id ?? 'nūn']} / IV</span></div>
            {lesson.kind === 'video' ? (
              <div className="video-stage">
                {lesson.videoUrl ? (
                  <iframe key={lesson.id + lesson.videoUrl} className="video-still video-native" style={{ border: 0, width: '100%', aspectRatio: '16 / 9' }} src={`https://www.youtube-nocookie.com/embed/${new URL(lesson.videoUrl).hostname === 'youtu.be' ? new URL(lesson.videoUrl).pathname.split('/')[1] : new URL(lesson.videoUrl).searchParams.get('v') || new URL(lesson.videoUrl).pathname.split('/')[2]}`} title={lesson.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                ) : (
                  <>
                    <img className="video-still" src={lessonStill} alt="Open Arabic tajweed manuscript on a teacher's reading desk" />
                    <div className="video-wash" />
                    <div className="video-label"><span className="live-dot" /> AL-RAAJIH · LESSON FILM</div>
                    <div className="video-title-overlay"><span>تُحْفَةُ الأَطْفَال</span><small>A guided reading with Ustadh Ibrahim</small></div>
                    <div className="video-pending" role="status"><span><Play size={18} fill="currentColor" /></span><strong>Lesson video coming soon</strong><small>The recording will appear here.</small></div>
                  </>
                )}
              </div>
            ) : lesson.kind === 'practice' ? (
              <div className="practice-stage"><div className="practice-icon"><Headphones size={24} /></div><span className="eyebrow">LISTEN · REFLECT · REPEAT</span><h2>A moment to practise.</h2><p>Listen to each recitation, then name the rule you hear.</p><button onClick={() => setQuizRevealed(!quizRevealed)}>{quizRevealed ? 'Hide the answer' : 'Reveal the first answer'} <ChevronRight size={15} /></button>{quizRevealed && <div className="practice-answer"><strong>First example · Iẓhār</strong><span>A clear nūn before one of the throat letters.</span></div>}</div>
            ) : (
              <div className="reading-stage"><BookOpen size={24} /><span className="eyebrow">A NOTE BEFORE YOU LISTEN</span><h2>Learn at your own pace.</h2><p>{lesson.description}</p></div>
            )}
            <div className="lesson-heading">
              <div className="lesson-heading-copy">
                <div className="lesson-meta"><span>{lesson.kind === 'video' ? <Play size={12} /> : lesson.kind === 'practice' ? <Headphones size={13} /> : <BookOpen size={13} />}{lesson.kind === 'video' ? 'VIDEO LESSON' : lesson.kind === 'practice' ? 'LISTENING PRACTICE' : 'READING'}</span><i /> <span><Clock3 size={13} />{lesson.duration}</span></div>
                <h1>{lesson.title}</h1>
                <p className="teacher-byline"><span className="byline-rule" /> With Ustadh Ibrahim</p>
              </div>
              <button className={`complete-button ${lesson.completed ? 'complete-button--done' : ''}`} onClick={() => updateLesson(lesson.id, { completed: !lesson.completed })}>
                {lesson.completed ? <Check size={15} /> : <Circle size={15} />}<span>{lesson.completed ? 'Completed' : 'Mark complete'}</span>
              </button>
            </div>
            <div className="lesson-tabs" role="tablist" aria-label="Lesson resources">
              {([{id:'lesson', label:'The lesson'}, {id:'transcript', label:'Transcript'}, {id:'notes', label:'My notes'}] as const).map(item =>
                <button key={item.id} role="tab" aria-selected={tab === item.id} className={tab === item.id ? 'lesson-tab lesson-tab--active' : 'lesson-tab'} onClick={() => setTab(item.id)}>{item.label}{item.id === 'notes' && <span className="tab-note-dot" />}</button>
              )}
            </div>
            <div className="resource-panel">
              {tab === 'lesson' && <><div className="resource-label">IN THIS LESSON</div><p className="lesson-description">{lesson.description}</p><div className="teacher-note"><span className="note-flower">✳</span><p>Go gently. Pause when you need to, and let the sound settle before moving on.</p><span>USTADH IBRAHIM</span></div></>}
              {tab === 'transcript' && <><div className="resource-label">LESSON TRANSCRIPT <span>Read along</span></div><p className="transcript-copy">{lesson.transcript}</p></>}
              {tab === 'notes' && <><div className="resource-label">YOUR PRIVATE NOTES <button onClick={() => setNotesEditing(!notesEditing)}>{notesEditing ? 'Done' : 'Edit notes'}</button></div>{notesEditing ? <textarea className="notes-input" aria-label="Your lesson notes" value={lesson.notes} onChange={e => updateLesson(lesson.id, { notes: e.target.value })} placeholder="Write a thought to return to…" /> : <p className="notes-copy">{lesson.notes || 'Nothing written here yet. Add a thought, a question, or a reminder for next time.'}</p>}<span className="notes-saved"><Check size={11} /> Your notes stay with this lesson</span></>}
            </div>
            <div className="lesson-pagination">
              <button onClick={() => goToLesson(previousLesson.id)}><ChevronLeft size={15} /><span><small>PREVIOUS</small>{previousLesson.title}</span></button>
              <span className="pagination-divider" />
              <button className="pagination-next" onClick={() => goToLesson(nextLesson.id)}><span><small>NEXT LESSON</small>{nextLesson.title}</span><ChevronRight size={15} /></button>
            </div>
            <footer className="lesson-footer"><span>AL-RAAJIH INSTITUTE</span><i /><span>A STUDY IN THE FOUNDATIONS OF TAJWEED</span><MessageCircle size={14} /></footer>
          </div>
        </div>
      </section>
    </main>
  );
}

export function Current() {
  return (
    <div className="student-workspace">
      <CoursePlatformContent userId="mock-student" />
    </div>
  );
}
