import { ArrowLeft, ArrowUpRight, BookOpen, MessageCircle, UserRound } from "lucide-react";
import "./_group.css";
import { CourseAppShell } from "./_shared/AppShell";
import "./JazariyyahDetail.css";

const contactNumber = "447300031267";
const enquiryMessage =
  "Assalamu alaikum, I would like to enquire about the Jazariyyah course with Al-Raajih Institute. Please share details when available.";
const enquiryHref = `https://wa.me/${contactNumber}?text=${encodeURIComponent(enquiryMessage)}`;

export function JazariyyahDetail() {
  return (
    <CourseAppShell active="courses">
      <div className="jaz-detail">
        <div className="jaz-detail-topline">
          <a className="jaz-back-link" href="#courses">
            <ArrowLeft aria-hidden="true" size={15} strokeWidth={1.8} />
            <span>All courses</span>
          </a>
          <div className="jaz-breadcrumb" aria-label="Breadcrumb">
            <span>Courses</span>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Jazariyyah</span>
          </div>
        </div>

        <section className="jaz-hero" aria-labelledby="jaz-title">
          <div className="jaz-hero-copy">
            <p className="jaz-eyebrow"><span /> Al-Raajih Institute <span className="jaz-eyebrow-divider">/</span> Course information</p>
            <h1 id="jaz-title">Jazariyyah</h1>
            <p className="jaz-lead">A course with <strong>Ustadh Abdul-Rahman</strong>.</p>
            <p className="jaz-description">
              Further course details are forthcoming. Contact the institute to ask about updates.
            </p>

            <a className="jaz-primary-action" href={enquiryHref} target="_blank" rel="noreferrer">
              <MessageCircle aria-hidden="true" size={17} strokeWidth={1.8} />
              <span>Enquire on WhatsApp</span>
              <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
            </a>
            <p className="jaz-action-note">A message will be ready for you to review and send.</p>
          </div>

          <aside className="jaz-course-card" aria-label="Jazariyyah course information">
            <div className="jaz-card-head">
              <span className="jaz-card-kicker">Course overview</span>
              <span className="jaz-card-mark" aria-hidden="true">J</span>
            </div>
            <div className="jaz-card-emblem" aria-hidden="true">
              <span className="jaz-emblem-ring jaz-emblem-ring-outer" />
              <span className="jaz-emblem-ring jaz-emblem-ring-inner" />
              <BookOpen size={27} strokeWidth={1.3} />
            </div>
            <div className="jaz-card-title-block">
              <span className="jaz-card-label">Al-Raajih course</span>
              <h2>Jazariyyah</h2>
            </div>
            <div className="jaz-card-teacher">
              <span className="jaz-teacher-icon" aria-hidden="true"><UserRound size={17} strokeWidth={1.6} /></span>
              <span>
                <small>Teacher</small>
                <strong>Ustadh Abdul-Rahman</strong>
              </span>
            </div>
            <div className="jaz-card-status">
              <span className="jaz-status-dot" />
              <span>Further course details forthcoming</span>
            </div>
            <p className="jaz-card-foot">Information will be shared when confirmed.</p>
          </aside>
        </section>

        <section className="jaz-next-step" aria-labelledby="jaz-next-title">
          <div className="jaz-next-index">Your next step <span>01</span></div>
          <div className="jaz-next-copy">
            <h2 id="jaz-next-title">Ask us about<br /><em>Jazariyyah.</em></h2>
            <p>Send a message to the institute for the latest confirmed course information. We’ll be glad to help you take it from there.</p>
          </div>
          <a className="jaz-next-link" href={enquiryHref} target="_blank" rel="noreferrer">
            <span>Contact the institute</span>
            <ArrowUpRight aria-hidden="true" size={17} strokeWidth={1.7} />
          </a>
        </section>

        <footer className="jaz-page-footer">
          <span>Al-Raajih Institute</span>
          <span>Learn with care.</span>
        </footer>
      </div>
    </CourseAppShell>
  );
}
