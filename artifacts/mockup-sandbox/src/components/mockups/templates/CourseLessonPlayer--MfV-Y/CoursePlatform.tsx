import { useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowUpRight, BookOpen, Check, CheckCircle2,
  ChevronDown, ChevronRight, CircleHelp, Clock3, Edit3, ExternalLink, Eye,
  FileVideo2, Link2, Menu, MoreHorizontal, Play, Plus, Search, Settings2,
  ShieldCheck, Sparkles, Trash2, UploadCloud, X, Youtube
} from 'lucide-react';
import './CoursePlatform.css';

type Lesson = { id: number; title: string; unit: string; duration: string; url: string; status: 'Published' | 'Draft'; updated: string };

const seedLessons: Lesson[] = [
  { id: 1, title: 'A welcome to the poem', unit: 'Begin here', duration: '06:42', url: 'https://youtu.be/7YVxV2sX1Qs', status: 'Published', updated: 'Today, 9:12 am' },
  { id: 2, title: 'The four clear openings', unit: 'Nūn sākinah & tanwīn', duration: '18:36', url: 'https://youtu.be/k6nR5Wm3D8A', status: 'Published', updated: 'Yesterday' },
  { id: 3, title: 'Idghām — joining the sound', unit: 'Nūn sākinah & tanwīn', duration: '21:04', url: 'https://youtu.be/3AxvP7nWk2M', status: 'Draft', updated: 'Edited 2 days ago' },
  { id: 4, title: 'Three familiar companions', unit: 'Mīm sākinah', duration: '16:52', url: '', status: 'Draft', updated: 'Not uploaded' },
];

const units = ['Begin here', 'Nūn sākinah & tanwīn', 'Mīm sākinah', 'Madd & completion'];

