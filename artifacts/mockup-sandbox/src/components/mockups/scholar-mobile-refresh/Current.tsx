import "./_group.css";

export function Current() {
  return (
    <div className="scholar-mobile-preview scholar-mobile-preview--current">
      <section className="av-scholars" aria-labelledby="current-scholar-title">
        <div className="av-scholars-heading">
          <p className="av-section-label">
            <span>01</span> KNOWLEDGE &amp; TRANSMISSION
          </p>
          <h2 id="current-scholar-title">Endorsed by leading scholars<span>.</span></h2>
        </div>
        <div className="av-scholar-showcase">
          <article className="av-scholar av-scholar-primary">
            <img
              className="av-scholar-photo"
              src="/__mockup/images/scholar-mobile-refresh/mustafa-al-asaar-corrected.png"
              alt=""
            />
            <span className="av-scholar-field">
              01 <i /> QUR’ANIC SCIENCES
            </span>
            <div className="av-scholar-name">
              <h3>Sheikh Dr Mustafa al Asar</h3>
              <p lang="ar" dir="rtl">الشيخ د. مصطفى الأعصر</p>
            </div>
            <p className="av-scholar-description">
              Professor at Al-Azhar University in Tanta, specialising in Qur’anic and Islamic
              sciences and Arabic. He holds ijazah in the minor and major ways, supervises
              postgraduate research, and is an author.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
