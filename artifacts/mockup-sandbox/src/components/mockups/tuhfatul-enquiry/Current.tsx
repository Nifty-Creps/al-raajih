import { useState, type FormEvent } from "react";
import "./_group.css";

export function Current() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <main className="raajih-page">
      <section className="raajih-enquire" aria-labelledby="enquire-title">
        <div className="raajih-enquire-inner">
          <div>
            <p className="raajih-path-kicker">Tuhfatul Atfaal</p>
            <h2 className="raajih-path-title" id="enquire-title">
              Enquire about the course.
            </h2>
            <p className="raajih-note">Enquiry only. No payment is taken.</p>
          </div>

          <form className="raajih-form" onSubmit={onSubmit}>
            <div className="raajih-field">
              <label htmlFor="current-enquiry-name">Name</label>
              <input
                id="current-enquiry-name"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="raajih-field">
              <label htmlFor="current-enquiry-email">Email</label>
              <input
                id="current-enquiry-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="raajih-field">
              <label htmlFor="current-enquiry-message">Message</label>
              <textarea
                id="current-enquiry-message"
                name="message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
              />
            </div>
            <div className="raajih-field">
              <label className="raajih-consent">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                />
                <span>
                  I agree to Al-Raajih Institute storing my details so they can
                  respond to this course enquiry.
                </span>
              </label>
            </div>
            <button className="raajih-submit" type="submit">
              Send enquiry <span aria-hidden="true">↗</span>
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}