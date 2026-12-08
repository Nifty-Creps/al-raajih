import { type ReactNode } from "react";
import { Link } from "wouter";
import "@/styles/track-selection.css";
import "@/styles/track-selection-refined.css";
import { usePublicPageMeta } from "@/components/public-site-shell";

const instituteLogo = `${import.meta.env.BASE_URL}images/al-raajih-logo.png`;

function GatewayFrame({ children }: { children: ReactNode }) {
  return (
    <div className="raajih-gateway">
      <header className="raajih-gateway__header">
        <Link className="raajih-gateway__brand" href="/" aria-label="Al-Raajih Institute home">
          <img src={instituteLogo} alt="Al-Raajih Institute" />
        </Link>
        <p className="raajih-gateway__header-note">A place to begin</p>
      </header>
      {children}
      <footer className="raajih-gateway__footer">
        <span>Al-Raajih Institute</span>
        <span>Learning pathways</span>
      </footer>
    </div>
  );
}

export default function TrackSelectionPage() {
  usePublicPageMeta("Choose a Study Path", "Choose a Qur’an or Arabic study pathway at Al-Raajih Institute and explore the available areas of learning.");
  return (
    <div className="rr-gateway rr-gateway--path-redesign">
      <div className="rr-grain" aria-hidden="true" />
      <header className="rr-header">
        <Link className="rr-brand" href="/" aria-label="Al-Raajih Institute home">
          <img src={instituteLogo} alt="Al-Raajih Institute" />
        </Link>
        <div className="rr-header-note">
          <span className="rr-note-rule" aria-hidden="true" />
          <span>A place to begin</span>
        </div>
      </header>

      <main className="rr-main">
        <section className="rr-intro" aria-labelledby="rr-title">
          <h1 className="rr-title" id="rr-title">Choose a <em>path</em></h1>
          <p className="rr-description">Choose an area of study to explore.</p>
          <div className="rr-divider" aria-hidden="true"><span /><i /><span /></div>
        </section>

        <nav className="rr-pathways" aria-label="Choose a study track">
          <Link className="rr-path rr-path--quran" href="/courses" aria-label="Explore Qur’an studies">
            <div className="rr-path-head">
              <span className="rr-index">01</span>
              <span className="rr-arabic" lang="ar" dir="rtl">القرآن</span>
            </div>
            <div className="rr-path-body">
              <h2>Qur’an</h2>
            </div>
            <div className="rr-path-foot">
              <span>Explore Qur’an studies</span>
              <span className="rr-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </span>
            </div>
          </Link>

          <Link className="rr-path rr-path--arabic" href="/courses/arabic" aria-label="Explore Arabic studies">
            <div className="rr-path-head">
              <span className="rr-index">02</span>
              <span className="rr-arabic" lang="ar" dir="rtl">العربية</span>
            </div>
            <div className="rr-path-body">
              <h2>Arabic</h2>
            </div>
            <div className="rr-path-foot">
              <span>Explore Arabic studies</span>
              <span className="rr-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </span>
            </div>
          </Link>
        </nav>
      </main>

      <footer className="rr-footer">
        <span>Al-Raajih Institute</span>
        <span>Learning pathways</span>
      </footer>
    </div>
  );
}

export function ArabicComingSoonPage() {
  usePublicPageMeta("Arabic Courses", "Arabic courses are coming soon at Al-Raajih Institute. Contact us to learn about the Arabic study pathway.");
  return (
    <GatewayFrame>
      <main className="raajih-gateway__main">
        <section className="raajih-gateway__soon" aria-labelledby="arabic-coming-soon-title">
          <p className="raajih-gateway__eyebrow">Arabic studies</p>
          <h1 className="raajih-gateway__title" id="arabic-coming-soon-title">
            Arabic courses <em>coming soon</em>
          </h1>
          <p className="raajih-gateway__soon-copy">
            Arabic courses are on their way. In the meantime, you can return to the study paths.
          </p>
          <Link className="raajih-gateway__return" href="/">
            <span aria-hidden="true">←</span>
            Back to study paths
          </Link>
        </section>
      </main>
    </GatewayFrame>
  );
}
