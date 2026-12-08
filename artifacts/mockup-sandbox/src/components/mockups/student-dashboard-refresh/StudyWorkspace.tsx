import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Bookmark, Check, CheckCircle2, ChevronRight, Clock3, FileText, Home, Play, Search } from 'lucide-react';
import './StudyWorkspace.css';

const image = '/__mockup/images/course-lesson-still.png';
const sampleLessons = [
  { id: 1, unit: 'Nūn sākinah & tanwīn', title: 'Iẓhār: the clear pronunciation', duration: '16 min' },
  { id: 2, unit: 'Nūn sākinah & tanwīn', title: 'Idghām and its two forms', duration: '19 min' },
  { id: 3, unit: 'Mīm sākinah', title: 'The rule of ikhfāʾ shafawī', duration: '14 min' },
];

type LessonFilter = 'all' | 'in-progress' | 'completed';

export default function StudyWorkspace() {
  const [activeId, setActiveId] = useState(1);
  const [completed, setCompleted] = useState([3]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<LessonFilter>('all');
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const activeLesson = sampleLessons.find(lesson => lesson.id === activeId) ?? sampleLessons[0];
  const progress = Math.round(completed.length / sampleLessons.length * 100);
  const units = [...new Set(sampleLessons.map(lesson => lesson.unit))];

  const visibleLessons = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return sampleLessons.filter(lesson => {
      const matchesSearch = !normalized || `${lesson.unit} ${lesson.title}`.toLowerCase().includes(normalized);
      const isComplete = completed.includes(lesson.id);
      const matchesFilter = filter === 'all' || (filter === 'completed' ? isComplete : !isComplete);
      return matchesSearch && matchesFilter;
    });
  }, [completed, filter, query]);

  const selectLesson = (id: number) => {
    setActiveId(id);
    setPreviewPlaying(false);
    setBookmarked(false);
  };

  const toggleCompletion = (id: number) => {
    setCompleted(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  };

  return <main className="sw-app">
    <div className="sw-shell">
      <aside className="sw-sidebar" aria-label="Student workspace navigation">
        <a className="sw-brand" href="#overview" aria-label="Al-Raajih student home">
          <span className="sw-brand-mark">AR</span>
          <span className="sw-brand-type"><strong>AL-RAAJIH</strong><small>LEARNING SPACE</small></span>
        </a>

        <div className="sw-side-label">YOUR WORKSPACE</div>
        <nav className="sw-nav">
          <a className="active" href="#overview" aria-current="page"><Home size={17} /><span>My study</span></a>
          <a href="#lessons"><BookOpen size={17} /><span>Course lessons</span><i>03</i></a>
          <a href="#progress"><CheckCircle2 size={17} /><span>Progress</span></a>
        </nav>

        <div className="sw-side-label sw-course-label">CURRENT COURSE</div>
        <div className="sw-sidebar-course">
          <div className="sw-sidebar-cover"><img src={image} alt="" /><span lang="ar" dir="rtl">ط</span></div>
          <div className="sw-sidebar-course-copy"><strong>Tuhfatul Atfaal</strong><span>Foundations of tajweed</span></div>
          <div className="sw-mini-progress"><span style={{ width: `${progress}%` }} /></div>
          <div className="sw-mini-progress-caption"><span>{progress}% complete</span><span>01 / 03</span></div>
        </div>

        <div className="sw-sidebar-bottom">
          <div className="sw-teacher-avatar">I</div>
          <div><small>YOUR INSTRUCTOR</small><strong>Ustadh Ibrahim</strong></div>
          <span className="sw-online-dot" aria-label="Instructor"></span>
        </div>
      </aside>

      <section className="sw-main">
        <header className="sw-topbar">
          <div className="sw-breadcrumb"><span>Student space</span><ChevronRight size={14} /><strong>My study</strong></div>
          <span className="sw-preview-badge"><i /> PREVIEW ONLY · SAMPLE DATA</span>
        </header>

        <div className="sw-content">
          <section className="sw-welcome" id="overview">
            <div>
              <div className="sw-eyebrow"><span /> YOUR LEARNING HOME</div>
              <h1>Good to see you <em>back.</em></h1>
              <p>Your Tuhfatul Atfaal study, all in one place.</p>
            </div>
            <a className="sw-instructor-chip" href="#instructor">
              <span className="sw-instructor-initial">I</span>
              <span><small>LEARNING WITH</small><strong>Ustadh Ibrahim</strong></span>
              <ChevronRight size={16} />
            </a>
          </section>

          <div className="sw-dashboard-grid">
            <div className="sw-primary-column">
              <section className="sw-feature-card" aria-labelledby="sw-feature-title">
                <div className="sw-media">
                  <img src={image} alt="Open Arabic manuscript on a teacher’s reading desk" />
                  <div className="sw-media-top"><span><i /> NEXT IN YOUR STUDY</span><span className="sw-media-unit">{activeLesson.unit}</span></div>
                  <span className="sw-arabic-title" lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</span>
                  <button className={`sw-play ${previewPlaying ? 'playing' : ''}`} type="button" aria-label={previewPlaying ? 'Pause sample preview' : 'Play sample preview'} onClick={() => setPreviewPlaying(value => !value)}>
                    {previewPlaying ? <Check size={19} /> : <Play size={19} fill="currentColor" />}
                  </button>
                  <div className="sw-media-bottom"><span>{previewPlaying ? 'SAMPLE PREVIEW STARTED' : 'LESSON PREVIEW'}</span><span>WITH USTADH IBRAHIM</span></div>
                </div>
                <div className="sw-feature-copy">
                  <div className="sw-feature-meta"><span className="sw-up-next">UP NEXT</span><i /> VIDEO <i /> <Clock3 size={13} /> {activeLesson.duration.toUpperCase()}</div>
                  <h2 id="sw-feature-title">{activeLesson.title}</h2>
                  <p>{activeLesson.unit} <span>·</span> Pick up with the next lesson in your course.</p>
                  <div className="sw-feature-actions">
                    <button className="sw-continue" type="button" onClick={() => setPreviewPlaying(value => !value)}>
                      {previewPlaying ? 'Preview started' : 'Continue lesson'} <ArrowRight size={16} />
                    </button>
                    <button className={`sw-bookmark ${bookmarked ? 'saved' : ''}`} type="button" aria-pressed={bookmarked} onClick={() => setBookmarked(value => !value)}>
                      <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} /> <span>{bookmarked ? 'Saved' : 'Save for later'}</span>
                    </button>
                  </div>
                </div>
              </section>

              <section className="sw-lessons" id="lessons" aria-labelledby="sw-lessons-title">
                <div className="sw-section-heading">
                  <div><div className="sw-eyebrow">YOUR COURSE</div><h2 id="sw-lessons-title">Course lessons <span>{String(sampleLessons.length).padStart(2, '0')}</span></h2></div>
                  <a href="#lessons" className="sw-view-all">View all <ArrowRight size={15} /></a>
                </div>

                <div className="sw-list-toolbar">
                  <div className="sw-filters" role="group" aria-label="Filter lessons">
                    {([{ value: 'all', label: 'All lessons' }, { value: 'in-progress', label: 'To study' }, { value: 'completed', label: 'Completed' }] as const).map(option =>
                      <button key={option.value} className={filter === option.value ? 'selected' : ''} type="button" aria-pressed={filter === option.value} onClick={() => setFilter(option.value)}>{option.label}</button>
                    )}
                  </div>
                  <label className="sw-search"><Search size={15} /><input aria-label="Search lessons" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a lesson" />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>×</button>}</label>
                </div>

                {visibleLessons.length ? <div className="sw-lesson-list">
                  {visibleLessons.map(lesson => {
                    const isComplete = completed.includes(lesson.id);
                    const isActive = activeLesson.id === lesson.id;
                    return <button key={lesson.id} className={`sw-lesson-row ${isActive ? 'current' : ''}`} type="button" aria-current={isActive ? 'true' : undefined} onClick={() => selectLesson(lesson.id)}>
                      <span className={`sw-lesson-status ${isComplete ? 'complete' : ''}`}>{isComplete ? <Check size={15} /> : <Play size={12} fill="currentColor" />}</span>
                      <span className="sw-lesson-copy"><small>{lesson.unit}</small><strong>{lesson.title}</strong></span>
                      <span className="sw-lesson-duration"><Clock3 size={13} /> {lesson.duration}</span>
                      <ChevronRight size={17} className="sw-row-arrow" />
                    </button>;
                  })}
                </div> : <div className="sw-empty"><Search size={18} /><strong>No lessons found</strong><span>Try another search or filter.</span><button type="button" onClick={() => { setQuery(''); setFilter('all'); }}>Show all lessons</button></div>}
                <div className="sw-preview-footnote"><span /> SAMPLE LESSON TITLES AND COMPLETION · PREVIEW ONLY</div>
              </section>
            </div>

            <aside className="sw-dashboard-aside" aria-label="Course summary">
              <section className="sw-progress-card" id="progress">
                <div className="sw-card-heading"><div><span className="sw-eyebrow">YOUR PROGRESS</span><h2>Steady steps.</h2></div><span className="sw-period">THIS COURSE</span></div>
                <div className="sw-progress-body">
                  <div className="sw-progress-ring" role="progressbar" aria-label="Course completion" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} style={{ background: `conic-gradient(var(--sw-olive) 0deg ${progress * 3.6}deg, #e7e8de ${progress * 3.6}deg 360deg)` }}><span>{progress}<i>%</i></span></div>
                  <div className="sw-progress-copy"><strong>{completed.length} of {sampleLessons.length}</strong><span>lessons complete</span><small>{sampleLessons.length - completed.length} lessons left to explore</small></div>
                </div>
                <div className="sw-progress-track"><span style={{ width: `${progress}%` }} /></div>
                <div className="sw-progress-footer"><span><CheckCircle2 size={15} /> Learning at your pace</span><strong>{progress}%</strong></div>
              </section>

              <section className="sw-course-card">
                <div className="sw-course-card-top">
                  <div><span className="sw-eyebrow">YOUR COURSE</span><h2>Tuhfatul<br />Atfaal</h2></div>
                  <span className="sw-course-monogram" lang="ar" dir="rtl">ط</span>
                </div>
                <p>A guided study of the foundations of tajweed.</p>
                <div className="sw-course-stats"><span><BookOpen size={15} /> {sampleLessons.length} lessons</span><span><FileText size={15} /> {units.length} units</span></div>
                <div className="sw-unit-list">{units.map((unit, index) => {
                  const unitLessons = sampleLessons.filter(lesson => lesson.unit === unit);
                  const unitCompleted = unitLessons.filter(lesson => completed.includes(lesson.id)).length;
                  return <div className="sw-unit" key={unit}><span>{String(index + 1).padStart(2, '0')}</span><strong>{unit}</strong><small>{unitCompleted}/{unitLessons.length}</small></div>;
                })}</div>
                <a className="sw-course-link" href="#lessons">Open course contents <ArrowRight size={15} /></a>
              </section>

              <section className="sw-guide-card" id="instructor">
                <div className="sw-guide-avatar">I</div>
                <div><span className="sw-eyebrow">YOUR INSTRUCTOR</span><strong>Ustadh Ibrahim</strong><p>Guidance for your Tuhfatul Atfaal study.</p></div>
              </section>
            </aside>
          </div>

          <footer className="sw-footer"><span>AL-RAAJIH INSTITUTE</span><i /><span>TUHFATUL ATFAAL · STUDENT SPACE</span></footer>
        </div>
      </section>

      <nav className="sw-mobile-nav" aria-label="Student navigation">
        <a href="#overview" aria-current="page"><Home size={18} /><span>Study</span></a>
        <a href="#lessons"><BookOpen size={18} /><span>Lessons</span></a>
        <a href="#progress"><CheckCircle2 size={18} /><span>Progress</span></a>
      </nav>
    </div>
  </main>;
}