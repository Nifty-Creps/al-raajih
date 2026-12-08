import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check,
  CheckCircle2, ChevronDown, ChevronRight, Clock3, Edit3, ExternalLink,
  Eye, FileVideo2, Link2, LogOut, Menu, MoreHorizontal, Play, Plus,
  Radio, Search, ShieldCheck, Sparkles, Trash2, UserPlus, X, Youtube
} from 'lucide-react';
import { useAppAuth, useCourseLessons, type SavedLesson, type TeacherInvitationReceipt } from './preview-support';
import LiveSessionManager from './LiveSessionManager';
import './_group.css';
import './CoursePlatform.css';
import './SpaciousTabs.css';

type Lesson = SavedLesson;
type WorkspaceTab = 'overview' | 'lessons' | 'live';
const units = ['Begin here', 'Nūn sākinah & tanwīn', 'Mīm sākinah', 'Madd & completion'];

export function SpaciousTabs() {
  const courseQuery = useCourseLessons(true);
  const { user, signOut } = useAppAuth();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [dialog, setDialog] = useState(false);
  const [inviteDialog, setInviteDialog] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteBusy, setInviteBusy] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<Lesson | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'All lessons' | 'Published' | 'Draft'>('All lessons');
  const [reverse, setReverse] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [openLiveOnArrival, setOpenLiveOnArrival] = useState(false);
  const [form, setForm] = useState({ title: '', unit: units[1], url: '', duration: '' });
  const liveWorkspaceRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (courseQuery.data) setLessons(courseQuery.data);
  }, [courseQuery.data]);

  const publishedCount = lessons.filter((lesson) => lesson.status === 'Published').length;
  const filteredLessons = useMemo(() => lessons
    .filter((item) =>
      (filter === 'All lessons' || item.status === filter) &&
      `${item.title} ${item.unit}`.toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) => reverse
      ? Date.parse(a.updated) - Date.parse(b.updated)
      : Date.parse(b.updated) - Date.parse(a.updated)), [lessons, filter, query, reverse]);

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2800);
  };
  const previewStudentSide = () => window.open(`${import.meta.env.BASE_URL}learn`, '_blank', 'noopener,noreferrer');
  const goToTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    setMobileNav(false);
  };
  const openLiveForm = () => {
    setActiveTab('live');
    setMobileNav(false);
    setOpenLiveOnArrival(true);
  };
  const openCreate = () => {
    setSaveError('');
    setEditing(null);
    setForm({ title: '', unit: units[1], url: '', duration: '' });
    setDialog(true);
  };
  const openEdit = (lesson: Lesson) => {
    setSaveError('');
    setEditing(lesson);
    setForm({ title: lesson.title, unit: lesson.unit, url: lesson.url, duration: lesson.duration });
    setDialog(true);
  };
  const request = async <T = unknown>(path: string, method?: string, body?: unknown) => {
    return courseQuery.request<T>(path, method, body);
  };
  const saveLesson = async (publish: boolean) => {
    if (!form.title.trim() || busy) return;
    const status = publish ? 'Published' : 'Draft';
    setBusy(true);
    setSaveError('');
    try {
      const result = await request<Partial<Lesson>>(editing ? `teacher/lessons/${editing.id}` : 'teacher/lessons', editing ? 'PUT' : 'POST', { ...form, status });
      const timestamp = new Date().toISOString();
      if (editing) {
        setLessons((current) => current.map((lesson) => lesson.id === editing.id
          ? { ...lesson, ...form, status, updated: timestamp }
          : lesson));
      } else {
        setLessons((current) => [{ id: Date.now(), ...form, status, updated: timestamp, ...result }, ...current]);
      }
      setDialog(false);
      setActiveTab('lessons');
      flash(publish ? 'Lesson published to your students.' : 'Draft saved. Pick up where you left off.');
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save changes.');
    } finally {
      setBusy(false);
    }
  };
  const togglePublish = async (lesson: Lesson) => {
    const status = lesson.status === 'Published' ? 'Draft' : 'Published';
    setBusy(true);
    try {
      await request(`teacher/lessons/${lesson.id}`, 'PUT', { ...lesson, status });
      setLessons((current) => current.map((item) => item.id === lesson.id ? { ...item, status, updated: new Date().toISOString() } : item));
      flash(status === 'Published' ? 'Lesson is now visible to students.' : 'Lesson moved back to drafts.');
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not update lesson status.');
    } finally {
      setBusy(false);
    }
  };
  const removeLesson = async (lesson: Lesson) => {
    if (!window.confirm(`Remove “${lesson.title}” from this course?`)) return;
    setBusy(true);
    try {
      await request(`teacher/lessons/${lesson.id}`, 'DELETE');
      setLessons((current) => current.filter((item) => item.id !== lesson.id));
      flash('Lesson removed from your course.');
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not remove lesson.');
    } finally {
      setBusy(false);
    }
  };
  const inviteTeacher = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inviteBusy) return;
    setInviteBusy(true);
    setInviteError('');
    try {
      const receipt = await request<TeacherInvitationReceipt>('teacher/invitations', 'POST', { email: inviteEmail.trim() });
      setInviteDialog(false);
      flash(`Invitation sent to ${receipt.email || inviteEmail.trim()}.`);
      setInviteEmail('');
    } catch (error) {
      setInviteError(error instanceof Error ? error.message : 'Could not send the invitation. Please try again.');
    } finally {
      setInviteBusy(false);
    }
  };

  useEffect(() => {
    if (activeTab !== 'live' || !openLiveOnArrival) return;
    setOpenLiveOnArrival(false);
    const frame = window.requestAnimationFrame(() => {
      liveWorkspaceRef.current
        ?.querySelector<HTMLButtonElement>('.teacher-live-sessions .teacher-section-heading .teacher-secondary')
        ?.click();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeTab, openLiveOnArrival]);

  useEffect(() => {
    if (activeTab !== 'live') return;
    const workspace = liveWorkspaceRef.current;
    if (!workspace) return;
    const labelMeetField = () => {
      workspace.querySelectorAll<HTMLLabelElement>('.teacher-live-modal .teacher-field').forEach((field) => {
        if (!field.querySelector('.teacher-link-input')) return;
        const fieldText = Array.from(field.childNodes).find((node) =>
          node.nodeType === Node.TEXT_NODE && node.textContent?.trim().startsWith('Secure meeting link'));
        if (fieldText) fieldText.textContent = 'Google Meet link';
        field.querySelector('input')?.setAttribute('aria-label', 'Google Meet link');
      });
    };
    labelMeetField();
    const observer = new MutationObserver(labelMeetField);
    observer.observe(workspace, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [activeTab]);

  if (courseQuery.isLoading) return <div className="course-auth-loading">Opening your teacher studio…</div>;
  if (courseQuery.error) return <div className="course-auth-loading"><h1>Teacher studio</h1><p role="alert">{courseQuery.error.message}</p><button className="teacher-secondary" onClick={() => void courseQuery.refetch()}>Try again</button></div>;

  const pageTitle = activeTab === 'overview'
    ? 'As-salāmu ʿalaykum, Ustadh.'
    : activeTab === 'lessons' ? 'Your course lessons.' : 'Time together, thoughtfully planned.';
  const pageDescription = activeTab === 'overview'
    ? 'A clear place to shape the course and guide the next step.'
    : activeTab === 'lessons' ? 'Build, refine, and share each part of the study.'
      : 'Bring students together for guided practice and questions.';

  return (
    <main className="teacher-portal spacious-studio">
      <aside className={`teacher-sidebar spacious-sidebar ${mobileNav ? 'teacher-sidebar--open' : ''}`}>
        <div className="teacher-brand">
          <div className="teacher-brand-seal">A</div>
          <div><strong>Al-Raajih Institute</strong><span>TEACHER STUDIO</span></div>
          <button className="teacher-icon teacher-mobile-close" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={17} /></button>
        </div>
        <button className="teacher-back" onClick={() => window.open(import.meta.env.BASE_URL, '_blank', 'noopener,noreferrer')}><ArrowLeft size={14} /> Back to institute</button>
        <div className="teacher-course-card spacious-course-card">
          <span className="teacher-eyebrow">YOUR COURSE</span>
          <h1>Tuhfatul<br /><em>Atfaal.</em></h1>
          <p>A considered reading of the celebrated poem.</p>
          <div className="teacher-course-meta"><span><BookOpen size={13} /> 4 units</span><i /><span>{lessons.length} lessons</span></div>
        </div>
        <nav className="teacher-nav spacious-side-nav" aria-label="Teacher workspace">
          <span className="teacher-nav-label">COURSE SPACE</span>
          <NavItem icon={<BookOpen size={16} />} label="Overview" active={activeTab === 'overview'} onClick={() => goToTab('overview')} />
          <NavItem icon={<FileVideo2 size={16} />} label="Lessons" count={lessons.length} active={activeTab === 'lessons'} onClick={() => goToTab('lessons')} />
          <NavItem icon={<CalendarDays size={16} />} label="Live classes" active={activeTab === 'live'} onClick={() => goToTab('live')} />
          <span className="teacher-nav-label teacher-nav-label--second">SHORTCUTS</span>
          <button className="teacher-nav-item" onClick={previewStudentSide}><Eye size={16} /> Student preview <ExternalLink size={13} className="teacher-nav-end" /></button>
          <button className="teacher-nav-item" onClick={() => { setInviteError(''); setInviteEmail(''); setInviteDialog(true); }}><UserPlus size={16} /> Invite a teacher</button>
          <button className="teacher-nav-item" onClick={() => void signOut()}><LogOut size={16} /> Sign out</button>
        </nav>
        <div className="teacher-sidebar-bottom">
          <div className="teacher-help"><Sparkles size={15} /><span><strong>Keep the lesson clear</strong><small>Public and unlisted YouTube links work</small></span></div>
          <div className="teacher-profile"><div className="teacher-avatar">{user?.fullName.slice(0, 1) || 'T'}</div><span><strong>{user?.fullName || 'Course teacher'}</strong><small>Course instructor</small></span><MoreHorizontal size={17} /></div>
        </div>
      </aside>
      {mobileNav && <button className="teacher-scrim" onClick={() => setMobileNav(false)} aria-label="Close menu" />}

      <section className="teacher-main">
        <header className="teacher-topbar spacious-topbar">
          <div className="teacher-crumb"><button className="teacher-icon teacher-menu-button" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={18} /></button><span>My courses</span><ChevronRight size={13} /><strong>Tuhfatul Atfaal</strong></div>
          <div className="teacher-top-actions"><span className="teacher-save-state"><span /> {busy ? 'Saving…' : saveError ? 'Changes not saved' : 'All changes saved'}</span><div className="teacher-avatar teacher-avatar--small">{user?.fullName.slice(0, 1) || 'T'}</div></div>
        </header>
        <div className="teacher-scroll">
          <div className="teacher-content spacious-content">
            {saveError && <p role="alert" className="teacher-error">{saveError}</p>}
            <div className="spacious-page-head">
              <div>
                <div className="teacher-overline"><span>AL-RAAJIH INSTITUTE</span><i /> TEACHER STUDIO</div>
                <h2>{pageTitle}</h2>
                <p>{pageDescription}</p>
              </div>
              <div className="spacious-actions">
                {activeTab === 'lessons' && <button className="teacher-primary" onClick={openCreate}><Plus size={16} /> Add a lesson</button>}
                {activeTab === 'live' && <button className="teacher-primary spacious-meet-cta" onClick={openLiveForm}><Link2 size={15} /> Add Google Meet link</button>}
              </div>
            </div>

            {activeTab === 'overview' && (
              <OverviewPanel
                lessons={lessons}
                publishedCount={publishedCount}
                onViewStudent={previewStudentSide}
                onGoLessons={() => goToTab('lessons')}
                onGoLive={openLiveForm}
                onEdit={openEdit}
                onToggle={togglePublish}
                onRemove={removeLesson}
              />
            )}
            {activeTab === 'lessons' && (
              <LessonsPanel
                lessons={filteredLessons}
                total={lessons.length}
                publishedTotal={publishedCount}
                draftTotal={lessons.length - publishedCount}
                filter={filter}
                query={query}
                reverse={reverse}
                setQuery={setQuery}
                setFilter={setFilter}
                setReverse={setReverse}
                onEdit={openEdit}
                onToggle={togglePublish}
                onRemove={removeLesson}
                onCreate={openCreate}
              />
            )}
            {activeTab === 'live' && (
              <section className="spacious-live-page" ref={liveWorkspaceRef}>
                <div className="spacious-live-intro">
                  <div className="spacious-live-icon"><CalendarDays size={20} /></div>
                  <div><span className="teacher-eyebrow">STUDENT DASHBOARD LINK</span><h3>Schedule the next gathering</h3><p>Add a Google Meet link, choose a time, and share joining details with your students.</p></div>
                  <div className="spacious-meet-mark"><span>MEET LINK</span><strong>One place to schedule<br />and share</strong></div>
                </div>
                <LiveSessionManager request={request} onNotice={flash} />
              </section>
            )}

            <footer className="teacher-footer spacious-footer"><span>AL-RAAJIH INSTITUTE</span><i /> TEACHING WITH CARE, LEARNING WITH PURPOSE <span className="teacher-footer-right">TEACHER STUDIO · 2025</span></footer>
          </div>
        </div>
      </section>

      {dialog && (
        <div className="teacher-modal-backdrop" onMouseDown={(event) => { if (!busy && event.target === event.currentTarget) setDialog(false); }}>
          <section className="teacher-modal" role="dialog" aria-modal="true" aria-labelledby="spacious-lesson-dialog" onKeyDown={(event) => { if (event.key === 'Escape' && !busy) setDialog(false); }}>
            <fieldset disabled={busy} className="spacious-modal-fieldset">
              <div className="teacher-modal-head"><div><span className="teacher-eyebrow">{editing ? 'REFINE YOUR COURSE' : 'ADD TO YOUR COURSE'}</span><h2 id="spacious-lesson-dialog">{editing ? 'Edit lesson' : 'A new lesson.'}</h2><p>Share a clear, considered step in the learning journey.</p></div><button className="teacher-icon" onClick={() => setDialog(false)} aria-label="Close dialog"><X size={18} /></button></div>
              <label className="teacher-field">Lesson title<input autoFocus placeholder="e.g. The four clear openings" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
              <div className="teacher-field-row"><label className="teacher-field">Course unit<select value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })}>{units.map((unit) => <option key={unit}>{unit}</option>)}</select></label><label className="teacher-field">Length <span className="teacher-optional">OPTIONAL</span><input placeholder="18:36" value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} /></label></div>
              <label className="teacher-field">YouTube video link <span className="teacher-optional">PUBLIC OR UNLISTED</span><span className="teacher-link-input"><Youtube size={18} /><input placeholder="https://youtube.com/watch?v=…" value={form.url} onChange={(event) => setForm({ ...form, url: event.target.value })} /><Link2 size={15} /></span></label>
              <div className="teacher-upload-note"><CheckCircle2 size={17} /><span><strong>Paste a YouTube link to add your lesson video.</strong><small>Students can watch it from their course lesson page.</small></span></div>
              {saveError && <p role="alert" className="teacher-error">{saveError}</p>}
              <div className="teacher-modal-foot"><button className="teacher-cancel" onClick={() => setDialog(false)}>Cancel</button><button className="teacher-save-draft" onClick={() => void saveLesson(false)}>Save draft</button><button className="teacher-primary" onClick={() => void saveLesson(true)} disabled={!form.title.trim()}><Check size={15} /> Publish lesson</button></div>
            </fieldset>
          </section>
        </div>
      )}
      {inviteDialog && (
        <div className="teacher-modal-backdrop" onMouseDown={(event) => { if (!inviteBusy && event.target === event.currentTarget) setInviteDialog(false); }}>
          <section className="teacher-modal teacher-invite-modal" role="dialog" aria-modal="true" aria-labelledby="spacious-invite-title">
            <form onSubmit={inviteTeacher}>
              <fieldset disabled={inviteBusy} className="spacious-modal-fieldset">
                <div className="teacher-modal-head"><div><span className="teacher-eyebrow">GROW THE TEACHING TEAM</span><h2 id="spacious-invite-title">Invite a teacher.</h2><p>We’ll email them a secure link to join this course as a teacher.</p></div><button type="button" className="teacher-icon" onClick={() => setInviteDialog(false)} aria-label="Close dialog"><X size={18} /></button></div>
                <label className="teacher-field" htmlFor="spacious-invite-email">Teacher’s email<input id="spacious-invite-email" type="email" autoComplete="email" autoFocus required maxLength={254} placeholder="name@example.com" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} /></label>
                {inviteError && <p role="alert" className="teacher-error">{inviteError}</p>}
                <div className="teacher-modal-foot"><button type="button" className="teacher-cancel" onClick={() => setInviteDialog(false)}>Cancel</button><button className="teacher-primary" type="submit" disabled={inviteBusy || !inviteEmail.trim()}><UserPlus size={14} /> {inviteBusy ? 'Sending invitation…' : 'Send invitation'}</button></div>
              </fieldset>
            </form>
          </section>
        </div>
      )}
      {notice && <div className="teacher-toast"><CheckCircle2 size={16} />{notice}</div>}
    </main>
  );
}

