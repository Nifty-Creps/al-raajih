import "./_group.css";

const image = "/__mockup/images/atelier-ustadh-ibrahim-manuscript.png";

export function Current() {
  return (
    <div className="raajih-page">
      <section className="raajih-hero" aria-labelledby="course-title">
        <div className="raajih-layout">
          <div className="raajih-copy">
            <p className="raajih-eyebrow">Sharḥ of <span>·</span> Al-Raajih Institute</p>
            <h1 className="raajih-title" id="course-title">Tuhfatul<em>Atfaal.</em></h1>
            <p className="raajih-description">Live lessons every two weeks, beginning 15 October.</p>
            <div className="raajih-guide">
              <span className="raajih-guide-mark" aria-hidden="true">I</span>
              <span className="raajih-guide-copy">
                <span className="raajih-guide-label">Instructor</span>
                <span className="raajih-guide-name">Ustadh Ibrahim</span>
              </span>
            </div>
            <a className="raajih-scroll" href="#enquire">Enquire about the course <span aria-hidden="true">↓</span></a>
          </div>
          <figure className="raajih-art-wrap">
            <div className="raajih-art">
              <img className="raajih-art-image" src={image} alt="An illuminated Arabic manuscript open on a wooden book stand" />
              <span className="raajih-art-kicker">Live lessons · Begins 15 October</span>
              <div className="raajih-art-content">
                <div className="raajih-art-rule" aria-hidden="true" />
                <p className="raajih-arabic" lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</p>
              </div>
            </div>
            <div className="raajih-seal" role="group" aria-label="Course fee, £45">
              <strong>£45</strong>
              <span>course fee</span>
            </div>
            <figcaption className="raajih-figure-note">Every two weeks</figcaption>
          </figure>
        </div>
      </section>
    </div>
  );
}