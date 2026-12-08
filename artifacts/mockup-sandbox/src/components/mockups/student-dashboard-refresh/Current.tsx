import { ArrowRight, BookOpen, Check, Clock3, Play, Search } from 'lucide-react';
import './_group.css';
import './student-dashboard-refresh.css';

const image = '/__mockup/images/course-lesson-still.png';
const previewLessons = [
  { unit: 'Begin here', title: 'An introduction to Tuhfatul Atfaal', duration: '12 min', done: true },
  { unit: 'Nūn sākinah & tanwīn', title: 'The rules of nūn sākinah', duration: '18 min', done: false },
  { unit: 'Nūn sākinah & tanwīn', title: 'Iẓhār: the clear pronunciation', duration: '16 min', done: false },
];

export default function Current() {
  return <main className="student-current-snapshot">
    <header className="sr-header"><div className="sr-wordmark">AL-RAAJIH <span>INSTITUTE</span></div><div className="sr-header-label">STUDENT SPACE <i /> TUHFATUL ATFAAL</div><span className="sr-preview-badge">PREVIEW ONLY · SAMPLE DATA</span></header>
    <div className="sr-current-wrap">
      <section className="sr-current-hero"><div><small className="sr-kicker"><i /> YOUR GUIDED COURSE</small><h1>Tuhfatul<br /><em>Atfaal</em></h1><p>A considered study of tajweed, guided by Ustadh Ibrahim.</p><div className="sr-teacher"><span>I</span><div><small>YOUR TEACHER</small><strong>Ustadh Ibrahim</strong></div></div></div><div className="sr-current-art"><img src={image} alt="Open Arabic manuscript on a teacher’s reading desk" /><span lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</span><small>AL-RAAJIH INSTITUTE · A STUDY IN TAJWEED</small></div></section>
      <section className="sr-current-progress"><div><small>YOUR PROGRESS</small><strong>33<i>%</i></strong></div><div className="sr-current-track"><span /></div><p>1 of 3 lessons complete <span>2 to go</span></p></section>
      <section className="sr-current-continue"><span><BookOpen size={19} /></span><div><small>READY WHEN YOU ARE</small><h2>Continue your study</h2><p>{previewLessons[1].title}</p></div><button>Continue learning <ArrowRight size={15} /></button></section>
      <section className="sr-current-catalog"><div className="sr-current-heading"><div><small>THE COURSE</small><h2>Published lessons <sup>03</sup></h2></div><label><Search size={14} /><span>Search lessons</span></label></div>
        <div className="sr-current-list">{previewLessons.map((lesson,index)=><div key={lesson.title}><small>{String(index+1).padStart(2,'0')}</small><span className={lesson.done?'done':''}>{lesson.done?<Check size={14}/>:<Play size={12}/>}</span><div><small>{lesson.unit} · video</small><strong>{lesson.title}</strong></div><time><Clock3 size={12}/>{lesson.duration}</time><ArrowRight size={14}/></div>)}</div>
      </section>
      <p className="sr-preview-notice">PREVIEW ONLY — sample lesson titles and completion state shown to illustrate the current overview. Not live course data.</p>
      <footer className="sr-current-footer">AL-RAAJIH INSTITUTE <i /> A STUDY IN THE FOUNDATIONS OF TAJWEED</footer>
    </div>
  </main>;
}