function NavItem({ icon, label, count, active, onClick }: { icon: ReactNode; label: string; count?: number; active: boolean; onClick: () => void }) {
  return <button className={`teacher-nav-item ${active ? 'is-active' : ''}`} onClick={onClick}>{icon}{label}{count !== undefined && <span className="teacher-nav-count">{count}</span>}</button>;
}

function OverviewPanel({ lessons, publishedCount, onViewStudent, onGoLessons, onGoLive, onEdit, onToggle, onRemove }: {
  lessons: Lesson[];
  publishedCount: number;
  onViewStudent: () => void;
  onGoLessons: () => void;
  onGoLive: () => void;
  onEdit: (lesson: Lesson) => void;
  onToggle: (lesson: Lesson) => void;
  onRemove: (lesson: Lesson) => void;
}) {
  return (
    <>
      <section className="spacious-course-intro">
        <div className="spacious-course-art">
          <span className="spacious-arc spacious-arc-one" /><span className="spacious-arc spacious-arc-two" />
          <small>GUIDED STUDY IN TAJWEED</small>
          <strong lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</strong>
          <span className="spacious-art-rule" />
          <span className="spacious-art-sub">A CLASSICAL POEM · FOUR UNITS</span>
        </div>
        <div className="spacious-course-copy">
          <span className="teacher-eyebrow">YOUR FEATURED COURSE</span>
          <h3>Tuhfatul Atfaal</h3>
          <p>Help students find their footing in the foundations of tajweed, one clear lesson at a time.</p>
          <div className="spacious-course-copy-foot"><span><CheckCircle2 size={15} /> Published course</span><button onClick={onViewStudent}>Student view <ArrowUpRight size={14} /></button></div>
        </div>
      </section>
      <section className="spacious-overview-lower">
        <div className="spacious-primary-column">
          <div className="teacher-section-heading spacious-section-heading"><div><span className="teacher-eyebrow">A CLEAR VIEW OF YOUR COURSE</span><h3>At a glance</h3></div><button className="teacher-text-button" onClick={onGoLessons}>Manage lessons <ChevronRight size={14} /></button></div>
          <div className="spacious-stats">
            <div className="spacious-stat"><span className="spacious-stat-top"><FileVideo2 size={16} /> COURSE CONTENT</span><strong>{String(lessons.length).padStart(2, '0')}</strong><small>Lessons across {units.length} units</small></div>
            <div className="spacious-stat"><span className="spacious-stat-top"><Eye size={16} /> STUDENT VIEW</span><strong>{String(publishedCount).padStart(2, '0')}</strong><small>Published and ready to learn</small></div>
          </div>
          <section className="spacious-recent">
            <div className="teacher-section-heading spacious-section-heading"><div><span className="teacher-eyebrow">RECENTLY TOUCHED</span><h3>Lessons in progress</h3></div><button className="teacher-text-button" onClick={onGoLessons}>See all lessons <ArrowRight size={14} /></button></div>
            <LessonTable lessons={lessons.slice(0, 3)} onEdit={onEdit} onToggle={onToggle} onRemove={onRemove} />
          </section>
        </div>
        <aside className="spacious-aside">
          <div className="spacious-next-step">
            <span className="spacious-side-label">A GOOD NEXT STEP</span>
            <span className="spacious-step-mark"><Sparkles size={17} /></span>
            <h3>Make space to meet.</h3>
            <p>Share a Google Meet link and a class time in one simple step.</p>
            <button onClick={onGoLive}>Schedule a live class <ArrowRight size={14} /></button>
          </div>
          <div className="spacious-live-preview">
            <div className="spacious-live-preview-top"><span className="teacher-eyebrow">LIVE CLASSES</span><Radio size={16} /></div>
            <strong>A class can be more than a link.</strong>
            <p>Add a joining link, student note, and access instructions together.</p>
            <button onClick={onGoLive}>Manage live classes <ChevronRight size={14} /></button>
          </div>
          <div className="spacious-published-note"><ShieldCheck size={17} /><p><strong>Only published lessons appear to students.</strong><br />Drafts remain here for you to refine.</p></div>
        </aside>
      </section>
      <div className="spacious-tip"><span><Sparkles size={16} /></span><p><strong>A note on lesson videos</strong><br />Add an unlisted or public YouTube link. Once published, students will see it inside their lesson.</p><button onClick={onGoLessons}>Explore lesson library <ChevronRight size={14} /></button></div>
    </>
  );
}

