import { useState, type FormEvent } from "react";
import { useCreateCourseEnquiry } from "./preview-support";

type Errors = { name?: string; email?: string; message?: string; consent?: string };

export function EnquirySection() {
  const mutation = useCreateCourseEnquiry();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");
  const [receipt, setReceipt] = useState<{ reference: string; message: string } | null>(null);

  function validate(): Errors {
    const e: Errors = {};
    const n = name.trim();
    const em = email.trim();
    const m = message.trim();
    if (n.length < 2 || n.length > 120) e.name = "Enter your name (2 to 120 characters).";
    if (em.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) e.email = "Enter a valid email address (up to 254 characters).";
    if (m.length < 10 || m.length > 3000) e.message = "Your message should be between 10 and 3000 characters.";
    if (!consent) e.consent = "Please agree to us storing your details for this enquiry.";
    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setServerError("");
    setReceipt(null);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = (["name", "email", "message", "consent"] as const).find((k) => e[k]);
      if (first) document.getElementById(`enquiry-${first}`)?.focus();
      return;
    }
    try {
      const r = await mutation.mutateAsync({
        data: { name: name.trim(), email: email.trim(), message: message.trim(), consent: true, website: "" },
      });
      setReceipt(r);
      setName(""); setEmail(""); setMessage(""); setConsent(false);
    } catch {
      setServerError("This design preview does not send enquiries. Use the live course page to get in touch.");
    }
  }

  const pending = mutation.isPending;
  const err = (k: keyof Errors) => (errors[k] ? { "aria-invalid": true as const, "aria-describedby": `enquiry-${k}-error` } : {});
  const msg = (k: keyof Errors) => errors[k] && <p className="ei-error" id={`enquiry-${k}-error`}>{errors[k]}</p>;

  return (
    <section className="raajih-enquire" id="enquire" aria-labelledby="enquire-title">
      <div className="ei-shell">
        <div className="ei-opening">
          <h2 id="enquire-title">
            Enquire about
            <br />
            <em>enrolment.</em>
          </h2>
        </div>

        <div className="ei-content">
          <div className="ei-form-panel">
            <form className="ei-form" onSubmit={onSubmit} noValidate>
              <div className="ei-short-fields">
                <div className="ei-field">
                  <label htmlFor="enquiry-name">Full name</label>
                  <input
                    id="enquiry-name"
                    name="name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    {...err("name")}
                  />
                  {msg("name")}
                </div>
                <div className="ei-field">
                  <label htmlFor="enquiry-email">Email address</label>
                  <input
                    id="enquiry-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    {...err("email")}
                  />
                  {msg("email")}
                </div>
              </div>

              <div className="ei-field ei-message-field">
                <label htmlFor="enquiry-message">Your message</label>
                <textarea
                  id="enquiry-message"
                  name="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  {...err("message")}
                />
                {msg("message")}
              </div>

              <div className="ei-honeypot" aria-hidden="true">
                <label htmlFor="enquiry-website">Website</label>
                <input id="enquiry-website" tabIndex={-1} autoComplete="off" defaultValue="" />
              </div>

              <div className="ei-field">
                <label className="ei-consent" htmlFor="enquiry-consent">
                  <input
                    id="enquiry-consent"
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    {...err("consent")}
                  />
                  <span>
                    I agree to Al-Raajih Institute storing my details so they can
                    respond to this course enquiry.
                  </span>
                </label>
                {msg("consent")}
              </div>

              <div className="ei-submit-row">
                <button
                  type="submit"
                  className="ei-submit"
                  disabled={pending}
                  aria-busy={pending}
                >
                  <span>{pending ? "Saving enquiry…" : "Send enquiry"}</span>
                  <span aria-hidden="true" className="ei-submit-arrow">↗</span>
                </button>
              </div>

              <div className="ei-status-area" aria-live="polite">
                {serverError && <p className="ei-alert" role="alert">{serverError}</p>}
                {receipt && (
                  <div className="ei-success" role="status">
                    <strong>Enquiry saved.</strong><br />
                    {receipt.message}<br />
                    Reference: <b>{receipt.reference}</b>
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
