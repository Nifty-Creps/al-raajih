import "./Redesigned.css";

const instituteLogo = "/__mockup/images/al-raajih-logo.png";

export function Redesigned() {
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
        <section className="rr-intro" aria-labelledby="rr-title">
          <p className="rr-kicker">Your studies begin here</p>
          <h1 className="rr-title" id="rr-title">Choose a<br /><em>path</em></h1>
          <p className="rr-description">Begin with the area of study you would like to explore.</p>
          <div className="rr-divider" aria-hidden="true"><span /><i /><span /></div>
        </section>

        <nav className="rr-pathways" aria-label="Choose a study track">
          <a className="rr-path rr-path--quran" href="/courses" aria-label="Explore Qur’an studies">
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
              <span className="rr-arrow" aria-hidden="true">↗</span>
            </div>
          </a>
          <a className="rr-path rr-path--arabic" href="/courses/arabic" aria-label="Explore Arabic studies">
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
              <span className="rr-arrow" aria-hidden="true">↗</span>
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