function LessonsPanel({ lessons, total, publishedTotal, draftTotal, filter, query, reverse, setQuery, setFilter, setReverse, onEdit, onToggle, onRemove, onCreate }: {
  lessons: Lesson[];
  total: number;
  publishedTotal: number;
  draftTotal: number;
  filter: 'All lessons' | 'Published' | 'Draft';
  query: string;
  reverse: boolean;
  setQuery: (query: string) => void;
  setFilter: (filter: 'All lessons' | 'Published' | 'Draft') => void;
  setReverse: (reverse: boolean) => void;
  onEdit: (lesson: Lesson) => void;
  onToggle: (lesson: Lesson) => void;
  onRemove: (lesson: Lesson) => void;
  onCreate: () => void;
}) {
  return (
    <section className="spacious-library">
      <div className="spacious-library-head">
        <div><span className="teacher-eyebrow">COURSE CONTENT</span><h3>Lesson library <span>{total}</span></h3><p>Keep every lesson in its place and make publishing status clear.</p></div>
        <label className="teacher-search spacious-search"><Search size={15} /><input aria-label="Search lessons" placeholder="Find a lesson" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>⌘ K</kbd></label>
      </div>
      <div className="spacious-library-controls">
        <div className="teacher-filters">{(['All lessons', 'Published', 'Draft'] as const).map((option) => <button key={option} className={`teacher-filter ${filter === option ? 'is-selected' : ''}`} onClick={() => setFilter(option)}>{option}<span>{option === 'All lessons' ? total : option === 'Published' ? publishedTotal : draftTotal}</span></button>)}</div>
        <button className="teacher-sort" onClick={() => setReverse(!reverse)}>{reverse ? 'Oldest edited' : 'Recently edited'} <ChevronDown size={13} /></button>
      </div>
      <LessonTable lessons={lessons} onEdit={onEdit} onToggle={onToggle} onRemove={onRemove} emptyQuery={query} />
      <div className="spacious-library-bottom"><div className="spacious-published-note"><ShieldCheck size={17} /><span><strong>Only published lessons are visible to students.</strong> Drafts are yours to refine in the meantime.</span></div><button className="teacher-primary" onClick={onCreate}><Plus size={15} /> Add a lesson</button></div>
    </section>
  );
}

