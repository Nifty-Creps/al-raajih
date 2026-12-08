import "./_group.css";
import "./Refined.css";

const image = "/__mockup/images/atelier-ustadh-ibrahim-manuscript.png";

export function Refined() {
  return (
    <div className="raajih-page">
      <section className="raajih-hero raajih-hero--refined" aria-labelledby="refined-course-title">
        <div className="raajih-layout">
          <div className="raajih-copy">
            <p className="raajih-eyebrow">Live tajwīd study <span>·</span> Al-Raajih Institute</p>
            <h1 className="raajih-title raajih-title--balanced" id="refined-course-title">Tuhfatul <em>Atfaal</em></h1>
            <p className="raajih-description">
              Study the poem’s core tajwīd rules in a guided sharḥ.
            </p>
            <div className="raajih-hero-details">
              <div className="raajih-guide">
                <span className="raajih-guide-mark" aria-hidden="true">I</span>
                <span className="raajih-guide-copy">
                  <span className="raajih-guide-label">Instructor</span>
                  <span className="raajih-guide-name">Ustadh Ibrahim</span>
                </span>
              </div>
              <div className="raajih-hero-meta" aria-label="Course schedule">
                <div>
                  <span>Lessons</span>
                  <strong>Every two weeks</strong>
                </div>
                <div>
                  <span>Begins</span>
                  <strong>15 October</strong>
                </div>
              </div>
            </div>
            <a className="raajih-scroll" href="#enquire">Ask about the course <span aria-hidden="true">↓</span></a>
          </div>
          <figure className="raajih-art-wrap">
            <div className="raajih-art">
              <img className="raajih-art-image" src={image} alt="An illuminated Arabic manuscript open on a wooden book stand" />
              <div className="raajih-art-content">
                <div className="raajih-art-rule" aria-hidden="true" />
                  <p className="raajih-arabic" lang="ar" dir="rtl">
                    <span>تُحْفَةُ</span>{" "}
                    <span>الأَطْفَال</span>
                  </p>
                  <p className="raajih-arabic-subtitle" lang="ar" dir="rtl">شَرْح</p>
              </div>
            </div>
          </figure>
        </div>
      </section>
    </div>
  );
}