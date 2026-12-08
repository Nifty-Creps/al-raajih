import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Menu,
  Play,
  X,
} from "lucide-react";
import "./_group.css";
import "./public-site.css";
import "./institute-refresh.css";
import "./award-direction.css";

const scholars = [
  {
    index: "01",
    field: "QUR’ANIC SCIENCES",
    name: "Sheikh Mustafa Al-Asaar",
    arabic: "الشيخ د. مصطفى الأعصر",
    image: "https://al-raajih.com/images/1-restore.png",
    description:
      "Professor at Al-Azhar University in Tanta, specialising in Qur’anic and Islamic sciences and Arabic. He holds ijazah in the minor and major ways, supervises postgraduate research, and is an author.",
  },
  {
    index: "02",
    field: "QIRAA’AAT",
    name: "Sheikh Muhammad Yunus Al-Ghalban",
    arabic: "الشيخ محمد يونس غلبان الدسوقي",
    image: "https://al-raajih.com/images/2--restore.png",
    description:
      "Known for a short chain of transmission, ijazah in seven qira’at and a high isnad. A student of Sheikh Al-Fadili Abu Layla, he has granted ijazah to notable reciters.",
  },
  {
    index: "03",
    field: "ARABIC & BALAGHAH",
    name: "Sheikh Abdulrahman Fooda",
    arabic: "الشيخ د. عبدالرحمن فودة",
    image: "https://al-raajih.com/images/3---restore.png",
    description:
      "A scholar of Qur’anic and general balaghah, and professor of Arabic, Literary Criticism and Comparative Literature at Dar El Ulum, Cairo University. He authored Bustan El Huda and an index to Fath Al-Bari.",
  },
];

