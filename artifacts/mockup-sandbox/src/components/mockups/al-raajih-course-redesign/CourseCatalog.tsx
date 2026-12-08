import "./_group.css";
import "./CourseCatalog.css";
import { CourseAppShell } from "./_shared/AppShell";
import { ArrowUpRight, BookOpen, ChevronRight } from "lucide-react";

const courses = [
  {
    number: "01",
    title: "Tuhfatul Atfaal",
    teacher: "Ustadh Ibrahim",
    detail: "Twice weekly · Begins 15 October · £45",
    href: "/courses/tuhfatul-atfaal",
    palette: "olive",
    action: "View course and enrol",
  },
  {
    number: "02",
    title: "Jazariyyah",
    teacher: "Ustadh Abdul-Rahman",
    detail: "Further course details forthcoming",
    href: "/courses/jazariyyah",
    palette: "blue",
    action: "Ask about this course",
  },
  {
    number: "03",
    title: "Shatibiyya + Durrah",
    teacher: "Shaykh Yusuf",
    detail: "Further course details forthcoming",
    href: "/courses/shatibiyya-durrah",
    palette: "sage",
    action: "Ask about this course",
  },
];

export function CourseCatalog() {
  return (
    <CourseAppShell active="courses">
      <div className="raajih-catalog">
        <header className="catalog-heading" id="home">
          <div className="catalog-heading-copy">
            <p className="catalog-eyebrow">Al-Raajih Institute <span>/</span> Courses</p>
            <h1>Explore courses<span className="catalog-heading-period">.</span></h1>
            <p className="catalog-intro">Choose a course to meet its teacher and see the information currently available.</p>
          </div>
          <a className="catalog-jump-link" href="#courses">
            Browse the library <ChevronRight size={15} strokeWidth={1.8} aria-hidden="true" />
          </a>
        </header>

        <section className="catalog-library" id="courses" aria-labelledby="library-title">
          <header className="catalog-library-heading">
            <div>
              <p className="catalog-section-kicker">Study at Al-Raajih</p>
              <h2 id="library-title">The course library</h2>
            </div>
            <span className="catalog-library-count"><strong>03</strong> courses</span>
          </header>
          <div className="catalog-course-grid">
            {courses.map((course) => (
              <article className={`catalog-course-card tone-${course.palette}`} key={course.href}>
                <div className="catalog-course-art" aria-hidden="true">
                  <span className="catalog-course-index">COURSE <b>{course.number}</b></span>
                  <span className="catalog-art-orbit catalog-art-orbit-one" />
                  <span className="catalog-art-orbit catalog-art-orbit-two" />
                  <span className="catalog-art-seal"><BookOpen size={27} strokeWidth={1.35} /></span>
                  <span className="catalog-art-caption">AL-RAAJIH <i /></span>
                </div>
                <div className="catalog-course-copy">
                  <p className="catalog-course-label"><span />Al-Raajih course</p>
                  <h3>{course.title}</h3>
                  <p className="catalog-course-teacher">{course.teacher}</p>
                </div>
                <div className="catalog-course-footer">
                  <p className="catalog-course-detail">{course.detail}</p>
                  <a className="catalog-course-action" href={course.href}>
                    <span>{course.action}</span><ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="catalog-footer" id="portal">
          <span>Al-Raajih Institute</span>
          <a href="/sign-in">Learner portal <ArrowUpRight size={14} aria-hidden="true" /></a>
        </footer>
      </div>
    </CourseAppShell>
  );
}
