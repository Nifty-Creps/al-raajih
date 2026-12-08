import { useState, type FormEvent } from "react";
import "./_group.css";
import "./LearnerDesk.css";

export function LearnerDesk() {
  const [notice, setNotice] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(true);
  }

  return (
    <main className="learner-desk">
      <div className="learner-desk__ambient" aria-hidden="true">
        <span className="learner-desk__ambient-label">A place to begin</span>
        <span className="learner-desk__ambient-index">01 — 04</span>
      </div>

      <section className="learner-desk__card" aria-labelledby="learner-desk-title">
        <header className="learner-desk__masthead">
          <div className="learner-desk__seal" aria-hidden="true">AR</div>
          <div className="learner-desk__institute">
            <span>Al-Raajih</span>
            <span>Institute</span>
          </div>
          <span className="learner-desk__folio">COURSE ENQUIRY <i>01</i></span>
        </header>

        <div className="learner-desk__intro">
          <p className="learner-desk__eyebrow"><span /> Tuhfatul Atfaal</p>
          <h1 id="learner-desk-title">Enquire about<br />the course.</h1>
          <p className="learner-desk__intro-copy">
            A question is a good place to begin. Leave a note for Al-Raajih Institute.
          </p>
        </div>

        <form className="learner-desk__form" onSubmit={onSubmit}>
          <div className="learner-desk__section-head">
            <span className="learner-desk__section-number">01</span>
            <span>Your details</span>
            <span className="learner-desk__section-rule" />
          </div>

          <div className="learner-desk__identity-row">
            <div className="learner-desk__field">
              <label htmlFor="learner-desk-name">Full name</label>
              <input
                id="learner-desk-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                required
              />
            </div>
            <div className="learner-desk__field">
              <label htmlFor="learner-desk-email">Email address</label>
              <input
                id="learner-desk-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </div>
          </div>

          <div className="learner-desk__field learner-desk__message-field">
            <label htmlFor="learner-desk-message">What would you like to ask?</label>
            <textarea
              id="learner-desk-message"
              name="message"
              placeholder="Write your question here…"
              required
            />
          </div>

          <label className="learner-desk__consent" htmlFor="learner-desk-consent">
            <input id="learner-desk-consent" name="consent" type="checkbox" required />
            <span className="learner-desk__checkmark" aria-hidden="true" />
            <span className="learner-desk__consent-copy">
              I agree to Al-Raajih Institute storing my details so they can respond to this course enquiry.
            </span>
          </label>

          <div className="learner-desk__reassurance">
            <span className="learner-desk__reassurance-mark" aria-hidden="true">i</span>
            <span><strong>Enquiry only.</strong> No payment is taken.</span>
          </div>

          <button className="learner-desk__submit" type="submit">
            <span>Send enquiry</span>
            <span className="learner-desk__submit-arrow" aria-hidden="true">↗</span>
          </button>
          <p className="learner-desk__prototype-note" aria-live="polite">
            {notice
              ? "This is a visual prototype. Your enquiry has not been sent."
              : "Visual prototype only — this form does not send enquiries."}
          </p>
        </form>

        <footer className="learner-desk__footer">
          <span>Al-Raajih Institute</span>
          <span aria-hidden="true">·</span>
          <span>Tuhfatul Atfaal</span>
        </footer>
      </section>
    </main>
  );
}