const navLinks = [
  { href: "/about", label: "About" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/courses", label: "Courses" },
  { href: "/plans", label: "Plans" },
  { href: "/contact", label: "Contact" },
];

export function AwardDirection() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="award-home">
      <a className="award-skip" href="#award-main">Skip to content</a>
      <header className="award-header">
        <a className="award-brand" href="/" aria-label="Al-Raajih Institute home">
          <img src="/__mockup/images/al-raajih-logo.png" alt="Al-Raajih Institute" />
        </a>
        <button
          className="award-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="award-navigation"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav
          className={`award-nav${menuOpen ? " is-open" : ""}`}
          id="award-navigation"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </a>
          ))}
          <a className="award-portal" href="/sign-in" onClick={() => setMenuOpen(false)}>
            Learner portal <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </nav>
      </header>

      <main id="award-main">
        <section className="award-hero" aria-labelledby="award-title">
          <div className="award-hero-top">
            <span>AL-RAAJIH INSTITUTE</span>
            <span>LONDON · QUR’AN &amp; ARABIC</span>
          </div>
          <div className="award-hero-layout">
            <div className="award-hero-copy">
              <p className="award-kicker"><i /> A place to begin, and keep going</p>
              <h1 id="award-title">Knowledge<br />with <em>roots.</em></h1>
              <p className="award-hero-lede">
                Traditional Qur’anic and Arabic study, guided by qualified teachers and a community that values every step.
              </p>
              <div className="award-actions">
                <a className="award-button" href="/roadmap">Explore the pathways <ArrowUpRight size={16} aria-hidden="true" /></a>
                <a className="award-link" href="/courses">Browse courses <ArrowRight size={16} aria-hidden="true" /></a>
              </div>
            </div>
            <figure className="award-manuscript">
              <img
                src="/__mockup/images/atelier-ustadh-ibrahim-manuscript.png"
                alt="An illuminated Qur’anic manuscript open on a traditional wooden book stand"
              />
              <figcaption><span>01 / THE RECITATION ARTS</span><span>Study carried with care</span></figcaption>
              <div className="award-hero-stamp" aria-hidden="true">اقرأ</div>
            </figure>
          </div>
          <a className="award-scroll" href="#welcome"><span>Scroll to explore</span><ArrowDown size={15} aria-hidden="true" /></a>
          <div className="award-hero-index" aria-hidden="true">01</div>
        </section>

        <section className="award-welcome" id="welcome" aria-labelledby="welcome-title">
          <div className="award-section-index"><span>02</span><i /> THE INSTITUTE</div>
          <div className="award-welcome-body">
            <p className="award-kicker">A welcome from Al-Raajih</p>
            <h2 id="welcome-title">A living tradition.<br /><em>A shared journey.</em></h2>
            <div className="award-welcome-bottom">
              <p>Discover the learning community, its approach and the tradition that informs our work.</p>
              <a className="award-underlink" href="/about">Get to know the institute <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
          </div>
          <div className="award-welcome-mark" aria-hidden="true">عِلْم</div>
        </section>

        <section className="award-film" aria-label="Introduction to Al-Raajih Institute">
          <div className="award-film-label"><Play size={13} aria-hidden="true" /> AN INTRODUCTION</div>
          <div className="award-video">
            <iframe
              src="https://www.youtube-nocookie.com/embed/YMDcV2ccw-U?rel=0&playsinline=1"
              title="Introduction to Al-Raajih Institute"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <a href="https://www.youtube.com/watch?v=YMDcV2ccw-U" target="_blank" rel="noopener noreferrer">
            Open video on YouTube <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </section>

        <section className="award-pathways" id="pathways" aria-labelledby="pathways-title">
          <div className="award-pathways-head">
            <div className="award-section-index"><span>03</span><i /> A GUIDED PROGRESSION</div>
            <h2 id="pathways-title">Find your<br /><em>line of study.</em></h2>
            <p>Published study guides set out the stages of learning. They describe progression, not current enrolment.</p>
          </div>
          <div className="award-pathway-grid">
            <a className="award-pathway award-pathway-quran" href="/roadmap#quran">
              <span className="award-pathway-meta"><span>01 / QUR’AN</span><BookOpen size={19} aria-hidden="true" /></span>
              <span className="award-pathway-count">07</span>
              <span className="award-pathway-title">Qur’an<br /><em>studies</em></span>
              <span className="award-pathway-desc">Seven stages · From Qaaidah essentials to the recitation traditions</span>
              <span className="award-pathway-cta">View the seven-stage guide <ArrowUpRight size={16} aria-hidden="true" /></span>
            </a>
            <a className="award-pathway award-pathway-arabic" href="/roadmap#arabic">
              <span className="award-pathway-meta"><span>02 / ARABIC</span><BookOpen size={19} aria-hidden="true" /></span>
              <span className="award-pathway-count">03</span>
              <span className="award-pathway-title">Arabic<br /><em>studies</em></span>
              <span className="award-pathway-desc">Three stages · From foundational essentials to advanced study</span>
              <span className="award-pathway-cta">View the three-stage guide <ArrowUpRight size={16} aria-hidden="true" /></span>
            </a>
          </div>
          <a className="award-full-roadmap" href="/roadmap">See the full learning roadmap <ArrowRight size={15} aria-hidden="true" /></a>
        </section>

        <section className="award-scholars" aria-labelledby="scholars-title">
          <div className="award-scholars-intro">
            <div className="award-section-index"><span>04</span><i /> SCHOLARSHIP &amp; GUIDANCE</div>
            <h2 id="scholars-title">Grounded in<br /><em>scholarship.</em></h2>
            <p>Our learning is informed by scholars whose expertise spans Qur’anic sciences, recitation and Arabic.</p>
            <a className="award-underlink" href="/about">More about the institute <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
          <div className="award-scholar-list">
            {scholars.map((scholar) => (
              <article className="award-scholar" key={scholar.index}>
                <div className="award-scholar-index">{scholar.index}<span>{scholar.field}</span></div>
                <figure className="award-scholar-portrait">
                  <img src={scholar.image} alt={`Portrait of ${scholar.name}`} loading="lazy" />
                </figure>
                <div className="award-scholar-content">
                  <div className="award-scholar-name">
                    <h3>{scholar.name}</h3>
                    <p lang="ar" dir="rtl">{scholar.arabic}</p>
                  </div>
                  <p className="award-scholar-description">{scholar.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="award-course" aria-labelledby="course-title">
          <div className="award-course-side">
            <span className="award-section-index"><span>05</span><i /> IN THE COURSE LIBRARY</span>
            <span className="award-course-class">TAJWĪD · POEM STUDY</span>
            <h2 id="course-title">Tuhfatul<br /><em>Atfaal</em></h2>
            <p>Explore a guided sharḥ of the poem’s core tajwīd rules with Ustadh Ibrahim. Weekly lessons begin 17 October.</p>
            <a className="award-button" href="/courses/tuhfatul-atfaal">View course · £45 <ArrowUpRight size={15} aria-hidden="true" /></a>
            <a className="award-course-more" href="/courses">Discover all courses <ArrowRight size={15} aria-hidden="true" /></a>
          </div>
          <figure className="award-course-image">
            <img src="/__mockup/images/atelier-ustadh-ibrahim-manuscript.png" alt="Illuminated Arabic manuscript open on a wooden book stand" loading="lazy" />
            <figcaption>THE RECITATION ARTS <i /> AL-RAAJIH</figcaption>
            <span className="award-course-number" aria-hidden="true">05</span>
          </figure>
        </section>

        <section className="award-last-call" aria-labelledby="last-title">
          <div className="award-last-index">AL-RAAJIH INSTITUTE · LONDON</div>
          <div className="award-last-content">
            <p className="award-kicker">Where would you like to begin?</p>
            <h2 id="last-title">Make room for<br /><em>meaningful study.</em></h2>
            <div className="award-last-links">
              <a className="award-button" href="/courses">Explore courses <ArrowUpRight size={15} aria-hidden="true" /></a>
              <a className="award-last-portal" href="/sign-in">Learner portal <ArrowRight size={15} aria-hidden="true" /></a>
            </div>
          </div>
          <div className="award-last-note">Knowledge, carried with care.</div>
        </section>
      </main>

      <footer className="award-footer">
        <a className="award-footer-brand" href="/" aria-label="Al-Raajih Institute home">
          <img src="/__mockup/images/al-raajih-logo.png" alt="Al-Raajih Institute" />
          <span>Authentic Qur’anic education, guided by tradition.</span>
        </a>
        <nav aria-label="Footer navigation">
          {navLinks.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
          <a href="/study">Choose a study path</a>
        </nav>
        <span className="award-copyright">© Al-Raajih Institute</span>
      </footer>
    </div>
  );
}
