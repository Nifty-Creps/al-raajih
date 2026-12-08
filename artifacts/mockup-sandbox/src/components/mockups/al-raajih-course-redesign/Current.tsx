import "./_current.css";
import "./_group.css";

const courses = [
  {
    number: "01",
    title: "Tuhfatul Atfaal",
    teacher: "Ustadh Ibrahim",
    summary: "A live course with a clear bank-transfer enrolment path.",
    detail: "Twice weekly · Begins 15 October · £45",
    href: "/courses/tuhfatul-atfaal",
    palette: "olive",
    action: "View course and enrol",
    marker: "TA",
  },
  {
    number: "02",
    title: "Jazariyyah",
    teacher: "Ustadh Abdul-Rahman",
    summary: "Course information and next steps from Al-Raajih Institute.",
    detail: "Further course details forthcoming",
    href: "/courses/jazariyyah",
    palette: "blue",
    action: "Ask about this course",
    marker: "J",
  },
  {
    number: "03",
    title: "Shatibiyya + Durrah",
    teacher: "Shaykh Yusuf",
    summary: "A dedicated place for updates and enquiries about this course.",
    detail: "Further course details forthcoming",
    href: "/courses/shatibiyya-durrah",
    palette: "sage",
    action: "Ask about this course",
    marker: "SD",
  },
];

function PreviewNav() {
  const links = [
    { label: "Course hub", href: "/" },
    { label: "Tuhfatul Atfaal", href: "/courses/tuhfatul-atfaal" },
    { label: "Jazariyyah", href: "/courses/jazariyyah" },
    { label: "Shatibiyya + Durrah", href: "/courses/shatibiyya-durrah" },
  ];

  return (
    <header className="public-course-header">
      <a className="public-course-brand" href="/" aria-label="Al-Raajih Institute course hub">
        <img src="/__mockup/images/al-raajih-logo.png" alt="Al-Raajih Institute" />
      </a>
      <nav className="public-course-links" aria-label="Course navigation">
        {links.map((link, index) => (
          <a
            key={link.href}
            href={link.href}
            className={`public-course-link${index === 0 ? " is-active" : ""}`}
            aria-current={index === 0 ? "page" : undefined}
          >
            {link.label}
          </a>
        ))}
      </nav>
      <a className="public-portal-link" href="/sign-in">Learner portal</a>
    </header>
  );
}

export default function CurrentCourseHub() {
  return (
    <div className="course-hub min-h-screen">
      <PreviewNav />
      <main>
        <section className="hub-hero" aria-labelledby="hub-title">
          <div className="hub-hero-copy">
            <p className="hub-kicker"><span /> Al-Raajih Institute <span className="hub-kicker-divider">/</span> Courses</p>
            <h1 id="hub-title">A place to begin<br /><em>your study.</em></h1>
            <p className="hub-intro">Explore the institute’s current course pathways, meet your teachers, and find the next step that feels right for you.</p>
            <a className="hub-primary-action" href="#courses">Explore courses <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hub-hero-art" aria-hidden="true">
            <div className="hub-art-orbit hub-art-orbit-one" />
            <div className="hub-art-orbit hub-art-orbit-two" />
            <div className="hub-art-seal"><span>AR</span><i /></div>
            <span className="hub-art-caption">Learn with care<br />Al-Raajih Institute</span>
            <span className="hub-art-index">علمٌ على مهل</span>
          </div>
          <div className="hub-hero-foot">
            <span>01 — 03</span>
            <span>Choose a course to see its details</span>
          </div>
        </section>

        <section className="hub-courses" id="courses" aria-labelledby="courses-title">
          <div className="hub-section-heading">
            <div>
              <p className="hub-kicker">The course library</p>
              <h2 id="courses-title">Study, one step<br className="hub-mobile-break" /> at a time.</h2>
            </div>
            <p>Each course has its own page with the information currently available and a direct route to the institute.</p>
          </div>
          <div className="hub-course-list">
            {courses.map((course) => (
              <article className={`hub-course-card tone-${course.palette}`} key={course.href}>
                <span className="hub-card-number">{course.number}</span>
                <div className="hub-card-emblem" aria-hidden="true">{course.marker}</div>
                <div className="hub-card-main">
                  <p className="hub-card-label">Al-Raajih course</p>
                  <h3>{course.title}</h3>
                  <p className="hub-card-teacher">{course.teacher}</p>
                  <p className="hub-card-summary">{course.summary}</p>
                </div>
                <div className="hub-card-end">
                  <p>{course.detail}</p>
                  <a className="hub-card-action" href={course.href}>
                    {course.action}<span aria-hidden="true">↗</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="hub-guidance" aria-label="Finding your next step">
          <span className="hub-guidance-number">A considered beginning</span>
          <div>
            <h2>Clear details.<br /><em>A direct next step.</em></h2>
            <p>Course pages show confirmed information only. For courses still being announced, contact the institute and we’ll share details as they become available.</p>
          </div>
          <a className="hub-guidance-link" href="/sign-in">Already learning with us? <span>Open the learner portal</span></a>
        </section>
      </main>
      <footer className="hub-footer">
        <span>Al-Raajih Institute</span>
        <span>Course discovery</span>
        <a href="/sign-in">Learner portal</a>
      </footer>
    </div>
  );
}
