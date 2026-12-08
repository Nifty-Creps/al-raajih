import { useEffect, useState } from "react";
import "./_group.css";
import "./Forms.css";
import "./Hadith.css";

const hadithEntries = [
  {
    arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
    translation: "The best among you are those who learn the Qur’an and teach it.",
    citation: "Sahih al-Bukhari 5027",
    href: "https://sunnah.com/bukhari:5027",
  },
  {
    arabic: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ",
    translation: "He who treads the path in search of knowledge, Allah would make that path easy, leading to Paradise for him.",
    citation: "Sahih Muslim 2699a",
    href: "https://sunnah.com/muslim:2699a",
  },
  {
    arabic: "مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ",
    translation: "If Allah wants to do good to a person, He makes him comprehend the religion.",
    citation: "Sahih al-Bukhari 71",
    href: "https://sunnah.com/bukhari:71",
  },
];

export default function HadithAuthFrame() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [previewNotice, setPreviewNotice] = useState("");
  const activeHadith = hadithEntries[activeIndex];

  useEffect(() => {
    if (isPaused) return;
    const rotation = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % hadithEntries.length);
    }, 8000);
    return () => window.clearInterval(rotation);
  }, [activeIndex, isPaused]);

  const moveBy = (amount: number) => {
    setActiveIndex((current) => (current + amount + hadithEntries.length) % hadithEntries.length);
  };
  const showPreviewNotice = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    setPreviewNotice("This sign-in screen is a visual preview; account actions are not connected.");
  };

  return (
    <main className="hadith-auth">
      <header className="hadith-header">
        <a className="hadith-brand" href="/" aria-label="Al-Raajih Institute course home">
          <img className="hadith-logo" src="/__mockup/images/al-raajih-logo.png" alt="Al-Raajih Institute" />
        </a>
        <a className="hadith-course-link" href="/" onClick={showPreviewNotice}>
          Return to course <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section className="hadith-main" aria-label="Sign in to Al-Raajih Institute">
        <section className="hadith-quote-panel" aria-label="A hadith to accompany your study">
          <p className="hadith-kicker">A word to carry into your study</p>
          <div key={activeIndex} aria-live="polite" aria-atomic="true">
            <p className="hadith-arabic" lang="ar" dir="rtl">{activeHadith.arabic}</p>
            <p className="hadith-translation">“{activeHadith.translation}”</p>
            <a className="hadith-source" href={activeHadith.href} target="_blank" rel="noreferrer">
              {activeHadith.citation}<span aria-hidden="true">↗</span>
            </a>
          </div>
          <nav className="hadith-carousel-controls" aria-label="Hadith carousel controls">
            <button className="hadith-arrow" type="button" onClick={() => moveBy(-1)} aria-label="Previous hadith">‹</button>
            <span className="hadith-position" aria-live="off">{String(activeIndex + 1).padStart(2, "0")} / 03</span>
            <button className="hadith-arrow" type="button" onClick={() => moveBy(1)} aria-label="Next hadith">›</button>
            <button
              className="hadith-pause"
              type="button"
              onClick={() => setIsPaused((paused) => !paused)}
              aria-pressed={isPaused}
              aria-label={isPaused ? "Resume automatic hadith rotation" : "Pause automatic hadith rotation"}
            >
              {isPaused ? "Resume" : "Pause"}
            </button>
          </nav>
        </section>

        <section className="hadith-signin" aria-labelledby="hadith-title">
          <div className="hadith-welcome">
            <p className="hadith-welcome-kicker">RETURN TO YOUR STUDY</p>
            <h1 id="hadith-title">Welcome back.</h1>
            <p className="hadith-welcome-copy">Your guided reading of Tuhfatul Atfaal with Ustadh Ibrahim is here when you’re ready.</p>
          </div>
          <div className="auth-card">
            <p className="auth-card-intro">Sign in to pick up where your recitation study left off.</p>
            <form className="auth-form" onSubmit={showPreviewNotice}>
              <div className="auth-field">
                <label htmlFor="hadith-preview-email">Email address</label>
                <input id="hadith-preview-email" type="email" autoComplete="email" placeholder="you@example.com" readOnly />
              </div>
              <div className="auth-field">
                <label htmlFor="hadith-preview-password">Password</label>
                <input id="hadith-preview-password" type="password" autoComplete="current-password" placeholder="Your password" readOnly />
              </div>
              <div className="auth-inline-link">
                <a href="#forgot" onClick={showPreviewNotice}>Forgot your password?</a>
              </div>
              <p className="auth-small-note">
                Need to confirm your email? <a href="#verify" onClick={showPreviewNotice}>Request a new verification link</a>
              </p>
              <button className="auth-submit" type="submit">Sign in to your study</button>
            </form>
            <p className="auth-switch">New to the course? <a href="#signup" onClick={showPreviewNotice}>Create a student account</a></p>
            <p className="auth-small-note">Administrator? <a href="#admin" onClick={showPreviewNotice}>Sign in to the admin portal</a></p>
            {previewNotice && <p className="hadith-preview-notice" role="status">{previewNotice}</p>}
          </div>
        </section>
      </section>

      <footer className="hadith-footer">
        <span>AL-RAAJIH INSTITUTE</span>
        <i className="hadith-footer-mark" aria-hidden="true" />
        <span>A GUIDED STUDY · TUHFATUL ATFAAL</span>
      </footer>
    </main>
  );
}