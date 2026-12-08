import "./_group.css";

const instituteLogo = "/__mockup/images/al-raajih-logo.png";

function GatewayFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="raajih-gateway">
      <header className="raajih-gateway__header">
        <a className="raajih-gateway__brand" href="#institute" aria-label="Al-Raajih Institute home">
          <img src={instituteLogo} alt="Al-Raajih Institute" />
        </a>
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

export function Current() {
  return (
    <GatewayFrame>
      <main className="raajih-gateway__main">
        <section className="raajih-gateway__intro" aria-labelledby="track-selection-title">
          <p className="raajih-gateway__eyebrow">Your studies begin here</p>
          <h1 className="raajih-gateway__title" id="track-selection-title">
            Choose a <em>path</em>
          </h1>
          <p className="raajih-gateway__description">
            Begin with the area of study you would like to explore.
          </p>
        </section>

        <nav className="raajih-gateway__tracks" aria-label="Choose a study track">
          <a className="raajih-gateway__track" href="#quran" aria-label="Explore Qur’an studies">
            <div className="raajih-gateway__track-top">
              <span className="raajih-gateway__track-index">01 / STUDY PATH</span>
              <span className="raajih-gateway__track-mark" aria-hidden="true">القرآن</span>
            </div>
            <h2 className="raajih-gateway__track-name">Qur’an</h2>
            <div className="raajih-gateway__track-bottom">
              <span>Explore Qur’an studies</span>
              <span className="raajih-gateway__arrow" aria-hidden="true">↗</span>
            </div>
          </a>

          <a className="raajih-gateway__track" href="#arabic" aria-label="Explore Arabic studies">
            <div className="raajih-gateway__track-top">
              <span className="raajih-gateway__track-index">02 / STUDY PATH</span>
              <span className="raajih-gateway__track-mark" aria-hidden="true">العربية</span>
            </div>
            <h2 className="raajih-gateway__track-name">Arabic</h2>
            <div className="raajih-gateway__track-bottom">
              <span>Explore Arabic studies</span>
              <span className="raajih-gateway__arrow" aria-hidden="true">↗</span>
            </div>
          </a>
        </nav>
      </main>
    </GatewayFrame>
  );
}
