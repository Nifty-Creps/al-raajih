import { ArrowUpRight, BookOpen, Clock3, Edit3, Eye, FileText, FileVideo2, LogOut, Plus, Trash2, UserPlus } from "lucide-react";
import "./_group.css";
import "./TeacherMaterials.css";

const sampleLessons = [
  { title: "A welcome to the poem", unit: "Begin here", type: "video", duration: "06:42", status: "Published" },
  { title: "The four clear openings", unit: "Nūn sākinah & tanwīn", type: "video", duration: "18:36", status: "Published" },
  { title: "Idghām — joining the sound", unit: "Nūn sākinah & tanwīn", type: "reading", duration: "08 min", status: "Draft" },
];

export default function Current() {
  return (
    <main className="teacher-materials">
      <aside className="tm-sidebar">
        <div className="tm-brand"><span className="tm-seal">A</span><span><strong>Al-Raajih Institute</strong><small>TEACHER STUDIO</small></span></div>
        <div className="tm-course-intro"><small>YOUR COURSE</small><h1>Tuhfatul<br /><em>Atfaal.</em></h1><p>A focused study in the foundations of tajweed.</p><span>3 authored lessons</span></div>
        <nav aria-label="Teacher workspace" className="tm-nav"><small>WORKSPACE</small>
          <button className="active"><BookOpen size={16} /> Course overview</button>
          <button><FileVideo2 size={16} /> Lesson library <span>03</span></button>
          <small className="tm-nav-extra">COURSE LINKS</small>
          <button><Eye size={16} /> Student preview <ArrowUpRight size={13} className="end" /></button>
          <button><LogOut size={16} /> Sign out</button>
        </nav>
        <div className="tm-sidebar-foot"><div className="tm-help"><BookOpen size={16} /><span><strong>Build a clear lesson</strong><small>Video, reading, resource, practice or quiz</small></span></div><div className="tm-profile"><span>I</span><div><strong>Ustadh Ibrahim</strong><small>Course instructor</small></div></div></div>
      </aside>
      <section className="tm-main">
        <header className="tm-topbar"><div><span>My courses</span><b>/</b><strong>Tuhfatul Atfaal</strong></div><span className="tm-save"><i />Studio ready</span></header>
        <div className="tm-scroll"><div className="tm-content">
          <div className="tm-heading"><div><span className="tm-kicker">COURSE MANAGEMENT <i /> INSTRUCTOR VIEW</span><h2>As-salāmu ʿalaykum, Ustadh.</h2><p>Shape the next clear step in your students’ study.</p></div><div className="tm-actions"><button className="tm-secondary"><UserPlus size={15} /> Invite a teacher</button><button className="tm-primary"><Plus size={16} /> Add a lesson</button></div></div>
          <div className="tm-banner"><div><span lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</span><small>A GUIDED STUDY IN TAJWEED</small></div><section><small>YOUR FEATURED COURSE</small><h3>Tuhfatul Atfaal</h3><p>Give students a thoughtful path through tajweed, one lesson at a time.</p><button>Preview the student space <ArrowUpRight size={14} /></button></section></div>
          <div className="tm-overview-stats">
            <article><small>AUTHORED LESSONS</small><strong>03</strong><span>Across 4 course units</span></article>
            <article><small>LIVE FOR STUDENTS</small><strong>02</strong><span>Visible in the learning space</span></article>
            <article><small>STILL IN DRAFTS</small><strong>01</strong><span>Ready when you are</span></article>
          </div>
          <div className="tm-section-title"><div><small>RECENTLY TOUCHED</small><h3>Lessons in progress</h3></div><button>Open lesson library <ArrowUpRight size={14} /></button></div>
          <div className="tm-table">
            <div className="tm-table-head"><span>LESSON</span><span>COURSE UNIT</span><span>STATUS</span><span>LAST EDITED</span><span /></div>
            {sampleLessons.map((lesson, index) => <article className="tm-row" key={lesson.title}>
              <div className="tm-lesson-cell"><span className="tm-row-icon">{lesson.type === "video" ? <FileVideo2 size={16} /> : <FileText size={16} />}</span><span><strong>{lesson.title}</strong><small>{lesson.type} <i /> <Clock3 size={11} /> {lesson.duration}</small></span></div>
              <span className="tm-unit">{lesson.unit}</span><span className={`tm-status ${lesson.status === "Published" ? "live" : ""}`}><i />{lesson.status}</span><time>{index === 0 ? "Today" : `${index} days ago`}</time><div className="tm-row-actions"><button aria-label={`Edit ${lesson.title}`}><Edit3 size={14} /></button><button aria-label={`Delete ${lesson.title}`}><Trash2 size={14} /></button></div>
            </article>)}
          </div>
          <p className="tm-preview-label">PREVIEW ONLY — lesson names and statuses are sample content.</p>
          <footer className="tm-footer">AL-RAAJIH INSTITUTE <i /> TEACHING WITH CARE, LEARNING WITH PURPOSE</footer>
        </div></div>
      </section>
    </main>
  );
}