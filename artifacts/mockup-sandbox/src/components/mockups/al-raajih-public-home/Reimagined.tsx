import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Menu,
  Play,
  X,
} from "lucide-react";
import "./reimagined.css";

const navigationLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/courses", label: "Courses" },
  { href: "/plans", label: "Plans" },
  { href: "/contact", label: "Contact" },
];

const scholars = [
  {
    index: "01",
    field: "QUR’ANIC SCIENCES",
    name: "Sheikh Mustafa Al-Asaar",
    arabic: "الشيخ د. مصطفى الأعصر",
    image: "/__mockup/images/mustafa-al-asaar.png",
    description:
      "Professor at Al-Azhar University in Tanta, specialising in Qur’anic and Islamic sciences and Arabic. He holds ijazah in the minor and major ways, supervises postgraduate research, and is an author.",
  },
  {
    index: "02",
    field: "QIRAA’AAT",
    name: "Sheikh Muhammad Yunus Al-Ghalban",
    arabic: "الشيخ محمد يونس غلبان الدسوقي",
    image: "/__mockup/images/muhammad-yunus-al-ghalban.png",
    description:
      "Known for a short chain of transmission, ijazah in seven qira’at and a high isnad. A student of Sheikh Al-Fadili Abu Layla, he has granted ijazah to notable reciters.",
  },
  {
    index: "03",
    field: "ARABIC & BALAGHAH",
    name: "Sheikh Abdulrahman Fooda",
    arabic: "الشيخ د. عبدالرحمن فودة",
    image: "/__mockup/images/abdulrahman-fooda.png",
    description:
      "A scholar of Qur’anic and general balaghah, and professor of Arabic, Literary Criticism and Comparative Literature at Dar El Ulum, Cairo University. He authored Bustan El Huda and an index to Fath Al-Bari.",
  },
];

function ReimaginedHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <a className="raajih-skip" href="#raajih-main">Skip to content</a>
      <header className="raajih-header">
        <a className="raajih-brand" href="/" aria-label="Al-Raajih Institute home">
          <img src="/__mockup/images/al-raajih-logo.png" alt="Al-Raajih Institute" />
        </a>
        <button
          className="raajih-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="raajih-navigation"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav
          className={`raajih-navigation${menuOpen ? " is-open" : ""}`}
          id="raajih-navigation"
          aria-label="Main navigation"
        >
          {navigationLinks.map((link) => (
            <a
              className="raajih-nav-link"
              href={link.href}
              key={link.href}
              aria-current={link.href === "/" ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <a className="raajih-portal" href="/sign-in" onClick={() => setMenuOpen(false)}>
            Learner portal <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </nav>
      </header>
    </>
  );
}

function ReimaginedFooter() {
  return (
    <footer className="raajih-footer">
      <a className="raajih-footer-brand" href="/" aria-label="Al-Raajih Institute home">
        <img src="/__mockup/images/al-raajih-logo.png" alt="Al-Raajih Institute" />
        <span>Authentic Qur’anic education, guided by tradition.</span>
      </a>
      <nav className="raajih-footer-nav" aria-label="Footer navigation">
        {navigationLinks.slice(1).map((link) => (
          <a href={link.href} key={link.href}>{link.label}</a>
        ))}
        <a href="/study"><BookOpen size={14} aria-hidden="true" /> Choose a study path</a>
      </nav>
      <span className="raajih-copyright">© Al-Raajih Institute</span>
    </footer>
  );
}

export default function Reimagined() {
  const [previousTitle] = useState(
    typeof document === "undefined" ? "" : document.title,
  );

  useEffect(() => {
    document.title = "Al-Raajih Institute | Qur’anic and Arabic Study";
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) {
      description.content =
        "Study Qur’an and Arabic with Al-Raajih Institute, a London learning community guided by scholarship, tradition and care.";
    }

    return () => {
      if (previousTitle) document.title = previousTitle;
    };
  }, [previousTitle]);

  return (
    <div className="raajih-reimagined">
      <ReimaginedHeader />
      <main id="raajih-main">
        <section className="rr-hero" aria-labelledby="rr-hero-title">
          <div className="rr-hero-copy">
            <p className="rr-eyebrow"><span /> AL-RAAJIH INSTITUTE <i /> LONDON</p>
            <h1 id="rr-hero-title">A tradition of learning.<br /><em>A place to belong.</em></h1>
            <p className="rr-hero-lede">
              Traditional Qur’anic and Arabic study, guided by qualified teachers and a community that values every step.
            </p>
            <div className="rr-hero-actions">
              <a className="rr-button rr-button-brass" href="/roadmap">
                Explore the pathways <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <a className="rr-text-link" href="/courses">
                Browse courses <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="rr-hero-signoff">
              <span className="rr-signoff-rule" />
              <span>Knowledge, carried with care</span>
            </div>
          </div>
          <figure className="rr-hero-art">
            <img
              src="/__mockup/images/atelier-ustadh-ibrahim-manuscript.png"
              alt="An illuminated Qur’anic manuscript resting open on a traditional book stand"
            />
            <figcaption>
              <span>AL-RAAJIH INSTITUTE</span>
              <span>QUR’AN &amp; ARABIC · LONDON</span>
            </figcaption>
            <span className="rr-art-index" aria-hidden="true">01</span>
          </figure>
          <a className="rr-scroll-cue" href="#welcome">
            <span>Discover the institute</span>
            <span aria-hidden="true">↓</span>
          </a>
        </section>

        <section className="rr-welcome" id="welcome" aria-labelledby="rr-welcome-title">
          <div className="rr-section-label">
            <span>01</span><i /> A WELCOME FROM AL-RAAJIH
          </div>
          <div className="rr-welcome-copy">
            <p className="rr-kicker">Learning, held in community</p>
            <h2 id="rr-welcome-title">Study with care.<br /><em>Grow with purpose.</em></h2>
            <p className="rr-welcome-description">
              Discover the learning community, its approach and the tradition that informs our work.
            </p>
            <a className="rr-inline-link" href="/about">
              Get to know the institute <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
          <div className="rr-film">
            <div className="rr-film-frame">
              <iframe
                src="https://www.youtube-nocookie.com/embed/YMDcV2ccw-U?rel=0&playsinline=1"
                title="Introduction to Al-Raajih Institute"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <div className="rr-film-caption">
              <span><Play size={13} aria-hidden="true" /> MEET THE INSTITUTE</span>
              <a href="https://www.youtube.com/watch?v=YMDcV2ccw-U" target="_blank" rel="noopener noreferrer">
                Open video on YouTube <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section className="rr-pathways" aria-labelledby="rr-pathways-title">
          <div className="rr-pathways-top">
            <div className="rr-section-label">
              <span>02</span><i /> A GUIDED PROGRESSION
            </div>
            <p className="rr-pathways-note">
              Published study guides set out the stages of learning. They describe progression, not current enrolment.
            </p>
          </div>
          <div className="rr-pathways-heading">
            <h2 id="rr-pathways-title">Find your line<br /><em>of study.</em></h2>
            <a className="rr-all-roadmap" href="/roadmap">
              See the full learning roadmap <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
          <div className="rr-pathway-grid">
            <a className="rr-pathway rr-pathway-quran" href="/roadmap#quran">
              <span className="rr-pathway-meta"><span>01 / QUR’AN</span><BookOpen size={18} aria-hidden="true" /></span>
              <span className="rr-pathway-count" aria-hidden="true">07</span>
              <span className="rr-pathway-title">Qur’an<br /><em>studies</em></span>
              <span className="rr-pathway-detail">Seven stages · From Qaaidah essentials to the recitation traditions</span>
              <span className="rr-pathway-link">View pathway <ArrowUpRight size={15} aria-hidden="true" /></span>
            </a>
            <a className="rr-pathway rr-pathway-arabic" href="/roadmap#arabic">
              <span className="rr-pathway-meta"><span>02 / ARABIC</span><BookOpen size={18} aria-hidden="true" /></span>
              <span className="rr-pathway-count" aria-hidden="true">03</span>
              <span className="rr-pathway-title">Arabic<br /><em>studies</em></span>
              <span className="rr-pathway-detail">Three stages · From foundational essentials to advanced study</span>
              <span className="rr-pathway-link">View pathway <ArrowUpRight size={15} aria-hidden="true" /></span>
            </a>
          </div>
        </section>

        <section className="rr-scholars" aria-labelledby="rr-scholars-title">
          <div className="rr-scholars-heading">
            <div className="rr-section-label">
              <span>03</span><i /> SCHOLARSHIP &amp; GUIDANCE
            </div>
            <h2 id="rr-scholars-title">Endorsed by<br /><em>leading scholars.</em></h2>
            <p>Our learning is informed by scholars whose expertise spans Qur’anic sciences, recitation and Arabic.</p>
            <a className="rr-inline-link" href="/about">
              More about the institute <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
          <div className="rr-scholar-grid">
            {scholars.map((scholar) => (
              <article className="rr-scholar" key={scholar.index}>
                <figure className="rr-scholar-portrait">
                  <img
                    src={scholar.image}
                    alt={`Portrait of ${scholar.name}`}
                    loading="eager"
                    decoding="sync"
                  />
                  <figcaption>{scholar.index} <i /> {scholar.field}</figcaption>
                </figure>
                <div className="rr-scholar-copy">
                  <h3>{scholar.name}</h3>
                  <p className="rr-scholar-arabic" lang="ar" dir="rtl">{scholar.arabic}</p>
                  <p className="rr-scholar-description">{scholar.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rr-course" aria-labelledby="rr-course-title">
          <div className="rr-course-copy">
            <div className="rr-section-label rr-section-label-light">
              <span>04</span><i /> IN THE COURSE LIBRARY
            </div>
            <p className="rr-course-class">TAJWĪD · POEM STUDY</p>
            <h2 id="rr-course-title">Tuhfatul<br /><em>Atfaal</em></h2>
            <p className="rr-course-description">
              Explore a guided sharḥ of the poem’s core tajwīd rules with Ustadh Ibrahim. Weekly lessons begin 17 October.
            </p>
            <a className="rr-button rr-button-brass" href="/courses/tuhfatul-atfaal">
              View course · £45 <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a className="rr-course-more" href="/courses">
              Discover all courses <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
          <figure className="rr-course-art">
            <img
              src="/__mockup/images/atelier-ustadh-ibrahim-manuscript.png"
              alt="Illuminated Arabic manuscript open on a wooden book stand"
              loading="lazy"
            />
            <figcaption>THE RECITATION ARTS <i /> AL-RAAJIH</figcaption>
          </figure>
        </section>

        <section className="rr-closing" aria-labelledby="rr-closing-title">
          <div className="rr-closing-mark" aria-hidden="true">عِلْم</div>
          <p className="rr-kicker">A place to begin, and keep going</p>
          <h2 id="rr-closing-title">Make room for<br /><em>meaningful study.</em></h2>
          <div className="rr-closing-actions">
            <a className="rr-button rr-button-forest" href="/courses">
              Explore courses <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a className="rr-text-link rr-text-link-forest" href="/sign-in">
              Learner portal <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>
      <ReimaginedFooter />
    </div>
  );
}
