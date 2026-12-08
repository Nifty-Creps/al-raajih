import "./_group.css";
import "./artwork.css";
import "./refined.css";

const image = "/__mockup/images/atelier-ustadh-ibrahim-manuscript.png";

export function Refined() {
  return (
    <main className="artwork-stage">
      <div className="artwork-card artwork-card--refined">
        <img
          className="artwork-image"
          src={image}
          alt="An illuminated Arabic manuscript open on a wooden book stand"
        />
        <div className="artwork-content artwork-content--refined">
          <p className="artwork-subtitle artwork-subtitle--refined" lang="ar" dir="rtl">
            شَرْح
          </p>
          <div className="artwork-rule artwork-rule--refined" aria-hidden="true" />
          <p className="artwork-arabic artwork-arabic--refined" lang="ar" dir="rtl">
            <span>تُحْفَةُ</span>{" "}
            <span>الأَطْفَال</span>
          </p>
        </div>
      </div>
    </main>
  );
}