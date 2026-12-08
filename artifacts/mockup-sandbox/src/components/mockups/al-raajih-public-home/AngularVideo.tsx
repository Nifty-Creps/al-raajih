import { useState, type AnchorHTMLAttributes, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import "./_group.css";
import "./public-site.css";
import "./institute-refresh.css";
import "./angular-video.css";

const scholars = [
  {
    index: "01",
    field: "QUR’ANIC SCIENCES",
    name: "Sheikh Mustafa Al-Asaar",
    arabic: "الشيخ د. مصطفى الأعصر",
    description:
      "Professor at Al-Azhar University in Tanta. Specializes in Quranic and Islamic science and the Arabic language.",
  },
  {
    index: "02",
    field: "QIRAA’AAT",
    name: "Sheikh Muhammad Yunus Al-Ghalban",
    arabic: "الشيخ محمد يونس غلبان الدسوقي",
    description:
      "A distinguished holder of the shortest chain of transmission to the Prophet. Holds an ijazah in the seven recitations (qira'at al-sab'ah).",
  },
  {
    index: "03",
    field: "ARABIC & BALAGHAH",
    name: "Sheikh Abdulrahman Fooda",
    arabic: "الشيخ د. عبدالرحمن فودة",
    description:
      "Professor of Arabic, Literary Criticism, and Comparative Literature at the Faculty of Dar El Ulum, Cairo University.",
  },
];

const offerings = [
  {
    index: "01",
    title: "Beginners Course",
    description: "Master the fundamentals of Qur'anic recitation through our comprehensive Qaaidah program.",
  },
  {
    index: "02",
    title: "Tajweed Course",
    description: "Perfect your recitation with theoretical knowledge and practical application.",
  },
  {
    index: "03",
    title: "Hifdh Course",
    description: "A structured program for memorising the entire Qur'an with proper techniques.",
  },
  {
    index: "04",
    title: "Arabic Course",
    description: "Learn Arabic to understand the divine words in their original form.",
  },
  {
    index: "05",
    title: "Qiraa'aat Al-Ashr",
    description: "Advanced study of the ten authentic modes of recitation.",
  },
  {
    index: "06",
    title: "Ijazah Program",
    description: "Traditional certification with an authentic chain of transmission.",
  },
];

type PreviewLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

function Link({ href, children, onClick, ...props }: PreviewLinkProps) {
  return (
    <a
      href={href}
      {...props}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}

const navigationLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/courses", label: "Courses" },
  { href: "/plans", label: "Plans" },
  { href: "/contact", label: "Contact" },
];

function PublicSiteFooter() {
  return (
    <footer className="public-footer public-footer--light">
      <div className="public-footer-brand">
        <img src="/__mockup/images/al-raajih-logo.png" alt="Al-Raajih Institute" />
      </div>
      <nav className="public-footer-links" aria-label="Footer navigation">
        {navigationLinks.slice(1).map((link) => (
          <Link href={link.href} key={link.href}>{link.label}</Link>
        ))}
      </nav>
      <p className="public-footer-note">© Al-Raajih Institute</p>
    </footer>
  );
}

function PublicSiteShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="public-site public-site--light">
      <a className="public-skip-link" href="#public-main">Skip to content</a>
      <header className="public-header">
        <Link className="public-brand" href="/" aria-label="Al-Raajih Institute home">
          <img src="/__mockup/images/al-raajih-logo.png" alt="Al-Raajih Institute" />
        </Link>
        <button
          className="public-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="public-navigation"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
        <nav className={`public-navigation${menuOpen ? " is-open" : ""}`} id="public-navigation" aria-label="Main navigation">
          {navigationLinks.map((link) => (
            <Link
              className={`public-nav-link${link.href === "/" ? " is-current" : ""}`}
              href={link.href}
              key={link.href}
              aria-current={link.href === "/" ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Link className="public-portal-cta" href="/sign-in" onClick={() => setMenuOpen(false)}>
            Learner portal <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </nav>
      </header>
      {children}
      <PublicSiteFooter />
    </div>
  );
}

export default function AngularVideo() {
  return (
    <PublicSiteShell>
      <main id="public-main" className="av-home">
        <section className="av-hero" aria-labelledby="av-title">
          <div className="av-hero-copy">
            <p className="av-eyebrow"><span /> AL-RAAJIH INSTITUTE <i /> LONDON</p>
            <h1 id="av-title">Qur’an<br /><em>&amp; Arabic</em></h1>
            <p className="av-lede">
              Tajweed · Hifdh · Qiraa’aat · Arabic
            </p>
            <div className="av-actions">
              <Link className="av-button" href="/contact">Begin Your Journey <ArrowUpRight size={16} aria-hidden="true" /></Link>
              <Link className="av-text-link" href="/courses">Explore Programs <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
          <figure className="av-video">
            <div className="av-video-frame">
              <iframe
                src="https://www.youtube-nocookie.com/embed/YMDcV2ccw-U?rel=0&playsinline=1"
                title="Introduction to Al-Raajih Institute"
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <figcaption>
              <span>AL-RAAJIH INSTITUTE</span>
              <span>QUR’AN &amp; ARABIC · LONDON</span>
            </figcaption>
            <span className="av-video-index" aria-hidden="true">01</span>
          </figure>
          <a className="av-scroll" href="#courses">
            <span>Our Courses</span><span aria-hidden="true">↓</span>
          </a>
        </section>

        <section className="av-offerings" id="courses" aria-labelledby="av-offerings-title">
          <div className="av-offerings-intro">
            <p className="public-kicker">Qur’an · Arabic · Recitation</p>
            <h2 id="av-offerings-title">Our<br /><em>Courses</em></h2>
            <p>Comprehensive study of the Islamic Sciences: Qur'an and Arabic.</p>
          </div>
          <div className="av-offering-list">
            {offerings.map((offering) => (
              <article className="av-offering" key={offering.index}>
                <span className="av-offering-index">{offering.index}</span>
                <div>
                  <h3>{offering.title}</h3>
                  <p>{offering.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="av-pathways" id="roadmaps" aria-labelledby="av-pathways-title">
          <div className="av-pathway-top">
            <div>
              <p className="public-kicker">Study Roadmaps</p>
              <h2 id="av-pathways-title">Your Path To<br /><em>Quranic Excellence</em></h2>
            </div>
            <p>Seven stages for Qur’an. Three for Arabic.<br /><span className="av-pathway-note">Published study guides; not current enrolment.</span></p>
          </div>
          <div className="av-pathway-grid">
            <Link className="av-pathway av-pathway-quran" href="/roadmap#quran">
              <span className="av-pathway-index">QUR’AN · 07 STAGES</span>
              <span className="av-pathway-count" aria-hidden="true">07</span>
              <span className="av-pathway-name">Qur’an</span>
              <span className="av-pathway-detail">A seven step journey to mastery.</span>
              <span className="av-pathway-link">View the roadmap <ArrowUpRight size={15} aria-hidden="true" /></span>
            </Link>
            <Link className="av-pathway av-pathway-arabic" href="/roadmap#arabic">
              <span className="av-pathway-index">ARABIC · 03 STAGES</span>
              <span className="av-pathway-count" aria-hidden="true">03</span>
              <span className="av-pathway-name">Arabic Language</span>
              <span className="av-pathway-detail">A three step journey to mastery.</span>
              <span className="av-pathway-link">View the roadmap <ArrowUpRight size={15} aria-hidden="true" /></span>
            </Link>
          </div>
        </section>

        <section className="av-scholars" aria-labelledby="av-scholars-title">
          <div className="av-scholars-intro">
            <p className="public-kicker">Endorsed by Leading Scholars</p>
            <h2 id="av-scholars-title">A curriculum<br /><em>verified by specialists.</em></h2>
            <Link className="av-inline-link" href="/about">Meet our Scholars and advisors <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className="av-scholar-list">
            {scholars.map((scholar) => (
              <article className="av-scholar" key={scholar.index}>
                <span className="av-scholar-field">{scholar.index}<i />{scholar.field}</span>
                <div className="av-scholar-name">
                  <h3>{scholar.name}</h3>
                  <p lang="ar" dir="rtl">{scholar.arabic}</p>
                </div>
                <p className="av-scholar-description">{scholar.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="av-course" aria-labelledby="av-course-title">
          <div className="av-course-copy">
            <p className="av-course-kicker">TAJWEED COURSE <i /> TUHFATUL ATFAAL</p>
            <p className="av-course-class">تحفة الأطفال</p>
            <h2 id="av-course-title">Tuhfatul<br /><em>Atfaal</em></h2>
            <p className="av-course-description">Perfect your recitation with theoretical knowledge and practical application.</p>
            <p className="av-course-schedule">Weekly lessons with Ustadh Ibrahim begin 17 October.</p>
            <Link className="av-course-button" href="/courses/tuhfatul-atfaal">View course · £45 <ArrowUpRight size={15} aria-hidden="true" /></Link>
            <Link className="av-course-more" href="/courses#courses">Our Courses <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <figure className="av-course-art">
            <img src="/__mockup/images/atelier-ustadh-ibrahim-manuscript.png" alt="Illuminated Arabic manuscript open on a wooden book stand" loading="lazy" />
            <figcaption>THE RECITATION ARTS <i /> AL-RAAJIH</figcaption>
          </figure>
        </section>

        <section className="av-closing" aria-labelledby="av-closing-title">
          <p className="public-kicker">Al-Raajih Institute · London</p>
          <h2 id="av-closing-title">Begin Your Journey</h2>
          <div>
            <Link className="av-button av-button-forest" href="/courses">Explore Programs <ArrowUpRight size={15} aria-hidden="true" /></Link>
            <Link className="av-closing-link" href="/sign-in">Learner portal <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
    </PublicSiteShell>
  );
}
