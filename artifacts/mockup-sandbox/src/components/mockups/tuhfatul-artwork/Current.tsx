import "./_group.css";
import "./artwork.css";

const image = "/__mockup/images/atelier-ustadh-ibrahim-manuscript.png";

export function Current() {
  return (
    <main className="artwork-stage">
      <div className="artwork-card artwork-card--current">
        <img
          className="artwork-image"
          src={image}
          alt="An illuminated Arabic manuscript open on a wooden book stand"
        />
        <div className="artwork-content artwork-content--current">
          <div className="artwork-rule" aria-hidden="true" />
          <p className="artwork-arabic artwork-arabic--current" lang="ar" dir="rtl">
            <span>تُحْفَةُ</span>{" "}
            <span>الأَطْفَال</span>
          </p>
          <p className="artwork-subtitle artwork-subtitle--current" lang="ar" dir="rtl">
            شَرْح
          </p>
        </div>
      </div>
    </main>
  );
}