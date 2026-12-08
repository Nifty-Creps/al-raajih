import "../tuhfatul-course-landing/_group.css";
import "../tuhfatul-course-landing/course.css";
import "../tuhfatul-course-landing/Current.css";
import "../tuhfatul-course-landing/Palette.css";
import "../tuhfatul-course-landing/LightEditorial.css";

export function Current() {
  return (
    <div className="polished-course">
      <div className="raajih-page">
        <main>
          <section
            className="raajih-preview"
            id="details"
            aria-labelledby="preview-title"
          >
            <div className="raajih-preview-inner">
              <div className="raajih-preview-heading">
                <div>
                  <p className="raajih-preview-eyebrow">A sharḥ of the poem</p>
                  <h2 id="preview-title">
                    What you’ll
                    <br />
                    <em>study.</em>
                  </h2>
                </div>
                <div className="raajih-preview-intro">
                  <p className="raajih-preview-arabic" lang="ar" dir="rtl">
                    تُحْفَةُ الأَطْفَال
                  </p>
                  <p>
                    A guided explanation of Tuhfatul Atfaal and its central
                    tajwīd rulings, taught live with Ustadh Ibrahim.
                  </p>
                </div>
              </div>

              <div className="raajih-preview-topics">
                <article className="raajih-preview-topic">
                  <div className="raajih-preview-topic-meta">
                    <span>01</span>
                    <span>The poem</span>
                  </div>
                  <h3>Tuhfatul Atfaal</h3>
                  <p>
                    A teacher-led sharḥ of the poem and the rulings it sets
                    out.
                  </p>
                  <span
                    className="raajih-preview-topic-rule"
                    aria-hidden="true"
                  />
                </article>
                <article className="raajih-preview-topic">
                  <div className="raajih-preview-topic-meta">
                    <span>02</span>
                    <span>Nūn sākinah &amp; tanwīn</span>
                  </div>
                  <h3>Four key rulings</h3>
                  <p>
                    Iẓhār, idghām, iqlāb and ikhfāʾ, explained through the
                    text.
                  </p>
                  <span
                    className="raajih-preview-topic-rule"
                    aria-hidden="true"
                  />
                </article>
                <article className="raajih-preview-topic">
                  <div className="raajih-preview-topic-meta">
                    <span>03</span>
                    <span>Mīm sākinah &amp; madd</span>
                  </div>
                  <h3>Continue the study</h3>
                  <p>The rulings of mīm sākinah and the letters of madd.</p>
                  <span
                    className="raajih-preview-topic-rule"
                    aria-hidden="true"
                  />
                </article>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}