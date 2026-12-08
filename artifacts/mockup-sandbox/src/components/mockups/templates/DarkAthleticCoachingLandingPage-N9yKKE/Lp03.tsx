import React from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check } from "lucide-react";
import "./Lp03.css";

const enquiryUrl = "https://al-raajih.com";

export default function Lp03() {
  return (
    <main id="course" className="raajih-hero">
      <div className="raajih-topline">AL-RAAJIH LEARNING <span>·</span> STUDY WITH PURPOSE</div>
      <div className="raajih-grid">
        <header className="raajih-header">
          <a href="#course" className="raajih-brand" aria-label="Al-Raajih course home">
            <span className="raajih-mark"><span /></span>
            <span>AL-RAAJIH</span>
          </a>
          <nav className="raajih-nav" aria-label="Course navigation">
            <a href="#course">The course</a>
            <a href="#study">What you’ll study</a>
            <a href="#fee">Course fee</a>
          </nav>
          <a className="raajih-nav-cta" href={enquiryUrl} target="_blank" rel="noreferrer">
            Enquire now <ArrowUpRight size={14} />
          </a>
        </header>

        <section className="raajih-content" aria-labelledby="course-title">
          <div className="raajih-eyebrow"><span /> TAJWEED STUDIES <b>·</b> AL-RAAJIH</div>
          <h1 id="course-title">Explanation of <em>Tuhfatul Atfaal.</em></h1>
          <p className="raajih-intro">
            A considered study of the celebrated poem on the foundational rules of tajweed —
            explained with clarity, so its lessons can live in your recitation.
          </p>

          <div className="raajih-actions">
            <a className="raajih-primary" href={enquiryUrl} target="_blank" rel="noreferrer">
              Enquire about the course <ArrowRight size={16} />
            </a>
            <a className="raajih-secondary" href="#study">
              Discover the course <ArrowDown size={14} />
            </a>
          </div>

          <div className="raajih-facts" id="fee">
            <div><span>SUBJECT</span><strong>Qur’anic recitation</strong></div>
            <div><span>CLASSICAL TEXT</span><strong>Tuhfatul Atfaal</strong></div>
            <div><span>COURSE FEE</span><strong>£45 · one-off</strong></div>
          </div>
        </section>

        <aside className="raajih-art" id="study" aria-label="Course overview">
          <div className="art-orbit art-orbit-one" />
          <div className="art-orbit art-orbit-two" />
          <div className="art-note art-note-top"><BookOpen size={17} /><span>A STUDY IN TAJWEED</span></div>
          <div className="manuscript">
            <div className="manuscript-kicker"><span /> THE CLASSICAL POEM <span /></div>
            <div className="arabic-title" lang="ar" dir="rtl">تُحْفَةُ<br />الأَطْفَال</div>
            <div className="manuscript-divider"><i /></div>
            <p className="manuscript-title">A poem, explained</p>
            <p className="manuscript-copy">Explore the text and its essential tajweed principles, with a clear path for learning.</p>
            <div className="manuscript-foot"><span>AL-RAAJIH</span><span>CLASSICAL KNOWLEDGE · CLEARLY TAUGHT</span></div>
          </div>
          <div className="art-note art-note-bottom">
            <span className="note-icon"><Check size={15} /></span>
            <span><strong>Clear principles</strong><small>Build understanding for recitation.</small></span>
          </div>
        </aside>

        <footer className="raajih-footer">
          <span>EXPLANATION OF TUHFATUL ATFAAL · TAJWEED COURSE</span>
          <a href={enquiryUrl} target="_blank" rel="noreferrer">AL-RAAJIH.COM <ArrowUpRight size={12} /></a>
        </footer>
      </div>
    </main>
  );
}