import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { AnchorHTMLAttributes } from "react";
import "./_group.css";
import "./_public-site.css";
import "./IcyPalette.css";
import { PublicSiteShell } from "./_PublicSiteShell";

type PreviewLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
const Link = ({ href, onClick, ...props }: PreviewLinkProps) => (
  <a
    href={href}
    {...props}
    onClick={(event) => {
      event.preventDefault();
      onClick?.(event);
    }}
  />
);

const courseCover = (fileName: string) =>
  `/__mockup/images/course-covers/${fileName}`;

const courses = [
  {
    number: "01",
    slug: "tuhfatul-atfaal",
    title: "Tuhfatul Atfaal",
    teacher: "Ustadh Ibrahim",
    detail: "Weekly · Begins 17 October · £45",
    cover: courseCover("tuhfatul-atfaal.webp"),
    href: "/courses/tuhfatul-atfaal",
    palette: "olive",
    action: "View course and enrol",
  },
  {
    number: "02",
    slug: "jazariyyah",
    title: "Jazariyyah",
    teacher: "Ustadh Abdul-Rahman",
    detail: "Further course details forthcoming",
    cover: courseCover("jazariyyah.webp"),
    href: "/courses/jazariyyah",
    palette: "blue",
    action: "Ask about this course",
  },
  {
    number: "03",
    slug: "shatibiyya-durrah",
    title: "Shatibiyya + Durrah",
    teacher: "Shaykh Yusuf",
    detail: "Further course details forthcoming",
    cover: courseCover("shatibiyya-durrah.webp"),
    href: "/courses/shatibiyya-durrah",
    palette: "sage",
    action: "Ask about this course",
  },
];

export default function CourseHubPage() {
  return (
    <PublicSiteShell tone="light">
      <main id="public-main" className="institution-page course-library-page">
        <div id="course-hub-app">
          <section className="editorial-hero course-hub-hero" aria-labelledby="course-library-title">
            <p className="public-kicker">Al-Raajih Institute <span>/</span> Courses</p>
            <h1 id="course-library-title" data-testid="text-course-library-title">Our courses</h1>
            <p className="catalog-intro">Choose a course to meet its teacher and see the information currently available.</p>
            <span className="catalog-count" aria-label="3 courses to explore">
              <strong>03</strong><span>courses<br />to explore</span>
            </span>
            <a className="course-hub-explore" href="#courses">
              Explore the course library <ArrowDown size={15} aria-hidden="true" />
            </a>
          </section>

          <section className="raajih-catalog" id="courses" aria-labelledby="courses-title">
            <header className="catalog-library-heading">
              <div>
                <p className="catalog-eyebrow">Al-Raajih Institute <span>/</span> Available courses</p>
                <h2 id="courses-title">The course library</h2>
              </div>
              <span>Al-Raajih Institute</span>
            </header>
            <div className="catalog-course-grid">
              {courses.map((course) => (
                <Link
                  className={`catalog-course-card tone-${course.palette}`}
                  href={course.href}
                  key={course.href}
                  data-testid={`card-course-${course.slug}`}
                  aria-label={`${course.title} — ${course.action}`}
                >
                  <div className="catalog-course-art" aria-hidden="true">
                    <img src={course.cover} alt="" loading="lazy" decoding="async" />
                    <span>COURSE {course.number}</span>
                    <span>AL-RAAJIH</span>
                  </div>
                  <div className="catalog-course-copy">
                    <p className="catalog-course-label">Al-Raajih course</p>
                    <h3 data-testid={`text-course-title-${course.slug}`}>{course.title}</h3>
                    <p className="catalog-course-teacher">{course.teacher}</p>
                  </div>
                  <div className="catalog-course-footer">
                    <p className="catalog-course-detail">{course.detail}</p>
                    <span className="catalog-course-action" data-testid={`link-open-${course.slug}`}>
                      <span>{course.action}</span><ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
    </PublicSiteShell>
  );
}