export default function CoursePlatform() {
  const [lessons, setLessons] = useState(seedLessons);
  const [active, setActive] = useState<'overview' | 'lessons'>('overview');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'All lessons' | 'Published' | 'Draft'>('All lessons');
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<Lesson | null>(null);
  const [notice, setNotice] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [form, setForm] = useState({ title: '', unit: units[1], url: '', duration: '' });

  const filtered = useMemo(() => lessons.filter(item =>
    (filter === 'All lessons' || item.status === filter) &&
    `${item.title} ${item.unit}`.toLowerCase().includes(query.toLowerCase())
  ), [lessons, filter, query]);
  const publishedCount = lessons.filter(item => item.status === 'Published').length;

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', unit: units[1], url: '', duration: '' });
    setDialog(true);
  };
  const openEdit = (lesson: Lesson) => {
    setEditing(lesson);
    setForm({ title: lesson.title, unit: lesson.unit, url: lesson.url, duration: lesson.duration });
    setDialog(true);
  };
  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2800);
  };
  const saveLesson = (publish: boolean) => {
    if (!form.title.trim()) return;
    const status = publish ? 'Published' : 'Draft';
    if (editing) {
      setLessons(current => current.map(item => item.id === editing.id ? {
        ...item, title: form.title.trim(), unit: form.unit, url: form.url.trim(), duration: form.duration || '—', status, updated: 'Just now'
      } : item));
    } else {
      setLessons(current => [...current, {
        id: Date.now(), title: form.title.trim(), unit: form.unit, url: form.url.trim(),
        duration: form.duration || '—', status, updated: 'Just now'
      }]);
    }
    setDialog(false);
    setActive('lessons');
    flash(publish ? 'Lesson published to your students.' : 'Draft saved. Pick up where you left off.');
  };
  const removeLesson = (lesson: Lesson) => {
    if (window.confirm(`Remove “${lesson.title}” from this course?`)) {
      setLessons(current => current.filter(item => item.id !== lesson.id));
      flash('Lesson removed from your course.');
    }
  };
  const togglePublish = (lesson: Lesson) => {
    const status = lesson.status === 'Published' ? 'Draft' : 'Published';
    setLessons(current => current.map(item => item.id === lesson.id ? { ...item, status, updated: 'Just now' } : item));
    flash(status === 'Published' ? 'Lesson is now visible to students.' : 'Lesson moved back to drafts.');
  };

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
          <button className={active === 'overview' ? 'teacher-nav-item is-active' : 'teacher-nav-item'} onClick={() => { setActive('overview'); setMobileMenu(false); }}><BookOpen size={16} /> Course overview</button>
          <button className={active === 'lessons' ? 'teacher-nav-item is-active' : 'teacher-nav-item'} onClick={() => { setActive('lessons'); setMobileMenu(false); }}><FileVideo2 size={16} /> Lessons <span className="teacher-nav-count">{lessons.length}</span></button>
          <span className="teacher-nav-label teacher-nav-label--second">COURSE LINKS</span>
          <button className="teacher-nav-item" onClick={() => flash('Student preview is ready to open in a new window.')}><Eye size={16} /> Student preview <ExternalLink size={13} className="teacher-nav-end" /></button>
          <button className="teacher-nav-item" onClick={() => flash('Course settings are up to date.')}><Settings2 size={16} /> Course settings</button>
        </nav>
        <div className="teacher-sidebar-bottom">
          <div className="teacher-help"><CircleHelp size={15} /><span><strong>Need a hand?</strong><small>Visit the teacher guide</small></span><ChevronRight size={14} /></div>
          <div className="teacher-profile"><div className="teacher-avatar">IB</div><span><strong>Ustadh Ibrahim</strong><small>Course instructor</small></span><MoreHorizontal size={17} /></div>
        </div>
      </aside>
      {mobileMenu && <button className="teacher-scrim" onClick={() => setMobileMenu(false)} aria-label="Close menu" />}
      <section className="teacher-main">
        <header className="teacher-topbar">
          <div className="teacher-crumb"><button className="teacher-icon teacher-menu-button" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={18} /></button><span>My courses</span><ChevronRight size={13} /><strong>Tuhfatul Atfaal</strong></div>
          <div className="teacher-top-actions"><span className="teacher-save-state"><span /> All changes saved</span><button className="teacher-icon" aria-label="Help" onClick={() => flash('Teacher support is here to help.')}><CircleHelp size={17} /></button><div className="teacher-avatar teacher-avatar--small">IB</div></div>
        </header>
        <div className="teacher-scroll">
          <div className="teacher-content">
            <div className="teacher-page-head">
              <div><div className="teacher-overline"><span>COURSE MANAGEMENT</span><i /> INSTRUCTOR VIEW</div><h2>{active === 'overview' ? 'As-salāmu ʿalaykum, Ustadh.' : 'Your course lessons.'}</h2><p>{active === 'overview' ? 'A thoughtful course begins with a clear next step.' : 'Shape each lesson, then share it with your students.'}</p></div>
              <button className="teacher-primary" onClick={openCreate}><Plus size={16} /> Add a lesson</button>
            </div>
            <div className="teacher-course-banner">
              <div className="teacher-banner-art"><div className="banner-orbit banner-orbit-one" /><div className="banner-orbit banner-orbit-two" /><span>تُحْفَةُ الأَطْفَال</span><small>A GUIDED STUDY IN TAJWEED</small></div>
              <div className="teacher-banner-copy"><span className="teacher-eyebrow">YOUR FEATURED COURSE</span><h3>Tuhfatul Atfaal</h3><p>Help students find their footing in the foundations of tajweed, one clear lesson at a time.</p><div className="teacher-banner-footer"><span><CheckCircle2 size={14} /> Published course</span><button onClick={() => flash('Student-facing course preview opened.')}>View student side <ArrowUpRight size={14} /></button></div></div>
            </div>
            {active === 'overview' ? <>
              <div className="teacher-section-heading"><div><span className="teacher-eyebrow">A CLEAR VIEW OF YOUR COURSE</span><h3>At a glance</h3></div><button className="teacher-text-button" onClick={() => setActive('lessons')}>Manage lessons <ChevronRight size={14} /></button></div>
              <div className="teacher-stats">
                <div className="teacher-stat"><span className="teacher-stat-icon"><FileVideo2 size={17} /></span><span className="teacher-stat-label">TOTAL LESSONS</span><strong>{lessons.length.toString().padStart(2, '0')}</strong><small>Across {units.length} course units</small></div>
                <div className="teacher-stat"><span className="teacher-stat-icon teacher-stat-icon--olive"><Eye size={17} /></span><span className="teacher-stat-label">LIVE FOR STUDENTS</span><strong>{publishedCount.toString().padStart(2, '0')}</strong><small>Visible in the learning space</small></div>
                <div className="teacher-stat teacher-stat--accent"><span className="teacher-stat-icon teacher-stat-icon--gold"><Sparkles size={17} /></span><span className="teacher-stat-label">NEXT GOOD STEP</span><strong className="teacher-stat-word">Add a video</strong><small>Keep your course moving forward</small></div>
              </div>
              <section className="teacher-recent">
                <div className="teacher-section-heading teacher-section-heading--recent"><div><span className="teacher-eyebrow">RECENTLY TOUCHED</span><h3>Lessons in progress</h3></div><button className="teacher-text-button" onClick={() => setActive('lessons')}>See all lessons <ChevronRight size={14} /></button></div>
                <LessonTable lessons={lessons.slice(0, 3)} onEdit={openEdit} onToggle={togglePublish} onRemove={removeLesson} />
              </section>
              <div className="teacher-tip"><span className="teacher-tip-mark"><Sparkles size={16} /></span><p><strong>A note on lesson videos</strong><br />Add an unlisted or public YouTube link. Once published, students will see it right inside their lesson.</p><button onClick={openCreate}>Add your first video <ChevronRight size={14} /></button></div>
            </> : <>
              <div className="teacher-list-toolbar"><div><span className="teacher-eyebrow">COURSE CONTENT</span><h3>Lesson library <span>{lessons.length}</span></h3></div><label className="teacher-search"><Search size={15} /><input aria-label="Search lessons" placeholder="Find a lesson" value={query} onChange={event => setQuery(event.target.value)} /><kbd>⌘ K</kbd></label></div>
              <div className="teacher-filter-row"><div className="teacher-filters">{(['All lessons', 'Published', 'Draft'] as const).map(option => <button key={option} className={filter === option ? 'teacher-filter is-selected' : 'teacher-filter'} onClick={() => setFilter(option)}>{option}<span>{option === 'All lessons' ? lessons.length : lessons.filter(item => item.status === option).length}</span></button>)}</div><button className="teacher-sort" onClick={() => setLessons(current => [...current].reverse())}>Recently edited <ChevronDown size={13} /></button></div>
              <LessonTable lessons={filtered} onEdit={openEdit} onToggle={togglePublish} onRemove={removeLesson} emptyQuery={query} />
              <div className="teacher-student-note"><ShieldCheck size={16} /><span><strong>Only published lessons are visible to students.</strong> Drafts are yours to refine in the meantime.</span></div>
            </>}
            <footer className="teacher-footer"><span>AL-RAAJIH INSTITUTE</span><i /> TEACHING WITH CARE, LEARNING WITH PURPOSE <span className="teacher-footer-right">TEACHER STUDIO · 2025</span></footer>
          </div>
        </div>
      </section>

      {dialog && <div className="teacher-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setDialog(false); }}><section className="teacher-modal" role="dialog" aria-modal="true" aria-labelledby="lesson-dialog-title">
        <div className="teacher-modal-head"><div><span className="teacher-eyebrow">{editing ? 'REFINE YOUR COURSE' : 'ADD TO YOUR COURSE'}</span><h2 id="lesson-dialog-title">{editing ? 'Edit lesson' : 'A new lesson.'}</h2><p>Share a clear, considered step in the learning journey.</p></div><button className="teacher-icon" onClick={() => setDialog(false)} aria-label="Close dialog"><X size={18} /></button></div>
        <label className="teacher-field">Lesson title<input autoFocus placeholder="e.g. The four clear openings" value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label>
        <div className="teacher-field-row"><label className="teacher-field">Course unit<select value={form.unit} onChange={event => setForm({ ...form, unit: event.target.value })}>{units.map(unit => <option key={unit}>{unit}</option>)}</select></label><label className="teacher-field">Length <span className="teacher-optional">OPTIONAL</span><input placeholder="18:36" value={form.duration} onChange={event => setForm({ ...form, duration: event.target.value })} /></label></div>
        <label className="teacher-field">YouTube video link<span className="teacher-optional">PUBLIC OR UNLISTED</span><div className="teacher-link-input"><Youtube size={18} /><input placeholder="https://youtube.com/watch?v=…" value={form.url} onChange={event => setForm({ ...form, url: event.target.value })} /><Link2 size={15} /></div></label>
        <div className="teacher-upload-note"><UploadCloud size={17} /><span><strong>Paste a YouTube link to add your lesson video.</strong><small>Students can watch it from their course lesson page.</small></span></div>
        <div className="teacher-modal-foot"><button className="teacher-cancel" onClick={() => setDialog(false)}>Cancel</button><button className="teacher-save-draft" onClick={() => saveLesson(false)}>Save draft</button><button className="teacher-primary" onClick={() => saveLesson(true)} disabled={!form.title.trim()}><Check size={15} /> Publish lesson</button></div>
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
      <div className="teacher-edited">{lesson.updated}</div>
      <div className="teacher-row-actions"><button aria-label={`Edit ${lesson.title}`} title="Edit lesson" onClick={() => onEdit(lesson)}><Edit3 size={14} /></button><button aria-label={`Remove ${lesson.title}`} title="Remove lesson" onClick={() => onRemove(lesson)}><Trash2 size={14} /></button></div>
    </article>)}
  </div>;
}