import "./_group.css";
import "./ShatibiyyaDetail.css";
import { ArrowLeft, ArrowUpRight, BookOpen, MessageCircle } from "lucide-react";
import { CourseAppShell } from "./_shared/AppShell";

const courseTitle = "Shatibiyya + Durrah";
const teacher = "Shaykh Yusuf";
const contactMessage = `Assalamu alaikum, I would like to enquire about the ${courseTitle} course with Al-Raajih Institute. Please share details when available.`;
const contactHref = `https://wa.me/447300031267?text=${encodeURIComponent(contactMessage)}`;

export function ShatibiyyaDetail() {
  return (
    <CourseAppShell active="courses">
      <div className="sd-page">
        <header className="sd-page-heading">
          <a className="sd-back-link" href="#courses">
            <ArrowLeft aria-hidden="true" size={15} strokeWidth={1.7} />
            <span>Course library</span>
          </a>
          <span className="sd-page-index">Course information <i /> Al-Raajih Institute</span>
        </header>

        <main className="sd-main">
          <section className="sd-hero" aria-labelledby="sd-title">
            <div className="sd-hero-copy">
              <p className="sd-eyebrow"><span className="sd-eyebrow-mark" /> A place for careful study</p>
              <h1 id="sd-title">Shatibiyya <span>+</span><br />Durrah</h1>
              <p className="sd-course-note">
                Course information from Al-Raajih Institute.
              </p>

              <div className="sd-teacher">
                <span className="sd-teacher-mark" aria-hidden="true">Y</span>
                <span className="sd-teacher-copy">
                  <span className="sd-micro-label">Teacher</span>
                  <strong>{teacher}</strong>
                </span>
              </div>

              <a className="sd-primary-link" href={contactHref} target="_blank" rel="noreferrer">
                <MessageCircle aria-hidden="true" size={17} strokeWidth={1.7} />
                <span>Enquire via WhatsApp</span>
                <ArrowUpRight aria-hidden="true" className="sd-action-arrow" size={16} strokeWidth={1.7} />
              </a>
              <p className="sd-link-note">A message will be ready for you to review and send.</p>
            </div>

            <div className="sd-folio" aria-hidden="true">
              <div className="sd-folio-topline"><span>AL-RAAJIH INSTITUTE</span><span>COURSE / 03</span></div>
              <div className="sd-rosette">
                <svg viewBox="0 0 260 260" role="presentation">
                  <circle cx="130" cy="130" r="112" />
                  <circle cx="130" cy="130" r="95" />
                  <circle cx="130" cy="130" r="68" />
                  <path d="M130 18 153 107 242 130 153 153 130 242 107 153 18 130 107 107Z" />
                  <path d="m50 50 57 57m46 46 57 57m0-160-57 57m-46 46-57 57" />
                  <path d="M130 35c24 31 64 71 95 95-31 24-71 64-95 95-24-31-64-71-95-95 31-24 71-64 95-95Z" />
                  <circle cx="130" cy="130" r="9" />
                </svg>
                <div className="sd-rosette-core"><BookOpen aria-hidden="true" size={25} strokeWidth={1.25} /></div>
              </div>
              <p className="sd-folio-caption">A considered path<br />through the recitation arts</p>
              <div className="sd-folio-bottomline"><span>SHATIBIYYA</span><span>+ DURRAH</span></div>
            </div>
          </section>

          <section className="sd-information" aria-labelledby="sd-information-title">
            <div className="sd-info-heading">
              <span className="sd-section-index">01 <i /></span>
              <div>
                <p className="sd-eyebrow">The course</p>
                <h2 id="sd-information-title">Details are<br className="sd-mobile-break" /> forthcoming.</h2>
              </div>
            </div>
            <div className="sd-info-body">
              <p>
                We’ll share further course information here as it becomes available. For now, you’re welcome to contact the institute with an enquiry.
              </p>
              <div className="sd-status-row">
                <span className="sd-status-dot" />
                <span>Further course details forthcoming</span>
              </div>
            </div>
          </section>

          <section className="sd-enquiry" aria-label="Ask the institute about this course">
            <div className="sd-enquiry-mark" aria-hidden="true">
              <MessageCircle size={19} strokeWidth={1.5} />
            </div>
            <div className="sd-enquiry-copy">
              <p className="sd-micro-label">A direct line to the institute</p>
              <h2>Ask us about the course.</h2>
              <p>WhatsApp opens with a short message, ready for you to review.</p>
            </div>
            <a className="sd-enquiry-action" href={contactHref} target="_blank" rel="noreferrer" aria-label="Enquire about Shatibiyya and Durrah on WhatsApp">
              <span>Send an enquiry</span><ArrowUpRight aria-hidden="true" size={17} strokeWidth={1.7} />
            </a>
          </section>

          <footer className="sd-footer">
            <span>Al-Raajih Institute</span>
            <span>Learn with care.</span>
          </footer>
        </main>
      </div>
    </CourseAppShell>
  );
}
