import "./AlRaajihCoursePoster.css";

const assetBase = `${import.meta.env.BASE_URL.replace(/\/$/, "")}/infographics/assets/`;
const COURSE_WHATSAPP_NUMBER = "447300031267";
const COURSE_WHATSAPP_DISPLAY = "07300 031267";
const courseWhatsAppUrl = new URL(`https://wa.me/${COURSE_WHATSAPP_NUMBER}`);
courseWhatsAppUrl.searchParams.set(
  "text",
  "Assalamu alaikum, I'm interested in enrolling in Tuhfatul Atfaal.",
);

export function AlRaajihCoursePoster() {
  return (
    <div className="raajih-poster-preview">
      <article className="raajih-poster" aria-label="Al-Raajih Institute Tuhfatul Atfaal course poster">
        <header className="raajih-poster-header">
          <img
            className="raajih-poster-logo"
            src={`${assetBase}al-raajih-logo.png`}
            alt="Al-Raajih Institute"
          />
          <div className="raajih-poster-mode" aria-label="Live online study">
            <span className="raajih-poster-mode-mark" aria-hidden="true" />
            <span>LIVE ONLINE STUDY</span>
          </div>
        </header>

        <main className="raajih-poster-main">
          <h1 className="raajih-poster-title">
            <span>Tuhfatul</span>
            <em>Atfaal</em>
          </h1>

          <figure className="raajih-poster-art">
            <img
              src={`${assetBase}manuscript.png`}
              alt="An illuminated manuscript open on a wooden book stand"
            />
          </figure>

          <section className="raajih-poster-details" aria-label="Course details">
            <div className="raajih-poster-detail">
              <span>INSTRUCTOR</span>
              <strong>Ustadh Ibrahim</strong>
            </div>
            <div className="raajih-poster-detail">
              <span>LESSONS</span>
              <strong>Twice weekly</strong>
            </div>
            <div className="raajih-poster-detail">
              <span>BEGINS</span>
              <strong>15 October</strong>
            </div>
            <div className="raajih-poster-detail raajih-poster-fee">
              <span>ONE-TIME FEE</span>
              <strong>£45</strong>
            </div>
          </section>

          <section className="raajih-poster-topics" aria-label="Study overview">
            <p className="raajih-poster-study-copy">
              A guided course exploring the foundational rules of Tajweed through the classical poem of Imam al-Jamzuri.
            </p>
          </section>

          <footer className="raajih-poster-enrol">
            <span className="raajih-poster-enrol-label">ENROLMENT</span>
            <a
              className="raajih-poster-enrol-link"
              href={courseWhatsAppUrl.toString()}
              target="_blank"
              rel="noreferrer"
              aria-label={`Message Al-Raajih Institute on WhatsApp at ${COURSE_WHATSAPP_DISPLAY}`}
            >
              <strong>{COURSE_WHATSAPP_DISPLAY}</strong>
              <span>Message us on WhatsApp</span>
            </a>
            <span className="raajih-poster-enrol-mark" aria-hidden="true">↗</span>
          </footer>
        </main>
        <div className="raajih-poster-frame" aria-hidden="true" />
      </article>
    </div>
  );
}