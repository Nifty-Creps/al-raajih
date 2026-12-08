import "./_group.css";

export function Current() {
  return (
    <div className="raajih-page">
      <section className="raajih-path" id="details" aria-labelledby="details-title">
        <div className="raajih-path-inner">
          <div className="raajih-path-head">
            <div>
              <p className="raajih-path-kicker">Course details</p>
              <h2 className="raajih-path-title" id="details-title">Tuhfatul Atfaal</h2>
            </div>
            <p className="raajih-path-intro">Sharḥ with Ustadh Ibrahim.</p>
          </div>
          <div className="raajih-steps">
            <article className="raajih-step">
              <span className="raajih-step-no">01</span>
              <h3 className="raajih-step-title">Format</h3>
              <p className="raajih-step-copy">Live lessons every two weeks.</p>
            </article>
            <article className="raajih-step">
              <span className="raajih-step-no">02</span>
              <h3 className="raajih-step-title">Begins</h3>
              <p className="raajih-step-copy">15 October.</p>
            </article>
            <article className="raajih-step">
              <span className="raajih-step-no">03</span>
              <h3 className="raajih-step-title">Fee</h3>
              <p className="raajih-step-copy">£45.</p>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}