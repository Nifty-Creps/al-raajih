import { ArrowUpRight, BookOpen, LibraryBig } from "lucide-react";
import type { AnchorHTMLAttributes } from "react";
import "./_group.css";

const INSTITUTE_LOGO_URL = "/__mockup/images/al-raajih-logo.png";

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
    <div className="course-hub" id="course-hub-app">
      <aside className="hub-app-rail" aria-label="Al-Raajih Institute learning navigation">
        <Link className="hub-app-brand" href="/courses" aria-label="Al-Raajih Institute course library">
          <img src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" />
        </Link>
        <p className="hub-app-rail-caption">Learning space</p>
        <nav className="hub-app-primary-nav" aria-label="Learning">
          <Link className="hub-app-nav-link is-active" href="/courses" aria-current="page">
            <LibraryBig size={18} strokeWidth={1.8} aria-hidden="true" />
            <span>Course library</span>
          </Link>
        </nav>
        <p className="hub-app-section-label">Institute</p>
        <nav className="hub-app-course-nav" aria-label="Institute pages">
          <Link className="hub-app-nav-link" href="/"><span>Institute home</span></Link>
          <Link className="hub-app-nav-link" href="/about"><span>About</span></Link>
          <Link className="hub-app-nav-link" href="/roadmap"><span>Study roadmap</span></Link>
          <Link className="hub-app-nav-link" href="/plans"><span>Plans & fees</span></Link>
          <Link className="hub-app-nav-link" href="/contact"><span>Contact</span></Link>
        </nav>
        <p className="hub-app-section-label">Explore courses</p>
        <nav className="hub-app-course-nav" aria-label="Course pages">
          {courses.map((course) => (
            <Link className="hub-app-nav-link" href={course.href} key={course.href}>
              <BookOpen size={16} strokeWidth={1.7} aria-hidden="true" />
              <span>{course.title}</span>
            </Link>
          ))}
        </nav>
        <div className="hub-app-rail-bottom">
          <span>Al-Raajih Institute</span>
          <Link className="hub-app-portal-link" href="/sign-in" data-testid="link-rail-portal">
            Learner portal <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </aside>

      <div className="hub-app-content">
        <div className="hub-app-mobile-shell">
          <header className="hub-app-mobile-header">
            <Link href="/courses" aria-label="Al-Raajih Institute course library">
              <img src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" />
            </Link>
            <Link className="hub-app-mobile-portal" href="/sign-in" data-testid="link-mobile-portal">
              Portal <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </header>
          <nav className="hub-app-mobile-nav" aria-label="Course pages">
            <Link href="/">Institute</Link>
            <Link href="/about">About</Link>
            <Link href="/roadmap">Roadmap</Link>
            <Link className="is-active" href="/courses" aria-current="page">All courses</Link>
            {courses.map((course) => (
              <Link href={course.href} key={course.href}>{course.title}</Link>
            ))}
            <Link href="/plans">Plans</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </div>

        <header className="hub-app-topbar">
          <p><span>Learning space</span><span aria-hidden="true">/</span><strong>Our courses</strong></p>
          <Link href="/sign-in" data-testid="link-topbar-portal">
            Learner portal <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </header>

        <main className="raajih-catalog">
          <header className="catalog-heading" id="home">
            <div>
              <p className="catalog-eyebrow">Al-Raajih Institute <span>/</span> Courses</p>
              <h1 data-testid="text-course-library-title">Our courses</h1>
              <p className="catalog-intro">Choose a course to meet its teacher and see the information currently available.</p>
            </div>
            <span className="catalog-count"><strong>03</strong><span>courses<br />to explore</span></span>
          </header>

          <section className="catalog-library" id="courses" aria-labelledby="courses-title">
            <header className="catalog-library-heading">
              <h2 id="courses-title">The course library</h2>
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
        </main>
        <footer className="hub-footer">
          <span>Al-Raajih Institute</span>
          <nav className="hub-footer-site-links" aria-label="Institute footer navigation">
            <Link href="/">Home</Link>
            <Link href="/about">About</Link>
            <Link href="/roadmap">Roadmap</Link>
            <Link href="/plans">Plans</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <Link href="/sign-in" data-testid="link-footer-portal">Learner portal <ArrowUpRight size={14} aria-hidden="true" /></Link>
        </footer>
      </div>
    </div>
  );
}
