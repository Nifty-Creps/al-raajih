import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useCourseLessons, type SavedLesson } from '@/hooks/use-course-lessons';
import { useAppAuth } from '@/hooks/auth-context';
import type { TeacherInvitationReceipt } from '@workspace/api-client-react';
import LiveSessionManager from './LiveSessionManager';
import {
  ArrowLeft, ArrowUpRight, BookOpen, CalendarDays, Check, CheckCircle2,
  ChevronDown, ChevronRight, CircleHelp, Clock3, Edit3, ExternalLink, Eye,
  FileVideo2, Link2, LogOut, Menu, MoreHorizontal, Play, Plus, Search,
  ShieldCheck, Sparkles, Trash2, UploadCloud, UserPlus, X, Youtube
} from 'lucide-react';
import './CoursePlatform.css';

type Lesson = SavedLesson;

const units = ['Begin here', 'Nūn sākinah & tanwīn', 'Mīm sākinah', 'Madd & completion'];

export default function CoursePlatform() {
  const { data: lessons = [], isLoading, error, request, refetch } = useCourseLessons(true);
  const { user, signOut } = useAppAuth();
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [reverse, setReverse] = useState(false);
  const studentPreview = () => window.open(`${import.meta.env.BASE_URL}learn`, '_blank', 'noopener,noreferrer');
  const [active, setActive] = useState<'overview' | 'lessons' | 'live'>('overview');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'All lessons' | 'Published' | 'Draft'>('All lessons');
  const [dialog, setDialog] = useState(false);
  const [inviteDialog, setInviteDialog] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteBusy, setInviteBusy] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const [editing, setEditing] = useState<Lesson | null>(null);
  const [notice, setNotice] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [openLiveClassOnEntry, setOpenLiveClassOnEntry] = useState(false);
  const [form, setForm] = useState({ title: '', unit: units[1], url: '', duration: '' });

  useEffect(() => {
    if (active === 'live' && openLiveClassOnEntry) setOpenLiveClassOnEntry(false);
  }, [active, openLiveClassOnEntry]);

  const filtered = useMemo(() => lessons.filter(item =>
    (filter === 'All lessons' || item.status === filter) &&
    `${item.title} ${item.unit}`.toLowerCase().includes(query.toLowerCase())
  ).sort((a, b) => reverse ? Date.parse(a.updated) - Date.parse(b.updated) : Date.parse(b.updated) - Date.parse(a.updated)), [lessons, filter, query, reverse]);
  const publishedCount = lessons.filter(item => item.status === 'Published').length;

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
  const openInvite = () => {
    setInviteError('');
    setInviteEmail('');
    setInviteDialog(true);
    setMobileMenu(false);
  };
  const openLiveClassSetup = () => {
    setOpenLiveClassOnEntry(true);
    setActive('live');
  };
  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2800);
  };
  const mutate = async (path: string, method: string, body?: unknown) => {
    if (busy) return false;
    setBusy(true);
    setSaveError('');
    try {
      await request(path, method, body);
      await refetch();
      return true;
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save changes.');
      return false;
    } finally { setBusy(false); }
  };
  const saveLesson = async (publish: boolean) => {
    if (!form.title.trim()) return;
    const status = publish ? 'Published' : 'Draft';
    if (!await mutate(editing ? `teacher/lessons/${editing.id}` : 'teacher/lessons', editing ? 'PUT' : 'POST', { ...form, status })) return;
    setDialog(false);
    setActive('lessons');
    flash(publish ? 'Lesson published to your students.' : 'Draft saved. Pick up where you left off.');
  };
  const inviteTeacher = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inviteBusy) return;
    setInviteBusy(true);
    setInviteError('');
    try {
      const receipt = await request<TeacherInvitationReceipt>(
        'teacher/invitations',
        'POST',
        { email: inviteEmail.trim() },
      );
      setInviteDialog(false);
      setInviteEmail('');
      flash(`Invitation sent to ${receipt.email}.`);
    } catch (error) {
      setInviteError(error instanceof Error ? error.message : 'Could not send the invitation. Please try again.');
    } finally {
      setInviteBusy(false);
    }
  };
  const removeLesson = async (lesson: Lesson) => {
    if (window.confirm(`Remove “${lesson.title}” from this course?`)) {
      if (!await mutate(`teacher/lessons/${lesson.id}`, 'DELETE')) return;
      flash('Lesson removed from your course.');
    }
  };
  const togglePublish = async (lesson: Lesson) => {
    const status = lesson.status === 'Published' ? 'Draft' : 'Published';
    if (!await mutate(`teacher/lessons/${lesson.id}`, 'PUT', { title: lesson.title, unit: lesson.unit, duration: lesson.duration, url: lesson.url, status })) return;
    flash(status === 'Published' ? 'Lesson is now visible to students.' : 'Lesson moved back to drafts.');
  };

  if (isLoading) return <div className="course-auth-loading">Opening your teacher studio…</div>;
  if (error) return <div className="course-auth-loading"><h1>Teacher studio</h1><p role="alert">{error.message}</p><a href={`${import.meta.env.BASE_URL}learn`}>Return to your study space</a></div>;
  return (
    <main className="teacher-portal">
      <aside className={`teacher-sidebar ${mobileMenu ? 'teacher-sidebar--open' : ''}`}>
        <div className="teacher-brand">
          <div className="teacher-brand-seal">A</div>
          <div><strong>Al-Raajih Institute</strong><span>TEACHER STUDIO</span></div>
          <button className="teacher-icon teacher-mobile-close" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={17} /></button>
        </div>
        <button className="teacher-back"><ArrowLeft size={14} /> Back to institute</button>
        <div className="teacher-course-card">
          <span className="teacher-eyebrow">YOUR COURSE</span>
          <h1>Tuhfatul<br /><em>Atfaal.</em></h1>
          <p>A considered reading of the celebrated poem.</p>
          <div className="teacher-course-meta"><span><BookOpen size={13} /> 4 units</span><i /><span>{lessons.length} lessons</span></div>
        </div>
        <nav className="teacher-nav" aria-label="Teacher workspace">
          <span className="teacher-nav-label">WORKSPACE</span>
          <button aria-current={active === 'overview' ? 'page' : undefined} className={active === 'overview' ? 'teacher-nav-item is-active' : 'teacher-nav-item'} onClick={() => { setActive('overview'); setMobileMenu(false); }}><BookOpen size={16} /> Course overview</button>
          <button aria-current={active === 'lessons' ? 'page' : undefined} className={active === 'lessons' ? 'teacher-nav-item is-active' : 'teacher-nav-item'} onClick={() => { setActive('lessons'); setMobileMenu(false); }}><FileVideo2 size={16} /> Lessons <span className="teacher-nav-count">{lessons.length}</span></button>
          <button aria-current={active === 'live' ? 'page' : undefined} className={active === 'live' ? 'teacher-nav-item is-active' : 'teacher-nav-item'} onClick={() => { setActive('live'); setMobileMenu(false); }}><CalendarDays size={16} /> Live classes</button>
          <span className="teacher-nav-label teacher-nav-label--second">COURSE & TEAM</span>
          <button className="teacher-nav-item" onClick={studentPreview}><Eye size={16} /> Student preview <ExternalLink size={13} className="teacher-nav-end" /></button>
          <button className="teacher-nav-item" onClick={openInvite}><UserPlus size={16} /> Invite a teacher</button>
          <button className="teacher-nav-item" onClick={() => void signOut()}><LogOut size={16} /> Sign out</button>
        </nav>
        <div className="teacher-sidebar-bottom">
          <div className="teacher-help"><CircleHelp size={15} /><span><strong>Adding videos</strong><small>Use public or unlisted YouTube links</small></span></div>
          <div className="teacher-profile"><div className="teacher-avatar">{user?.fullName.slice(0, 1) || 'T'}</div><span><strong>{user?.fullName || 'Course teacher'}</strong><small>Course instructor</small></span><MoreHorizontal size={17} /></div>
        </div>
      </aside>
      {mobileMenu && <button className="teacher-scrim" onClick={() => setMobileMenu(false)} aria-label="Close menu" />}
      <section className="teacher-main">
        <header className="teacher-topbar">
          <div className="teacher-crumb"><button className="teacher-icon teacher-menu-button" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={18} /></button><span>My courses</span><ChevronRight size={13} /><strong>Tuhfatul Atfaal</strong></div>
          <div className="teacher-top-actions"><span className="teacher-save-state"><span /> {busy ? 'Saving…' : saveError ? 'Changes not saved' : 'All changes saved'}</span><div className="teacher-avatar teacher-avatar--small">{user?.fullName.slice(0, 1) || 'T'}</div></div>
        </header>
        <div className="teacher-scroll">
          <div className="teacher-content">
            {saveError && <p role="alert" className="teacher-error">{saveError}</p>}
            <div className="teacher-page-head">
              <div>
                <div className="teacher-overline"><span>COURSE MANAGEMENT</span><i /> INSTRUCTOR VIEW</div>
                <h2>{active === 'overview' ? 'As-salāmu ʿalaykum, Ustadh.' : active === 'lessons' ? 'Your course lessons.' : 'Live classes.'}</h2>
               <p>{active === 'overview' ? 'A thoughtful course begins with a clear next step.' : active === 'lessons' ? 'Shape each lesson, then share it with your students.' : 'Schedule a Zoom or Google Meet class and share it with your students.'}</p>
              </div>
              {active === 'lessons' && <div className="teacher-page-actions"><button className="teacher-primary" onClick={openCreate}><Plus size={16} /> Add a lesson</button></div>}
            </div>
            {active === 'overview' && <div className="teacher-course-banner">
              <div className="teacher-banner-art"><div className="banner-orbit banner-orbit-one" /><div className="banner-orbit banner-orbit-two" /><span>تُحْفَةُ الأَطْفَال</span><small>A GUIDED STUDY IN TAJWEED</small></div>
              <div className="teacher-banner-copy"><span className="teacher-eyebrow">YOUR FEATURED COURSE</span><h3>Tuhfatul Atfaal</h3><p>Help students find their footing in the foundations of tajweed, one clear lesson at a time.</p><div className="teacher-banner-footer"><span><CheckCircle2 size={14} /> Published course</span><button onClick={studentPreview}>View student side <ArrowUpRight size={14} /></button></div></div>
            </div>}
            {active === 'overview' ? <>
              <div className="teacher-section-heading"><div><span className="teacher-eyebrow">A CLEAR VIEW OF YOUR COURSE</span><h3>At a glance</h3></div><button className="teacher-text-button" onClick={() => setActive('lessons')}>Manage lessons <ChevronRight size={14} /></button></div>
              <div className="teacher-stats">
                <div className="teacher-stat"><span className="teacher-stat-icon"><FileVideo2 size={17} /></span><span className="teacher-stat-label">TOTAL LESSONS</span><strong>{lessons.length.toString().padStart(2, '0')}</strong><small>Across {units.length} course units</small></div>
                <div className="teacher-stat"><span className="teacher-stat-icon teacher-stat-icon--olive"><Eye size={17} /></span><span className="teacher-stat-label">LIVE FOR STUDENTS</span><strong>{publishedCount.toString().padStart(2, '0')}</strong><small>Visible in the learning space</small></div>
              </div>
              <section className="teacher-overview-next">
                <span className="teacher-overview-next-icon"><Sparkles size={18} /></span>
                <div><span className="teacher-eyebrow">QUICK ACTIONS</span><h3>Keep the course moving</h3><p>Choose what you’d like to set up next.</p></div>
                <div className="teacher-overview-actions">
                  <button className="teacher-secondary" onClick={openCreate}><Plus size={15} /> Add a lesson</button>
                   <button className="teacher-primary" onClick={openLiveClassSetup}><CalendarDays size={15} /> Schedule a live class</button>
                </div>
              </section>
            </> : <>
              {active === 'lessons' ? <>
                <div className="teacher-list-toolbar"><div><span className="teacher-eyebrow">COURSE CONTENT</span><h3>Lesson library <span>{lessons.length}</span></h3></div><label className="teacher-search"><Search size={15} /><input aria-label="Search lessons" placeholder="Find a lesson" value={query} onChange={event => setQuery(event.target.value)} /><kbd>⌘ K</kbd></label></div>
                <div className="teacher-filter-row"><div className="teacher-filters">{(['All lessons', 'Published', 'Draft'] as const).map(option => <button key={option} className={filter === option ? 'teacher-filter is-selected' : 'teacher-filter'} onClick={() => setFilter(option)}>{option}<span>{option === 'All lessons' ? lessons.length : lessons.filter(item => item.status === option).length}</span></button>)}</div><button className="teacher-sort" onClick={() => setReverse(!reverse)}>{reverse ? 'Oldest edited' : 'Recently edited'} <ChevronDown size={13} /></button></div>
                <LessonTable lessons={filtered} onEdit={openEdit} onToggle={togglePublish} onRemove={removeLesson} emptyQuery={query} />
                <div className="teacher-student-note"><ShieldCheck size={16} /><span><strong>Only published lessons are visible to students.</strong> Drafts are yours to refine in the meantime.</span></div>
              </> : <LiveSessionManager onNotice={flash} openOnMount={openLiveClassOnEntry} />}
            </>}
            <footer className="teacher-footer"><span>AL-RAAJIH INSTITUTE</span><i /> TEACHING WITH CARE, LEARNING WITH PURPOSE <span className="teacher-footer-right">TEACHER STUDIO · 2025</span></footer>
          </div>
        </div>
      </section>

      {dialog && <div className="teacher-modal-backdrop" onMouseDown={event => { if (!busy && event.target === event.currentTarget) setDialog(false); }}><section className="teacher-modal" role="dialog" aria-modal="true" aria-labelledby="lesson-dialog-title" onKeyDown={event => { if (event.key === 'Escape' && !busy) setDialog(false); }}>
        <fieldset disabled={busy} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <div className="teacher-modal-head"><div><span className="teacher-eyebrow">{editing ? 'REFINE YOUR COURSE' : 'ADD TO YOUR COURSE'}</span><h2 id="lesson-dialog-title">{editing ? 'Edit lesson' : 'A new lesson.'}</h2><p>Share a clear, considered step in the learning journey.</p></div><button className="teacher-icon" onClick={() => setDialog(false)} aria-label="Close dialog"><X size={18} /></button></div>
        <label className="teacher-field">Lesson title<input autoFocus placeholder="e.g. The four clear openings" value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label>
        <div className="teacher-field-row"><label className="teacher-field">Course unit<select value={form.unit} onChange={event => setForm({ ...form, unit: event.target.value })}>{units.map(unit => <option key={unit}>{unit}</option>)}</select></label><label className="teacher-field">Length <span className="teacher-optional">OPTIONAL</span><input placeholder="18:36" value={form.duration} onChange={event => setForm({ ...form, duration: event.target.value })} /></label></div>
        <label className="teacher-field">YouTube video link<span className="teacher-optional">PUBLIC OR UNLISTED</span><div className="teacher-link-input"><Youtube size={18} /><input placeholder="https://youtube.com/watch?v=…" value={form.url} onChange={event => setForm({ ...form, url: event.target.value })} /><Link2 size={15} /></div></label>
        <div className="teacher-upload-note"><UploadCloud size={17} /><span><strong>Paste a YouTube link to add your lesson video.</strong><small>Students can watch it from their course lesson page.</small></span></div>
        {saveError && <p role="alert" className="teacher-error">{saveError}</p>}
        <div className="teacher-modal-foot"><button className="teacher-cancel" onClick={() => setDialog(false)}>Cancel</button><button className="teacher-save-draft" onClick={() => saveLesson(false)}>Save draft</button><button className="teacher-primary" onClick={() => saveLesson(true)} disabled={!form.title.trim()}><Check size={15} /> Publish lesson</button></div>
        </fieldset>
      </section></div>}
      {inviteDialog && <div className="teacher-modal-backdrop" onMouseDown={event => { if (!inviteBusy && event.target === event.currentTarget) setInviteDialog(false); }}><section className="teacher-modal teacher-invite-modal" role="dialog" aria-modal="true" aria-labelledby="teacher-invite-title" onKeyDown={event => { if (event.key === 'Escape' && !inviteBusy) setInviteDialog(false); }}>
        <form onSubmit={inviteTeacher}>
          <fieldset disabled={inviteBusy} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
            <div className="teacher-modal-head"><div><span className="teacher-eyebrow">GROW THE TEACHING TEAM</span><h2 id="teacher-invite-title">Invite a teacher.</h2><p>We’ll email them a secure link to join this course as a teacher.</p></div><button type="button" className="teacher-icon" onClick={() => setInviteDialog(false)} aria-label="Close dialog"><X size={18} /></button></div>
            <label className="teacher-field" htmlFor="teacher-invite-email">Teacher’s email<input id="teacher-invite-email" type="email" autoComplete="email" autoFocus required maxLength={254} placeholder="name@example.com" value={inviteEmail} onChange={event => setInviteEmail(event.target.value)} /></label>
            {inviteError && <p role="alert" className="teacher-error">{inviteError}</p>}
            <div className="teacher-modal-foot"><button type="button" className="teacher-cancel" onClick={() => setInviteDialog(false)}>Cancel</button><button className="teacher-primary" type="submit" disabled={inviteBusy || !inviteEmail.trim()}><UserPlus size={14} /> {inviteBusy ? 'Sending invitation…' : 'Send invitation'}</button></div>
          </fieldset>
        </form>
      </section></div>}
      {notice && <div className="teacher-toast"><CheckCircle2 size={16} />{notice}</div>}
    </main>
  );
}

