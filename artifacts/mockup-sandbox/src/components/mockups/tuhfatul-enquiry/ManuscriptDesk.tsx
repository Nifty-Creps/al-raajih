import { useState, type FormEvent } from "react";
import "./_group.css";
import "./ManuscriptDesk.css";

export function ManuscriptDesk() {
  const [notice, setNotice] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Preview only — your details have not been sent or stored.");
  }

  return (
    <main className="manuscript-desk">
      <header className="md-masthead">
        <div className="md-wordmark" aria-label="Al-Raajih Institute">
          <span className="md-mark" aria-hidden="true">R</span>
          <span>Al-Raajih Institute</span>
        </div>
        <p className="md-masthead-note">A place for careful study</p>
      </header>

      <section className="md-workspace" aria-labelledby="md-title">
        <div className="md-reading">
          <p className="md-overline"><span>Course enquiry</span><span className="md-overline-rule" aria-hidden="true" /></p>
          <h1 id="md-title">Tuhfatul<br /><em>Atfaal</em></h1>
          <p className="md-intro">Begin with a question.</p>
          <p className="md-copy">
            If you would like to ask about the course, leave a note for Al-Raajih Institute.
          </p>

          <figure className="md-manuscript">
            <img
              src="/__mockup/images/course-lesson-still.png"
              alt="An open manuscript resting on a wooden reading desk"
            />
            <figcaption>
              <span className="md-caption-rule" aria-hidden="true" />
              <span>From the reading desk</span>
            </figcaption>
          </figure>

          <p className="md-assurance">
            <span className="md-assurance-mark" aria-hidden="true">i</span>
            <span><strong>Enquiry only.</strong> No payment is taken.</span>
          </p>
        </div>

        <div className="md-paper" aria-label="Course enquiry form">
          <div className="md-paper-topline">
            <span>Al-Raajih Institute</span>
            <span className="md-folio">01 <i aria-hidden="true">/</i> ENQUIRY</span>
          </div>
          <div className="md-form-heading">
            <p className="md-form-kicker">A note to the institute</p>
            <h2>Write to us.</h2>
            <p>Share your details and what you would like to ask.</p>
          </div>

          <form className="md-form" onSubmit={onSubmit}>
            <div className="md-field">
              <label htmlFor="md-name"><span className="md-field-index">01</span>Full name</label>
              <input id="md-name" name="name" type="text" autoComplete="name" required />
            </div>
            <div className="md-field">
              <label htmlFor="md-email"><span className="md-field-index">02</span>Email address</label>
              <input id="md-email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className="md-field md-message-field">
              <label htmlFor="md-message"><span className="md-field-index">03</span>Your message</label>
              <textarea id="md-message" name="message" rows={4} required />
            </div>
            <div className="md-consent-wrap">
              <input id="md-consent" name="consent" type="checkbox" required />
              <label htmlFor="md-consent">
                I agree to Al-Raajih Institute storing my details so they can respond to this course enquiry.
              </label>
            </div>
            <button className="md-submit" type="submit">
              <span>Send enquiry</span>
              <span className="md-submit-arrow" aria-hidden="true">↗</span>
            </button>
            <p className="md-prototype-note" aria-live="polite">
              {notice || "Visual prototype · no enquiry will be sent"}
            </p>
          </form>
          <div className="md-paper-foot">
            <span>Private correspondence</span>
            <span className="md-foot-rule" aria-hidden="true" />
          </div>
        </div>
      </section>

      <footer className="md-footer">
        <span>AL-RAAJIH INSTITUTE</span>
        <span className="md-footer-line" aria-hidden="true" />
        <span>Tuhfatul Atfaal</span>
      </footer>
    </main>
  );
}