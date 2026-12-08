import "./_group.css";
import "./Preview.css";

const topics = [
  {
    number: "01",
    label: "THE POEM",
    title: "Tuhfatul Atfaal",
    description: "A teacher-led sharḥ of the poem and the rulings it sets out.",
  },
  {
    number: "02",
    label: "NŪN SĀKINAH & TANWĪN",
    title: "Four key rulings",
    description: "Iẓhār, idghām, iqlāb and ikhfāʾ, explained through the text.",
  },
  {
    number: "03",
    label: "MĪM SĀKINAH & MADD",
    title: "Continue the study",
    description: "The rulings of mīm sākinah and the letters of madd.",
  },
];

export function Preview() {
  return (
    <section className="course-preview" aria-labelledby="preview-title">
      <div className="course-preview-inner">
        <div className="preview-overline">
          <span>THE COURSE</span>
          <span className="preview-overline-mark" aria-hidden="true" />
          <span>AL-RAAJIH INSTITUTE</span>
        </div>

        <div className="preview-heading">
          <div>
            <p className="preview-eyebrow">A SHARḤ OF THE POEM</p>
            <h2 id="preview-title">What you’ll<br /><em>study.</em></h2>
          </div>
          <div className="preview-intro">
            <p className="preview-arabic" lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</p>
            <p>A guided explanation of Tuhfatul Atfaal and its central tajwīd rulings, taught live with Ustadh Ibrahim.</p>
          </div>
        </div>

        <div className="preview-topics">
          {topics.map((topic) => (
            <article className="preview-topic" key={topic.number}>
              <div className="preview-topic-meta">
                <span>{topic.number}</span>
                <span>{topic.label}</span>
              </div>
              <h3>{topic.title}</h3>
              <p>{topic.description}</p>
              <span className="preview-topic-rule" aria-hidden="true" />
            </article>
          ))}
        </div>

        <div className="preview-facts" aria-label="Course information">
          <div className="preview-fact">
            <span>LIVE LESSONS</span>
            <strong>Every two weeks</strong>
          </div>
          <div className="preview-fact">
            <span>BEGINS</span>
            <strong>15 October</strong>
          </div>
          <div className="preview-fact preview-fact--fee">
            <span>COURSE FEE</span>
            <strong>£45</strong>
          </div>
          <a className="preview-cta" href="#enquire">
            Enquire about the course <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}