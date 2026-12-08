import { ArrowUpRight, LogOut } from "lucide-react";
import "./_group.css";
import "./Refined.css";

type Course = {
  id: string;
  title: string;
  description: string;
  instructorName: string;
};

const courses: Course[] = [
  {
    id: "tuhfatul-atfaal",
    title: "Tuhfatul Atfaal",
    description: "A guided reading of the foundational tajweed poem.",
    instructorName: "Ustadh Ibrahim",
  },
];

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <main className="lrh">
      <div className="lrh-shell">
        <header className="lrh-top">
          <a href="#" className="lrh-brand">
            <img className="lrh-brand-logo" src="/__mockup/images/al-raajih-logo.png" alt="Al-Raajih Institute" />
            <span className="lrh-brand-area">LEARNING SPACE</span>
          </a>
          <nav className="lrh-actions" aria-label="Account and institute">
            <a className="lrh-institute-link" href="#">Institute courses <ArrowUpRight size={14} /></a>
            <button type="button" className="lrh-signout"><LogOut size={14} /> Sign out</button>
          </nav>
        </header>

        {children}

        <footer className="lrh-footer">
          <span>AL-RAAJIH INSTITUTE</span>
          <i aria-hidden="true" />
          <span>LEARN WITH CARE · TEACH WITH CLARITY</span>
        </footer>
      </div>
    </main>
  );
}

function CourseCards({ items }: { items: Course[] }) {
  return (
    <section className="lrh-courses" aria-label="Assigned courses">
      {items.map((course, index) => (
        <a key={course.id} href="#course" className="lrh-course">
          <div className="lrh-cover" role="img" aria-label="Open Quran on a wooden stand">
            <img src="/__mockup/images/course-covers/tuhfatul-atfaal.webp" alt="" />
          </div>
          <div className="lrh-course-body">
            <div className="lrh-course-meta">
              <span className="lrh-course-index">0{index + 1}</span>
              <span className="lrh-eyebrow">ASSIGNED COURSE</span>
            </div>
            <h2>{course.title}</h2>
            <p>{course.description}</p>
            <div className="lrh-course-foot">
              <span className="lrh-instructor-label">INSTRUCTOR <strong>{course.instructorName || "Al-Raajih Institute"}</strong></span>
              <span className="lrh-course-open">Open course <i><ArrowUpRight size={16} /></i></span>
            </div>
          </div>
        </a>
      ))}
    </section>
  );
}

export function Refined() {
  return (
    <Frame>
      <section className="lrh-welcome">
        <div className="lrh-welcome-copy">
          <span className="lrh-eyebrow">AL-RAAJIH <i /> YOUR STUDY</span>
          <h1>Your learning<br /><em>space.</em></h1>
          <p>
            Continue with a course assigned to you by the institute. Your
            lessons and course community are gathered here.
          </p>
        </div>
        <aside className="lrh-count" aria-label="1 course assigned">
          <span className="lrh-count-number">01</span>
          <span className="lrh-count-label">COURSE<br />ASSIGNED</span>
        </aside>
      </section>
      <div className="lrh-section-heading">
        <div>
          <span className="lrh-eyebrow">A PLACE TO BEGIN</span>
          <h2>Your assigned course</h2>
        </div>
        <span className="lrh-count-note">1 course</span>
      </div>
      <CourseCards items={courses} />
    </Frame>
  );
}

export default Refined;
