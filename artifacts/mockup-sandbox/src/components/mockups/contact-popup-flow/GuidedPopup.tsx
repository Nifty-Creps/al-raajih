import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, MessageCircle } from "lucide-react";
import "./_group.css";
import "./contact-popup.css";

const courses = [
  "Qur’an studies",
  "Arabic studies",
  "Tuhfatul Atfaal",
  "Jazariyyah",
  "Shatibiyya + Durrah",
  "Study plans and fees",
  "Other enquiry",
];
const steps = ["Your details", "Your study", "Your question", "Review"];

type Enquiry = { name: string; email: string; course: string; message: string };

export function GuidedPopup() {
  const [open, setOpen] = useState(true);
  const [step, setStep] = useState(0);
  const [enquiry, setEnquiry] = useState<Enquiry>({ name: "", email: "", course: "", message: "" });
  const [status, setStatus] = useState("");
  const [fallbackHref, setFallbackHref] = useState("");

  function update(field: keyof Enquiry, value: string) {
    setEnquiry((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < steps.length - 1) {
      setStep((current) => current + 1);
      return;
    }
    const text = `Assalamu alaikum, I would like to enquire with Al-Raajih Institute.\n\nName: ${enquiry.name.trim()}\nEmail: ${enquiry.email.trim()}\nArea of study: ${enquiry.course}\nMessage: ${enquiry.message.trim()}`;
    const href = `https://wa.me/447300031267?text=${encodeURIComponent(text)}`;
    setFallbackHref(href);
    setStatus("Your message is ready in WhatsApp. Review and send it there; this form does not send it.");
    window.open(href, "_blank", "noopener,noreferrer");
  }

  return (
    <main className="contact-mockup">
      <section className="cm-hero">
        <p className="cm-kicker">Al-Raajih Institute / Contact</p>
        <h1>A conversation,<br /><em>at your pace.</em></h1>
        <p>Share what you’re looking for. We’ll help you find a suitable next step.</p>
      </section>
      <section className="cm-layout cm-layout--guided">
        <div className="cm-invitation">
          <p className="cm-kicker">Your enquiry</p>
          <h2>Start with a little about you.</h2>
          <p>A few details are all we need to point you in the right direction.</p>
          <button type="button" className="cm-primary" onClick={() => setOpen(true)}>
            {enquiry.name ? "Continue your enquiry" : "Start an enquiry"} <ArrowUpRight size={16} />
          </button>
          <span className="cm-reassurance"><MessageCircle size={15} /> Nothing is sent until you review it in WhatsApp.</span>
        </div>
        <aside className="cm-details">
          <p className="cm-kicker">Direct contact</p>
          <h2>Speak with<br /><em>the institute.</em></h2>
          <p>+44 7300 031267</p>
          <p>info@al-raajih.com</p>
          <p>519–521 Wembley High Road<br />London HA0 2DH</p>
        </aside>
      </section>

      {open && (
        <div className="cm-overlay" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <section className="cm-dialog" role="dialog" aria-modal="true" aria-labelledby="cm-dialog-title">
            <button type="button" className="cm-close" aria-label="Close enquiry" onClick={() => setOpen(false)}>×</button>
            <div className="cm-dialog-top">
              <p className="cm-kicker">A note to Al-Raajih</p>
              <span>{String(step + 1).padStart(2, "0")} <i>/</i> {String(steps.length).padStart(2, "0")}</span>
            </div>
            <div className="cm-progress" aria-label={`Step ${step + 1} of ${steps.length}`}>
              {steps.map((label, index) => (
                <span key={label} className={index <= step ? "is-active" : ""} />
              ))}
            </div>
            <form onSubmit={handleSubmit}>
              <div className="cm-step" key={step}>
                <p className="cm-step-label">{steps[step]}</p>
                <h2 id="cm-dialog-title">{[
                  "What should we call you?",
                  "What would you like to explore?",
                  "What’s on your mind?",
                  "Ready to reach out?",
                ][step]}</h2>
                <p className="cm-step-copy">{[
                  "Leave your details so we can reply personally.",
                  "Choose the area that feels closest. You can add context next.",
                  "Share as much or as little as you like.",
                  "Take a moment to make sure everything looks right.",
                ][step]}</p>

                {step === 0 && (
                  <div className="cm-field-pair">
                    <label>Your name<input required autoFocus autoComplete="name" value={enquiry.name} onChange={(event) => update("name", event.target.value)} /></label>
                    <label>Email address<input required autoFocus={false} type="email" autoComplete="email" value={enquiry.email} onChange={(event) => update("email", event.target.value)} /></label>
                  </div>
                )}
                {step === 1 && (
                  <fieldset className="cm-course-options">
                    <legend className="sr-only">Choose a course or area of study</legend>
                    {courses.map((course) => (
                      <label key={course} className={enquiry.course === course ? "is-selected" : ""}>
                        <input type="radio" name="course" required value={course} checked={enquiry.course === course} onChange={() => update("course", course)} />
                        <span>{course}</span><i aria-hidden="true">{enquiry.course === course ? <Check size={15} /> : null}</i>
                      </label>
                    ))}
                  </fieldset>
                )}
                {step === 2 && (
                  <label className="cm-message-field">
                    Your message
                    <textarea required autoFocus rows={5} value={enquiry.message} onChange={(event) => update("message", event.target.value)} placeholder="Tell us what you’d like help with…" />
                  </label>
                )}
                {step === 3 && (
                  <div className="cm-review">
                    <div><span>Your name</span><strong>{enquiry.name}</strong></div>
                    <div><span>Email</span><strong>{enquiry.email}</strong></div>
                    <div><span>Study area</span><strong>{enquiry.course}</strong></div>
                    <div><span>Your message</span><p>{enquiry.message}</p></div>
                    <button type="button" onClick={() => setStep(0)}>Edit your details <ArrowRight size={14} /></button>
                  </div>
                )}
              </div>
              {status && <p className="cm-success" role="status">{status}</p>}
              {fallbackHref && <a className="cm-fallback" href={fallbackHref} target="_blank" rel="noopener noreferrer">Open your prepared message in WhatsApp <ArrowUpRight size={15} /></a>}
              <div className="cm-dialog-footer">
                {step > 0 ? <button type="button" className="cm-back" onClick={() => setStep((current) => current - 1)}><ArrowLeft size={15} /> Back</button> : <span className="cm-private">Your details stay in this enquiry.</span>}
                <button type="submit" className="cm-primary">
                  {step === steps.length - 1 ? "Open WhatsApp" : "Continue"} <ArrowRight size={15} />
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
