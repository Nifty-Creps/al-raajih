import "./_group.css";

const instituteLogo = "/__mockup/images/al-raajih-logo.png";

export function Current() {
  return (
    <div className="rr-gateway">
      <div className="rr-grain" aria-hidden="true" />
      <header className="rr-header">
        <a className="rr-brand" href="#institute" aria-label="Al-Raajih Institute home">
          <img src={instituteLogo} alt="Al-Raajih Institute" />
        </a>
        <div className="rr-header-note">
          <span className="rr-note-rule" aria-hidden="true" />
          <span>A place to begin</span>
        </div>
      </header>

      <main className="rr-main">
        <section className="rr-intro" aria-labelledby="current-track-title">
          <p className="rr-kicker">Your studies begin here</p>
          <h1 className="rr-title" id="current-track-title">
            Choose a <em>path</em>
          </h1>
          <p className="rr-description">Choose an area of study to explore.</p>
          <div className="rr-divider" aria-hidden="true">
            <span />
            <i />
            <span />
          </div>
        </section>

        <nav className="rr-pathways" aria-label="Choose a study track">
          <a className="rr-path rr-path--quran" href="#quran" aria-label="Explore Qur’an studies">
            <span className="rr-path-watermark" aria-hidden="true">۞</span>
            <div className="rr-path-head">
              <span className="rr-index">01 <span>/</span> STUDY PATH</span>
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
          </a>

          <a className="rr-path rr-path--arabic" href="#arabic" aria-label="Explore Arabic studies">
            <span className="rr-path-watermark" aria-hidden="true">۞</span>
            <div className="rr-path-head">
              <span className="rr-index">02 <span>/</span> STUDY PATH</span>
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
          </a>
        </nav>
      </main>

      <footer className="rr-footer">
        <span>Al-Raajih Institute</span>
        <span>Learning pathways</span>
      </footer>
    </div>
  );
}
