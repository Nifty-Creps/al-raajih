import { Link } from "wouter";
import { ArrowLeft, ArrowUpRight, BookOpen, MessageCircle, UserRound } from "lucide-react";
import { PublicCourseNav } from "@/components/public-course-nav";
import { COURSE_WHATSAPP_NUMBER } from "@/lib/course-contact";
import "@/styles/course-announcement.css";
import { PublicSiteFooter, usePublicPageMeta } from "@/components/public-site-shell";

type CourseAnnouncementProps = {
  title: string;
  teacher: string;
  slug: string;
  accent: "jazariyyah" | "shatibiyya";
};

export default function CourseAnnouncement({ title, teacher, slug, accent }: CourseAnnouncementProps) {
  usePublicPageMeta(`${title} Course Information`, `${title} with ${teacher} at Al-Raajih Institute. Further course details are forthcoming; contact the institute for updates.`);
  const message = `Assalamu alaikum, I would like to enquire about the ${title} course with Al-Raajih Institute. Please share details when available.`;
  const contactHref = `https://wa.me/${COURSE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <div className={`announcement-page theme-${accent}`}>
      <PublicCourseNav />
      <main className={`announcement-main detail-${accent}`}>
        {accent === "jazariyyah" ? (
          <div className="jaz-detail">
            <div className="jaz-detail-topline">
              <Link className="jaz-back-link" href="/courses#courses" data-testid={`link-breadcrumb-courses-${slug}`}>
                <ArrowLeft aria-hidden="true" size={15} strokeWidth={1.8} />
                <span>All courses</span>
              </Link>
              <div className="jaz-breadcrumb" aria-label="Breadcrumb">
                <span>Courses</span><span aria-hidden="true">/</span><span aria-current="page">{title}</span>
              </div>
            </div>

            <section className="jaz-hero" aria-labelledby="announcement-title">
              <div className="jaz-hero-copy">
                <p className="jaz-eyebrow"><span /> Al-Raajih Institute <span className="jaz-eyebrow-divider">/</span> Course information</p>
                <h1 id="announcement-title" data-testid={`text-course-title-${slug}`}>{title}</h1>
                <p className="jaz-lead">A course with <strong>{teacher}</strong>.</p>
                <p className="jaz-description">Further course details are forthcoming. Contact the institute to ask about updates.</p>
                <a className="jaz-primary-action" href={contactHref} target="_blank" rel="noopener noreferrer" data-testid={`link-enquire-${slug}`}>
                  <MessageCircle aria-hidden="true" size={17} strokeWidth={1.8} />
                  <span>Enquire on WhatsApp</span>
                  <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
                </a>
                <p className="jaz-action-note">A message will be ready for you to review and send.</p>
              </div>

              <aside className="jaz-course-card" aria-label={`${title} course information`}>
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
                  <h2>{title}</h2>
                </div>
                <div className="jaz-card-teacher">
                  <span className="jaz-teacher-icon" aria-hidden="true"><UserRound size={17} strokeWidth={1.6} /></span>
                  <span><small>Teacher</small><strong>{teacher}</strong></span>
                </div>
                <div className="jaz-card-status"><span className="jaz-status-dot" /><span>Further course details forthcoming</span></div>
                <p className="jaz-card-foot">Information will be shared when confirmed.</p>
              </aside>
            </section>

            <section className="jaz-next-step" aria-labelledby="jaz-next-title">
              <div className="jaz-next-index">Your next step <span>01</span></div>
              <div className="jaz-next-copy">
                <h2 id="jaz-next-title">Ask us about<br /><em>{title}.</em></h2>
                <p>Send a message to the institute for the latest confirmed course information. We’ll be glad to help you take it from there.</p>
              </div>
              <a className="jaz-next-link" href={contactHref} target="_blank" rel="noopener noreferrer" data-testid={`link-contact-${slug}`}>
                <span>Contact the institute</span><ArrowUpRight aria-hidden="true" size={17} strokeWidth={1.7} />
              </a>
            </section>
          </div>
        ) : (
          <div className="sd-page">
            <header className="sd-page-heading">
              <Link className="sd-back-link" href="/courses#courses" data-testid={`link-breadcrumb-courses-${slug}`}>
                <ArrowLeft aria-hidden="true" size={15} strokeWidth={1.7} />
                <span>Course library</span>
              </Link>
              <span className="sd-page-index">Course information <i /> Al-Raajih Institute</span>
            </header>

            <div className="sd-main">
              <section className="sd-hero" aria-labelledby="announcement-title">
                <div className="sd-hero-copy">
                  <p className="sd-eyebrow"><span className="sd-eyebrow-mark" /> A place for careful study</p>
                  <h1 id="announcement-title" data-testid={`text-course-title-${slug}`}>Shatibiyya <span>+</span><br />Durrah</h1>
                  <p className="sd-course-note">Course information from Al-Raajih Institute.</p>
                  <div className="sd-teacher">
                    <span className="sd-teacher-mark" aria-hidden="true">Y</span>
                    <span className="sd-teacher-copy"><span className="sd-micro-label">Teacher</span><strong>{teacher}</strong></span>
                  </div>
                  <a className="sd-primary-link" href={contactHref} target="_blank" rel="noopener noreferrer" data-testid={`link-enquire-${slug}`}>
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
                  <div><p className="sd-eyebrow">The course</p><h2 id="sd-information-title">Details are<br className="sd-mobile-break" /> forthcoming.</h2></div>
                </div>
                <div className="sd-info-body">
                  <p>We’ll share further course information here as it becomes available. For now, you’re welcome to contact the institute with an enquiry.</p>
                  <div className="sd-status-row"><span className="sd-status-dot" /><span>Further course details forthcoming</span></div>
                </div>
              </section>

              <section className="sd-enquiry" aria-label={`Ask the institute about ${title}`}>
                <div className="sd-enquiry-mark" aria-hidden="true"><MessageCircle size={19} strokeWidth={1.5} /></div>
                <div className="sd-enquiry-copy">
                  <p className="sd-micro-label">A direct line to the institute</p>
                  <h2>Ask us about the course.</h2>
                  <p>WhatsApp opens with a short message, ready for you to review.</p>
                </div>
                <a className="sd-enquiry-action" href={contactHref} target="_blank" rel="noopener noreferrer" aria-label={`Enquire about ${title} on WhatsApp`} data-testid={`link-contact-${slug}`}>
                  <span>Send an enquiry</span><ArrowUpRight aria-hidden="true" size={17} strokeWidth={1.7} />
                </a>
              </section>
            </div>
          </div>
        )}
      </main>
      <PublicSiteFooter tone="light" />
    </div>
  );
}
