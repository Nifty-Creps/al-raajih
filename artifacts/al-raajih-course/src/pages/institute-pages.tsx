import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Link } from "wouter";
import { PublicSiteShell, usePublicPageMeta } from "@/components/public-site-shell";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import "@/styles/institute-refresh.css";
import "@/styles/about-page.css";

export function AboutPage() {
  usePublicPageMeta(
    "About Al-Raajih Institute",
    "A London institute for Qur’an and Arabic study. Meet our teachers and scholars, and explore our learning pathways.",
  );
  const scholars = [
    {
      index: "01",
      field: "QUR’ANIC SCIENCES",
      name: "Sheikh Mustafa Al-Asaar",
      arabic: "الشيخ د. مصطفى الأعصر",
      image: `${import.meta.env.BASE_URL}images/scholar-portraits/mustafa-al-asaar.png`,
      description: "Professor at Al-Azhar University in Tanta, specialising in Qur’anic and Islamic sciences and Arabic. He holds ijazah in the minor and major ways and supervises postgraduate research.",
    },
    {
      index: "02",
      field: "QIRAA’AAT",
      name: "Sheikh Muhammad Yunus Al-Ghalban",
      arabic: "الشيخ محمد يونس غلبان الدسوقي",
      image: `${import.meta.env.BASE_URL}images/scholar-portraits/muhammad-yunus-al-ghalban.png`,
      description: "A student of Sheikh Al-Fadili Abu Layla, known for a short chain of transmission, ijazah in seven qira’at and a high isnad.",
    },
    {
      index: "03",
      field: "ARABIC & BALAGHAH",
      name: "Sheikh Abdulrahman Fooda",
      arabic: "الشيخ د. عبدالرحمن فودة",
      image: `${import.meta.env.BASE_URL}images/scholar-portraits/abdulrahman-fooda.png`,
      description: "Professor of Arabic, Literary Criticism and Comparative Literature at Dar El Ulum, Cairo University, and a scholar of Qur’anic and general balaghah.",
    },
  ];
  const arabicTeachers = [
    {
      name: "Ustadh Ahmed Sameer",
      image: `${import.meta.env.BASE_URL}images/arabic-teachers/ahmed-sameer.webp`,
    },
    {
      name: "Ustadh Mohammad Ridwaan",
      image: `${import.meta.env.BASE_URL}images/arabic-teachers/mohammad-ridwaan.webp`,
    },
    {
      name: "Ustadh Muhammad Mahmoud",
      image: `${import.meta.env.BASE_URL}images/arabic-teachers/muhammad-mahmoud.webp`,
    },
    {
      name: "Sheikh Muhammad Lebeeb",
      image: `${import.meta.env.BASE_URL}images/arabic-teachers/muhammad-lebeeb.webp`,
    },
  ];
  const quranTeachers = [
    { name: "Shaykh Yusuf N", initials: "YN" },
    { name: "Abdul-Rahman H", initials: "AH" },
    { name: "Musa Q", initials: "MQ" },
    { name: "Ibrahim Q", initials: "IQ" },
  ];
  return (
    <PublicSiteShell tone="dark">
      <main id="public-main" className="institution-page about-page">
        <section className="editorial-hero">
          <p className="public-kicker">Al-Raajih Institute <span>/</span> Our purpose</p>
          <h1>Learning rooted<br />in the <em>tradition.</em></h1>
          <p>A London institute for Qur’anic and Arabic study, rooted in established traditions of learning.</p>
          <span className="editorial-hero-index">QUR’AN · ARABIC · GUIDED STUDY</span>
        </section>
        <section className="mission-section">
          <div className="section-number">01 <i /></div>
          <div className="mission-copy">
            <p className="public-kicker">Our mission</p>
            <h2>Clear guidance.<br /><em>Sound learning.</em></h2>
            <p>Study Qur’anic recitation, Tajweed, Qiraa’aat, memorisation and Arabic through structured courses.</p>
            <Link className="underlined-link" href="/roadmap">Explore the learning pathways <ArrowRight size={15} /></Link>
          </div>
        </section>
        <section className="about-teachers-section about-arabic-teachers-section" aria-labelledby="about-arabic-teachers-title">
          <div className="about-teachers-heading">
            <p className="public-kicker">Arabic studies</p>
            <h2 id="about-arabic-teachers-title">Meet our <em>Arabic teachers.</em></h2>
            <p className="about-teacher-swipe-hint"><span>Swipe to meet Arabic teachers</span><i /></p>
          </div>
          <div className="about-teacher-rail" role="region" aria-label="Arabic teachers" tabIndex={0}>
            <div className="about-teacher-grid">
              {arabicTeachers.map((teacher, index) => (
                <article className="about-teacher-card about-arabic-teacher-card" key={teacher.name}>
                  <img src={teacher.image} alt={`Portrait of ${teacher.name}`} loading="eager" decoding="sync" />
                  <p>Arabic teacher <span>0{index + 1}</span></p>
                  <h3>{teacher.name}</h3>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="about-teachers-section about-quran-teachers-section" aria-labelledby="about-quran-teachers-title">
          <div className="about-teachers-heading">
            <p className="public-kicker">Qur’an studies</p>
            <h2 id="about-quran-teachers-title">Meet our <em>Qur’an teachers.</em></h2>
            <p className="about-teacher-swipe-hint"><span>Swipe to meet Qur’an teachers</span><i /></p>
          </div>
          <div className="about-teacher-rail" role="region" aria-label="Qur’an teachers" tabIndex={0}>
            <div className="about-teacher-grid">
              {quranTeachers.map((teacher, index) => (
                <article className="about-teacher-card" key={teacher.name}>
                  <span className="about-teacher-monogram" aria-hidden="true">{teacher.initials}</span>
                  <p>Qur’an teacher <span>0{index + 1}</span></p>
                  <h3>{teacher.name}</h3>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="scholars-section">
          <div className="scholars-heading">
            <p className="public-kicker">Scholar endorsements</p>
            <h2>Leading<br /><em>scholars.</em></h2>
            <p>Experts in Qur’anic sciences, recitation and Arabic.</p>
            <p className="about-swipe-hint"><span>Swipe to meet the scholars</span><i /></p>
          </div>
          <div className="about-scholar-rail" role="region" aria-label="Scholars and advisors" tabIndex={0}>
            <div className="about-scholar-grid">
              {scholars.map((scholar) => (
                <article className={`about-scholar-card about-scholar-card-${scholar.index}`} key={scholar.index}>
                  <figure className="about-scholar-portrait">
                    <img src={scholar.image} alt={`Portrait of ${scholar.name}`} loading="eager" decoding="sync" />
                    <figcaption><span>{scholar.index}</span><i />{scholar.field}</figcaption>
                  </figure>
                  <div className="about-scholar-copy">
                    <h3>{scholar.name}</h3>
                    <p className="about-scholar-arabic" lang="ar" dir="rtl">{scholar.arabic}</p>
                    <p>{scholar.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="about-next">
          <span className="public-kicker">Study with purpose</span>
          <h2>Find your next step.</h2>
          <Link className="light-button" href="/courses">Explore current courses <ArrowUpRight size={15} /></Link>
        </section>
      </main>
    </PublicSiteShell>
  );
}

export { RoadmapPage } from "@/pages/roadmap";

export function PlansPage() {
  usePublicPageMeta("Study Plans & Fees", "Explore enquiry-led study plans at Al-Raajih Institute. Published hourly rates range from £7 to £15, subject to course, package and level.");
  const planDetails = [
    { title: "Essential", pace: "2 sessions / week", points: ["Grouped study and 1-1", "Progress tracking"] },
    { title: "Engaged", pace: "2–3 sessions / week", points: ["1-1 available", "Flexible scheduling"] },
    { title: "Committed", pace: "3–5 sessions / week", points: ["Personalised roadmap", "1-1 available", "Flexible scheduling"] },
  ];
  return (
    <PublicSiteShell tone="light">
      <main id="public-main" className="institution-page plans-page">
        <section className="editorial-hero editorial-hero--plans">
          <p className="public-kicker">Flexible study <span>/</span> Plans & fees</p>
          <h1>A pace that fits<br /><em>your season of study.</em></h1>
          <p>Tell us what you hope to learn and how often you can study. We’ll help you understand the options available to you.</p>
        </section>
        <section className="plans-range">
          <div className="plans-range-main"><span className="track-tag">PUBLISHED HOURLY RANGE</span><p>£7 <span>—</span> £15 <small>per hour</small></p></div>
          <p className="plans-disclaimer">Rates are subject to change by course, package and level. This range is for enquiry and planning; it is not a guaranteed quote.</p>
        </section>
        <section className="plan-list" aria-label="Study plan options">
          {planDetails.map((plan, index) => (
            <article className={`plan-entry${index === 1 ? " plan-entry--featured" : ""}`} key={plan.title}>
              <div className="plan-index">0{index + 1}</div>
              <div className="plan-main">
                <div className="plan-title-row"><h2>{plan.title}</h2><span>{plan.pace}</span></div>
                <ul>{plan.points.map((point) => <li key={point}><Check size={15} aria-hidden="true" />{point}</li>)}</ul>
              </div>
              <Link className="plan-enquire" href="/contact" aria-label={`Enquire about the ${plan.title} plan`}>Discuss this plan <ArrowUpRight size={15} /></Link>
            </article>
          ))}
        </section>
        <p className="plans-footnote">The right plan depends on your course, level and availability. Contact the institute for current details before making a decision.</p>
      </main>
    </PublicSiteShell>
  );
}

export function ContactPage() {
  usePublicPageMeta("Contact Al-Raajih Institute", "Enquire about Qur’an and Arabic study at Al-Raajih Institute. Contact us by WhatsApp, email or in person at Wembley High Road, London.");
  const [step, setStep] = useState(0);
  const [enquiry, setEnquiry] = useState({
    name: "",
    email: "",
    course: "",
    message: "",
  });
  const [fallbackHref, setFallbackHref] = useState("");
  const [status, setStatus] = useState("");
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const steps = ["Your details", "Your study", "Your question", "Review"];
  const studyAreas = [
    "Qur’an studies",
    "Arabic studies",
    "Tuhfatul Atfaal",
    "Jazariyyah",
    "Shatibiyya + Durrah",
    "Study plans and fees",
    "Other enquiry",
  ];

  useEffect(() => {
    stepHeadingRef.current?.focus();
  }, [step]);

  function updateEnquiry(field: keyof typeof enquiry, value: string) {
    setEnquiry((current) => ({ ...current, [field]: value }));
    setStatus("");
    setFallbackHref("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 0) {
      const nameInput = event.currentTarget.elements.namedItem("name") as HTMLInputElement | null;
      if (!enquiry.name.trim()) {
        nameInput?.setCustomValidity("Please enter your name.");
        nameInput?.reportValidity();
        return;
      }
      nameInput?.setCustomValidity("");
    }
    if (step === 2) {
      const messageInput = event.currentTarget.elements.namedItem("message") as HTMLTextAreaElement | null;
      if (!enquiry.message.trim()) {
        messageInput?.setCustomValidity("Please add a short message.");
        messageInput?.reportValidity();
        return;
      }
      messageInput?.setCustomValidity("");
    }
    if (step < steps.length - 1) {
      setStep((current) => current + 1);
      return;
    }
    const text = `Assalamu alaikum, I would like to enquire with Al-Raajih Institute.\n\nName: ${enquiry.name.trim()}\nEmail: ${enquiry.email.trim()}\nArea of study: ${enquiry.course}\nMessage: ${enquiry.message.trim()}`;
    const href = `https://wa.me/447300031267?text=${encodeURIComponent(text)}`;
    setFallbackHref(href);
    window.open(href, "_blank", "noopener,noreferrer");
    setStatus("Your message is ready in WhatsApp. Review and send it there; this form does not send it.");
  }

  return (
    <PublicSiteShell tone="dark">
      <main id="public-main" className="institution-page contact-page">
        <section className="editorial-hero editorial-hero--contact">
          <p className="public-kicker">Al-Raajih Institute <span>/</span> Contact</p>
          <h1>Let’s begin<br /><em>with a question.</em></h1>
          <p>Ask us about Qur’an or Arabic study. We’ll help you find the right next step.</p>
        </section>
        <div className="contact-layout">
          <section className="contact-form-panel">
            <p className="public-kicker">01 <span>/</span> Your enquiry</p>
            <h2>Tell us what brings you here.</h2>
            <p className="contact-enquiry-copy">A few short steps help us understand what you’re looking for and reply with care.</p>
            <Dialog>
              <DialogTrigger asChild>
                <button className="contact-enquiry-start" type="button" data-testid="button-contact-start">
                  Start a conversation <ArrowUpRight size={16} aria-hidden="true" />
                </button>
              </DialogTrigger>
              <DialogContent className="contact-dialog" data-testid="dialog-contact-enquiry">
                <div className="contact-dialog-topline">
                  <p className="public-kicker">A note to Al-Raajih</p>
                  <span className="contact-step-count">
                    {String(step + 1).padStart(2, "0")} <i>/</i> {String(steps.length).padStart(2, "0")}
                  </span>
                </div>
                <div
                  className="contact-step-progress"
                  role="progressbar"
                  aria-valuemin={1}
                  aria-valuemax={steps.length}
                  aria-valuenow={step + 1}
                  aria-valuetext={`Step ${step + 1} of ${steps.length}: ${steps[step]}`}
                >
                  {steps.map((label, index) => (
                    <span
                      key={label}
                      className={index <= step ? "is-active" : ""}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <form className="contact-wizard-form" onSubmit={handleSubmit}>
                  <div className="contact-wizard-step" key={step}>
                    <p className="contact-step-label">{steps[step]}</p>
                    <DialogTitle
                      ref={stepHeadingRef}
                      tabIndex={-1}
                      className="contact-step-title"
                      data-testid="text-contact-step-title"
                    >
                      {[
                        "What should we call you?",
                        "What would you like to explore?",
                        "What’s on your mind?",
                        "Ready to reach out?",
                      ][step]}
                    </DialogTitle>
                    <DialogDescription className="contact-step-description">
                      {[
                        "Leave your details so we can reply personally.",
                        "Choose the area that feels closest. You can add context next.",
                        "Share as much or as little as you like.",
                        "Take a moment to make sure everything looks right.",
                      ][step]}
                    </DialogDescription>

                    {step === 0 && (
                      <div className="contact-wizard-fields">
                        <div className="contact-wizard-field">
                          <label htmlFor="contact-wizard-name">Your name <span aria-hidden="true">*</span></label>
                          <input
                            id="contact-wizard-name"
                            name="name"
                            autoComplete="name"
                            required
                            value={enquiry.name}
                            onChange={(event) => {
                              event.currentTarget.setCustomValidity("");
                              updateEnquiry("name", event.target.value);
                            }}
                            data-testid="input-contact-name"
                          />
                        </div>
                        <div className="contact-wizard-field">
                          <label htmlFor="contact-wizard-email">Email address <span aria-hidden="true">*</span></label>
                          <input
                            id="contact-wizard-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={enquiry.email}
                            onChange={(event) => updateEnquiry("email", event.target.value)}
                            data-testid="input-contact-email"
                          />
                        </div>
                      </div>
                    )}

                    {step === 1 && (
                      <fieldset className="contact-course-options" data-testid="select-contact-course">
                        <legend className="sr-only">Choose a course or area of study</legend>
                        {studyAreas.map((area) => (
                          <label
                            className={enquiry.course === area ? "is-selected" : ""}
                            key={area}
                          >
                            <input
                              type="radio"
                              name="course"
                              required
                              value={area}
                              checked={enquiry.course === area}
                              onChange={() => updateEnquiry("course", area)}
                            />
                            <span>{area}</span>
                            <i aria-hidden="true">{enquiry.course === area ? <Check size={15} /> : null}</i>
                          </label>
                        ))}
                      </fieldset>
                    )}

                    {step === 2 && (
                      <div className="contact-wizard-field">
                        <label htmlFor="contact-wizard-message">Your message <span aria-hidden="true">*</span></label>
                        <textarea
                          id="contact-wizard-message"
                          name="message"
                          rows={5}
                          required
                          value={enquiry.message}
                          onChange={(event) => {
                            event.currentTarget.setCustomValidity("");
                            updateEnquiry("message", event.target.value);
                          }}
                          placeholder="Tell us what you’d like help with…"
                          data-testid="textarea-contact-message"
                        />
                      </div>
                    )}

                    {step === 3 && (
                      <div className="contact-review" data-testid="contact-enquiry-review">
                        <div><span>Your name</span><strong>{enquiry.name}</strong></div>
                        <div><span>Email</span><strong>{enquiry.email}</strong></div>
                        <div><span>Study area</span><strong>{enquiry.course}</strong></div>
                        <div><span>Your message</span><p>{enquiry.message}</p></div>
                        <button
                          type="button"
                          onClick={() => setStep(0)}
                          className="contact-edit-details"
                        >
                          Edit your details <ArrowRight size={14} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  {status && <p className="contact-status" role="status" data-testid="status-contact-submit">{status}</p>}
                  {fallbackHref && (
                    <a className="contact-fallback" href={fallbackHref} target="_blank" rel="noopener noreferrer" data-testid="link-whatsapp-fallback">
                      <MessageCircle size={16} aria-hidden="true" /> Open your prepared message in WhatsApp <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}

                  <div className="contact-wizard-footer">
                    {step > 0 ? (
                      <button type="button" className="contact-wizard-back" onClick={() => setStep((current) => current - 1)}>
                        <ArrowLeft size={15} aria-hidden="true" /> Back
                      </button>
                    ) : (
                      <span className="contact-wizard-note">Nothing is sent until you review it in WhatsApp.</span>
                    )}
                    <button className="contact-wizard-next" type="submit" data-testid="button-contact-submit">
                      {step === steps.length - 1 ? "Open WhatsApp to send" : "Continue"} <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
            <p className="contact-enquiry-privacy"><MessageCircle size={15} aria-hidden="true" /> Your message opens in WhatsApp for you to review and send.</p>
          </section>
          <aside className="contact-details">
            <p className="public-kicker">02 <span>/</span> Direct contact</p>
            <h2>Speak with<br /><em>the institute.</em></h2>
            <a href="https://wa.me/447300031267" target="_blank" rel="noopener noreferrer"><Phone size={17} /> +44 7300 031267 <ArrowUpRight size={14} /></a>
            <a href="mailto:info@al-raajih.com"><Mail size={17} /> info@al-raajih.com <ArrowUpRight size={14} /></a>
            <p className="contact-address"><MapPin size={17} /><span>519–521 Wembley High Road<br />London HA0 2DH</span></p>
            <p className="contact-detail-note">For course questions, mention the course name in your message.</p>
          </aside>
        </div>
      </main>
    </PublicSiteShell>
  );
}