function LessonTable({ lessons, onEdit, onToggle, onRemove, emptyQuery = '' }: {
  lessons: Lesson[];
  onEdit: (lesson: Lesson) => void;
  onToggle: (lesson: Lesson) => void;
  onRemove: (lesson: Lesson) => void;
  emptyQuery?: string;
}) {
  if (!lessons.length) return <div className="teacher-empty"><div><FileVideo2 size={20} /></div><strong>{emptyQuery ? 'No lessons found' : 'Your lesson space is ready.'}</strong><p>{emptyQuery ? `Nothing matches “${emptyQuery}”. Try another title.` : 'Add a lesson when you’re ready to begin.'}</p></div>;
  return <div className="teacher-table">
    <div className="teacher-table-head"><span>LESSON</span><span>COURSE UNIT</span><span>STATUS</span><span>LAST EDITED</span><span aria-label="Actions" /></div>
    {lessons.map((lesson, index) => <article className="teacher-table-row" key={lesson.id}>
      <div className="teacher-lesson-name"><span className={`teacher-row-icon ${lesson.status === 'Published' ? 'is-live' : ''}`}>{lesson.status === 'Published' ? <Play size={13} fill="currentColor" /> : <FileVideo2 size={15} />}</span><span><strong>{lesson.title}</strong><small><Clock3 size={11} /> {lesson.duration} <i /> <span className={lesson.url ? 'teacher-youtube-ready' : ''}>{lesson.url ? 'YouTube added' : 'No video link yet'}</span></small></span></div>
      <div className="teacher-unit-cell">{lesson.unit}</div>
      <div><button className={`teacher-status ${lesson.status === 'Published' ? 'is-published' : ''}`} onClick={() => onToggle(lesson)}><span />{lesson.status}</button></div>
      <div className="teacher-edited">{new Date(lesson.updated).toLocaleDateString()}</div>
      <div className="teacher-row-actions"><button aria-label={`Edit ${lesson.title}`} title="Edit lesson" onClick={() => onEdit(lesson)}><Edit3 size={14} /></button><button aria-label={`Remove ${lesson.title}`} title="Remove lesson" onClick={() => onRemove(lesson)}><Trash2 size={14} /></button></div>
    </article>)}
  </div>;
}