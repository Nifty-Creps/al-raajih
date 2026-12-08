import "../tuhfatul-course-landing/_group.css";
import "../tuhfatul-course-landing/course.css";
import "../tuhfatul-course-landing/Current.css";
import "../tuhfatul-course-landing/Palette.css";
import "../tuhfatul-course-landing/LightEditorial.css";
import "./Redesigned.css";

export function Redesigned() {
  return (
    <div className="polished-course">
      <div className="raajih-page">
        <main>
          <section
            className="raajih-study"
            id="details"
            aria-labelledby="study-title"
          >
            <div className="raajih-study-inner">
              <div className="raajih-study-heading">
                <div className="raajih-study-title">
                  <p className="raajih-study-eyebrow">A sharḥ of the poem</p>
                  <h2 id="study-title">
                    What you’ll <em>study.</em>
                  </h2>
                </div>
                <div className="raajih-study-intro">
                  <p className="raajih-study-arabic" lang="ar" dir="rtl">
                    تُحْفَةُ الأَطْفَال
                  </p>
                  <p>
                    A guided explanation of Tuhfatul Atfaal and its central
                    tajwīd rulings, taught live with Ustadh Ibrahim.
                  </p>
                </div>
              </div>

              <div className="raajih-study-topics">
                <aside className="raajih-study-folio" aria-hidden="true">
                  <span className="raajih-study-folio-label">01—03</span>
                  <span className="raajih-study-folio-rule" />
                </aside>
                <article className="raajih-study-topic">
                  <div className="raajih-study-topic-meta">
                    <span>01</span>
                    <span>The poem</span>
                  </div>
                  <h3>Tuhfatul Atfaal</h3>
                  <p>
                    A teacher-led sharḥ of the poem and the rulings it sets
                    out.
                  </p>
                </article>
                <article className="raajih-study-topic">
                  <div className="raajih-study-topic-meta">
                    <span>02</span>
                    <span>Nūn sākinah &amp; tanwīn</span>
                  </div>
                  <h3>Four key rulings</h3>
                  <p>
                    Iẓhār, idghām, iqlāb and ikhfāʾ, explained through the
                    text.
                  </p>
                </article>
                <article className="raajih-study-topic">
                  <div className="raajih-study-topic-meta">
                    <span>03</span>
                    <span>Mīm sākinah &amp; madd</span>
                  </div>
                  <h3>Continue the study</h3>
                  <p>The rulings of mīm sākinah and the letters of madd.</p>
                </article>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}