function LessonTable({ lessons, onEdit, onToggle, onRemove, emptyQuery = '' }: {
  lessons: Lesson[];
  onEdit: (lesson: Lesson) => void;
  onToggle: (lesson: Lesson) => void;
  onRemove: (lesson: Lesson) => void;
  emptyQuery?: string;
}) {
  if (!lessons.length) return <div className="teacher-empty spacious-empty"><div><FileVideo2 size={20} /></div><strong>{emptyQuery ? 'No lessons found' : 'Your lesson space is ready.'}</strong><p>{emptyQuery ? `Nothing matches “${emptyQuery}”. Try another title.` : 'Add a lesson when you’re ready to begin.'}</p></div>;
  return (
    <div className="teacher-table spacious-table">
      <div className="teacher-table-head"><span>LESSON</span><span>COURSE UNIT</span><span>STATUS</span><span>LAST EDITED</span><span aria-label="Actions" /></div>
      {lessons.map((lesson) => (
        <article className="teacher-table-row" key={lesson.id}>
          <div className="teacher-lesson-name"><span className={`teacher-row-icon ${lesson.status === 'Published' ? 'is-live' : ''}`}>{lesson.status === 'Published' ? <Play size={13} fill="currentColor" /> : <FileVideo2 size={15} />}</span><span><strong>{lesson.title}</strong><small><Clock3 size={11} /> {lesson.duration || 'Length not set'} <i /> <span className={lesson.url ? 'teacher-youtube-ready' : ''}>{lesson.url ? 'YouTube added' : 'No video link yet'}</span></small></span></div>
          <div className="teacher-unit-cell">{lesson.unit}</div>
          <div><button className={`teacher-status ${lesson.status === 'Published' ? 'is-published' : ''}`} onClick={() => onToggle(lesson)}><span />{lesson.status}</button></div>
          <div className="teacher-edited">{new Date(lesson.updated).toLocaleDateString()}</div>
          <div className="teacher-row-actions"><button aria-label={`Edit ${lesson.title}`} title="Edit lesson" onClick={() => onEdit(lesson)}><Edit3 size={14} /></button><button aria-label={`Remove ${lesson.title}`} title="Remove lesson" onClick={() => onRemove(lesson)}><Trash2 size={14} /></button></div>
        </article>
      ))}
    </div>
  );
}

