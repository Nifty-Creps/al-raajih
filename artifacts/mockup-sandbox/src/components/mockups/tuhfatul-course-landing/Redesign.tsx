import { useState, type FormEvent } from "react";
import "./_group.css";
import "./Redesign.css";

type Errors = { name?: string; email?: string; message?: string; consent?: string };

const MANUSCRIPT_IMAGE = "/__mockup/images/atelier-ustadh-ibrahim-manuscript.png";
const INSTITUTE_LOGO = "/__mockup/images/al-raajih-logo.png";

export function Redesign() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [previewNotice, setPreviewNotice] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPreviewNotice("");

    const nextErrors: Errors = {};
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();
    if (cleanName.length < 2 || cleanName.length > 120) {
      nextErrors.name = "Enter your name (2 to 120 characters).";
    }
    if (cleanEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = "Enter a valid email address (up to 254 characters).";
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 3000) {
      nextErrors.message = "Your message should be between 10 and 3000 characters.";
    }
    if (!consent) {
      nextErrors.consent = "Please agree to us storing your details for this enquiry.";
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      const first = (["name", "email", "message", "consent"] as const).find((key) => nextErrors[key]);
      if (first) document.getElementById(`redesign-enquiry-${first}`)?.focus();
      return;
    }

    setPreviewNotice("This design preview does not send enquiries. Use the live course page to get in touch.");
  }

  const fieldError = (key: keyof Errors) =>
    errors[key]
      ? { "aria-invalid": true as const, "aria-describedby": `redesign-enquiry-${key}-error` }
      : {};
  const errorMessage = (key: keyof Errors) =>
    errors[key] ? (
      <p className="rr-error" id={`redesign-enquiry-${key}-error`}>
        {errors[key]}
      </p>
    ) : null;

  return (
    <div className="raajih-redesign" id="top">
      <header className="rr-header">
        <a className="rr-brand" href="#top" aria-label="Al-Raajih Institute, top of page">
          <img src={INSTITUTE_LOGO} alt="Al-Raajih Institute" />
        </a>
        <a className="rr-portal" href="#top">Portal</a>
      </header>

      <main>
        <section className="rr-hero" aria-labelledby="rr-course-title">
          <div className="rr-hero-copy">
            <p className="rr-eyebrow">Live tajwīd study <span>·</span> Al-Raajih Institute</p>
            <h1 id="rr-course-title">Tuhfatul <em>Atfaal</em></h1>
            <p className="rr-description">Study the poem’s core tajwīd rules in a guided sharḥ.</p>

            <div className="rr-course-lines">
              <div className="rr-instructor">
                <span className="rr-instructor-seal" aria-hidden="true">I</span>
                <span className="rr-instructor-copy">
                  <span className="rr-label">Instructor</span>
                  <span className="rr-instructor-name">Ustadh Ibrahim</span>
                </span>
              </div>
              <div className="rr-meta" aria-label="Course details">
                <div><span>Lessons</span><strong>Twice weekly</strong></div>
                <div><span>Begins</span><strong>15 October</strong></div>
                <div><span>Course fee</span><strong>£45</strong></div>
              </div>
            </div>

            <a className="rr-ask-link" href="#enquire">
              <span>Ask about the course</span>
              <span aria-hidden="true">↘</span>
            </a>
          </div>

          <figure className="rr-plate">
            <div className="rr-plate-image">
              <img
                src={MANUSCRIPT_IMAGE}
                alt="An illuminated Arabic manuscript open on a wooden book stand"
              />
              <div className="rr-image-title">
                <p lang="ar" dir="rtl" className="rr-arabic-small">شَرْح</p>
                <span aria-hidden="true" />
                <p lang="ar" dir="rtl" className="rr-arabic-title">
                  <span>تُحْفَةُ</span><span>الأَطْفَال</span>
                </p>
              </div>
            </div>
          </figure>

        </section>

        <section className="rr-study" id="details" aria-labelledby="rr-study-title">
          <div className="rr-study-heading">
            <div className="rr-study-title-block">
              <p className="rr-section-kicker">A sharḥ of the poem</p>
              <h2 id="rr-study-title">What you’ll <em>study.</em></h2>
            </div>
            <div className="rr-study-intro">
              <p lang="ar" dir="rtl" className="rr-study-arabic">تُحْفَةُ الأَطْفَال</p>
              <p>A guided explanation of Tuhfatul Atfaal and its central tajwīd rulings, taught live with Ustadh Ibrahim.</p>
            </div>
          </div>

          <div className="rr-topics">
            <article className="rr-topic">
              <div className="rr-topic-index"><span>01</span><span>The poem</span></div>
              <div className="rr-topic-body">
                <h3>Tuhfatul Atfaal</h3>
                <p>A teacher-led sharḥ of the poem and the rulings it sets out.</p>
              </div>
              <span className="rr-topic-mark" aria-hidden="true">↗</span>
            </article>
            <article className="rr-topic">
              <div className="rr-topic-index"><span>02</span><span>Nūn sākinah &amp; tanwīn</span></div>
              <div className="rr-topic-body">
                <h3>Four key rulings</h3>
                <p>Iẓhār, idghām, iqlāb and ikhfāʾ, explained through the text.</p>
              </div>
              <span className="rr-topic-mark" aria-hidden="true">↗</span>
            </article>
            <article className="rr-topic">
              <div className="rr-topic-index"><span>03</span><span>Mīm sākinah &amp; madd</span></div>
              <div className="rr-topic-body">
                <h3>Continue the study</h3>
                <p>The rulings of mīm sākinah and the letters of madd.</p>
              </div>
              <span className="rr-topic-mark" aria-hidden="true">↗</span>
            </article>
          </div>
        </section>

        <section className="rr-enquire" id="enquire" aria-labelledby="rr-enquire-title">
          <div className="rr-enquire-shell">
            <div className="rr-enquire-opening">
              <h2 id="rr-enquire-title">Enquire about<br /><em>enrolment.</em></h2>
            </div>
            <form className="rr-form" onSubmit={onSubmit} noValidate>
              <div className="rr-fields">
                <div className="rr-field">
                  <label htmlFor="redesign-enquiry-name">Full name</label>
                  <input
                    id="redesign-enquiry-name"
                    name="name"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    {...fieldError("name")}
                  />
                  {errorMessage("name")}
                </div>
                <div className="rr-field">
                  <label htmlFor="redesign-enquiry-email">Email address</label>
                  <input
                    id="redesign-enquiry-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    {...fieldError("email")}
                  />
                  {errorMessage("email")}
                </div>
              </div>
              <div className="rr-field">
                <label htmlFor="redesign-enquiry-message">Your message</label>
                <textarea
                  id="redesign-enquiry-message"
                  name="message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  {...fieldError("message")}
                />
                {errorMessage("message")}
              </div>
              <div className="rr-field">
                <label className="rr-consent" htmlFor="redesign-enquiry-consent">
                  <input
                    id="redesign-enquiry-consent"
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                    {...fieldError("consent")}
                  />
                  <span>I agree to Al-Raajih Institute storing my details so they can respond to this course enquiry.</span>
                </label>
                {errorMessage("consent")}
              </div>
              <div className="rr-submit-row">
                <button type="submit" className="rr-submit">
                  <span>Send enquiry</span><span aria-hidden="true">↗</span>
                </button>
              </div>
              <div className="rr-status" aria-live="polite">
                {previewNotice && <p role="status">{previewNotice}</p>}
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}