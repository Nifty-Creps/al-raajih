import { useState, type FormEvent } from "react";
import "./_group.css";
import "./EditorialInvitation.css";

export function EditorialInvitation() {
  const [previewNotice, setPreviewNotice] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPreviewNotice(true);
  }

  return (
    <main className="editorial-invitation">
      <div className="ei-shell">
        <header className="ei-masthead" aria-label="Al-Raajih Institute">
          <span className="ei-brand">Al-Raajih Institute</span>
        </header>

        <section className="ei-opening" aria-labelledby="ei-title">
          <div className="ei-opening-meta">
            <span className="ei-rule" aria-hidden="true" />
            <p>Tuhfatul Atfaal</p>
          </div>
          <h1 id="ei-title">
            A thoughtful
            <br />
            place to <em>begin.</em>
          </h1>
        </section>

        <div className="ei-content">
          <section className="ei-form-panel" aria-labelledby="ei-form-title">
            <div className="ei-form-heading">
              <h2 id="ei-form-title">Enquire about the course.</h2>
            </div>

            <form className="ei-form" onSubmit={onSubmit}>
              <div className="ei-short-fields">
                <div className="ei-field">
                  <label htmlFor="ei-name">Full name</label>
                  <input
                    id="ei-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                  />
                </div>
                <div className="ei-field">
                  <label htmlFor="ei-email">Email address</label>
                  <input
                    id="ei-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="ei-field ei-message-field">
                <label htmlFor="ei-message">Your message</label>
                <textarea
                  id="ei-message"
                  name="message"
                  rows={4}
                  required
                />
              </div>

              <label className="ei-consent" htmlFor="ei-consent">
                <input id="ei-consent" name="consent" type="checkbox" required />
                <span>
                  I agree to Al-Raajih Institute storing my details so they can
                  respond to this course enquiry.
                </span>
              </label>

              <div className="ei-submit-row">
                <button type="submit" className="ei-submit">
                  <span>Send enquiry</span>
                  <span aria-hidden="true" className="ei-submit-arrow">↗</span>
                </button>
              </div>
              <p className="ei-prototype-copy">
                Preview only. Nothing will be sent or stored.
              </p>
              <p className="ei-status" aria-live="polite">
                {previewNotice ? "This visual prototype does not send enquiries." : ""}
              </p>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}