import { ArrowRight, LogOut } from "lucide-react";
import "./_group.css";
import "./Current.css";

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
    <main className="ca">
      <div className="ca-shell">
        <header className="ca-top">
          <a href="#" className="ca-brand">
            <span className="ca-seal">ر</span>
            <span>
              <b>AL-RAAJIH INSTITUTE</b>
              <small>LEARNING SPACE</small>
            </span>
          </a>
          <div className="ca-top-actions">
            <a href="#">Institute courses</a>
            <button type="button">
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </header>
        {children}
        <footer className="ca-footer">
          <span>AL-RAAJIH INSTITUTE</span>
          <i />
          <span>LEARN WITH CARE · TEACH WITH CLARITY</span>
        </footer>
      </div>
    </main>
  );
}

function CourseCards({ items }: { items: Course[] }) {
  return (
    <div className="ca-courses">
      {items.map((course, index) => (
        <a
          key={course.id}
          href="#course"
          className="ca-course"
        >
          <span className="ca-course-mark">{String(index + 1).padStart(2, "0")}</span>
          <span className="ca-eyebrow">ASSIGNED COURSE</span>
          <h2>{course.title}</h2>
          <p>{course.description}</p>
          <div className="ca-course-foot">
            <span>{course.instructorName || "Al-Raajih Institute"}</span>
            <span className="ca-arrow"><ArrowRight size={17} /></span>
          </div>
        </a>
      ))}
    </div>
  );
}

export function Current() {
  return (
    <Frame>
      <section className="ca-hero">
        <div>
          <span className="ca-eyebrow">AL-RAAJIH · YOUR STUDY</span>
          <h1>Your learning space.</h1>
          <p>
            Continue with a course assigned to you by the institute. Your
            lessons and course community are gathered here.
          </p>
        </div>
        <span className="ca-count">1 COURSE ASSIGNED</span>
      </section>
      <CourseCards items={courses} />
    </Frame>
  );
}
