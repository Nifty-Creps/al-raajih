import { useEffect } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { PublicSiteShell, usePublicPageMeta } from "@/components/public-site-shell";
import "@/styles/institute-home-angular.css";
import "@/styles/institute-hero-reimagined.css";

const scholars = [
  {
    index: "01",
    field: "QUR’ANIC SCIENCES",
    name: "Sheikh Dr Mustafa al Asar",
    arabic: "الشيخ د. مصطفى الأعصر",
    image: "scholar-portraits/mustafa-al-asaar-corrected.png",
    description:
      "Professor at Al-Azhar University in Tanta, specialising in Qur’anic and Islamic sciences and Arabic. He holds ijazah in the minor and major ways, supervises postgraduate research, and is an author.",
  },
  {
    index: "02",
    field: "QIRAA’AAT",
    name: "Sheikh Yunus Ghalbaan",
    arabic: "الشيخ محمد يونس غلبان الدسوقي",
    image: "scholar-portraits/muhammad-yunus-al-ghalban.png",
    description:
      "Known for a short chain of transmission, ijazah in seven qira’at and a high isnad. A student of Sheikh Al-Fadili Abu Layla, he has granted ijazah to notable reciters.",
  },
  {
    index: "03",
    field: "ARABIC & BALAGHAH",
    name: "Dr Abdulrahmaan Fuudah",
    arabic: "الشيخ د. عبدالرحمن فودة",
    image: "scholar-portraits/abdulrahman-fooda.png",
    description:
      "A scholar of Qur’anic and general balaghah, and professor of Arabic, Literary Criticism and Comparative Literature at Dar El Ulum, Cairo University. He authored Bustan El Huda and an index to Fath Al-Bari.",
  },
];

const courses = [
  {
    number: "01",
    title: "Tuhfatul Atfaal",
    teacher: "Ustadh Ibrahim",
    detail: "Live weekly lessons · Begins 17 October",
    image: "course-covers/tuhfatul-atfaal.webp",
    href: "/courses/tuhfatul-atfaal",
    theme: "feature",
  },
  {
    number: "02",
    title: "Jazariyyah",
    teacher: "Ustadh Abdul-Rahman",
    detail: "Further course details forthcoming",
    image: "course-covers/jazariyyah.webp",
    href: "/courses/jazariyyah",
    theme: "dark",
  },
  {
    number: "03",
    title: "Shatibiyya + Durrah",
    teacher: "Shaykh Yusuf",
    detail: "Further course details forthcoming",
    image: "course-covers/shatibiyya-durrah.webp",
    href: "/courses/shatibiyya-durrah",
    theme: "dark",
  },
];

const publicImage = (fileName: string) => `${import.meta.env.BASE_URL}images/${fileName}`;

export default function InstituteHomePage() {
  useEffect(() => {
    const main = document.querySelector<HTMLElement>(".av-home");
    if (!main || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
    main.querySelectorAll<HTMLElement>("[data-reveal]").forEach((item) => observer.observe(item));
    main.classList.add("av-motion-ready");
    return () => {
      observer.disconnect();
      main.classList.remove("av-motion-ready");
    };
  }, []);

  useEffect(() => {
    const main = document.querySelector<HTMLElement>(".av-home");
    const stage = main?.querySelector<HTMLElement>(".av-scholar-scroll-stage");
    const showcase = main?.querySelector<HTMLElement>(".av-scholar-showcase");
    const track = main?.querySelector<HTMLElement>(".av-scholar-track");
    const header = main?.closest(".public-site")?.querySelector<HTMLElement>(".public-header");
    const hintLabel = main?.querySelector<HTMLElement>(".av-scholar-swipe-hint > span:first-child");
    const originalHintLabel = hintLabel?.textContent ?? "";
    if (!stage || !showcase || !track) return;

    const mobileMotion = window.matchMedia(
      "(max-width: 680px) and (min-height: 601px) and (prefers-reduced-motion: no-preference)",
    );
    let frame = 0;

    const updateStickyTop = () => {
      const headerPosition = header ? window.getComputedStyle(header).position : "static";
      const stickyHeaderBottom = header && (headerPosition === "sticky" || headerPosition === "fixed")
        ? header.getBoundingClientRect().bottom + 12
        : 0;
      const viewportClearance = Math.max(146, window.innerHeight * 0.18);
      const stickyTop = Math.ceil(Math.max(viewportClearance, stickyHeaderBottom));
      showcase.style.setProperty("--av-scholar-sticky-top", `${stickyTop}px`);
    };

    const updateStageHeight = () => {
      if (hintLabel) {
        hintLabel.textContent = mobileMotion.matches
          ? "SCROLL TO EXPLORE"
          : window.innerWidth <= 680
            ? "SWIPE TO EXPLORE"
            : originalHintLabel;
      }

      if (!mobileMotion.matches) {
        stage.style.removeProperty("height");
        showcase.style.removeProperty("--av-scholar-sticky-top");
        return;
      }

      updateStickyTop();
      const transitionDistance = Math.min(440, Math.max(300, window.innerHeight * 0.52));
      const transitionCount = Math.max(0, track.children.length - 1);
      const scrollDistance = transitionDistance * transitionCount;
      stage.style.height = `${showcase.offsetHeight + scrollDistance}px`;
    };

    const updateProgress = () => {
      frame = 0;
      if (!mobileMotion.matches) {
        stage.style.removeProperty("height");
        track.style.removeProperty("--scholar-offset");
        return;
      }

      const stickyTop = Number.parseFloat(window.getComputedStyle(showcase).top) || 0;
      const scrollRange = stage.offsetHeight - showcase.offsetHeight;
      const horizontalTravel = track.scrollWidth - showcase.clientWidth;
      if (scrollRange <= 0 || horizontalTravel <= 0) return;

      const distance = Math.min(
        scrollRange,
        Math.max(0, stickyTop - stage.getBoundingClientRect().top),
      );
      const progress = distance / scrollRange;
      track.style.setProperty("--scholar-offset", `${-horizontalTravel * progress}px`);
    };

    const scheduleProgress = () => {
      if (!frame) frame = window.requestAnimationFrame(updateProgress);
    };

    const refreshLayout = () => {
      updateStageHeight();
      scheduleProgress();
    };

    const resizeObserver = new ResizeObserver(refreshLayout);
    resizeObserver.observe(showcase);
    resizeObserver.observe(track);
    window.addEventListener("scroll", scheduleProgress, { passive: true });
    window.addEventListener("resize", refreshLayout);
    mobileMotion.addEventListener("change", refreshLayout);
    refreshLayout();

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("scroll", scheduleProgress);
      window.removeEventListener("resize", refreshLayout);
      mobileMotion.removeEventListener("change", refreshLayout);
      if (frame) window.cancelAnimationFrame(frame);
      stage.style.removeProperty("height");
      track.style.removeProperty("--scholar-offset");
      showcase.style.removeProperty("--av-scholar-sticky-top");
      if (hintLabel) hintLabel.textContent = originalHintLabel;
    };
  }, []);

  usePublicPageMeta(
    "Al-Raajih Institute | Qur’anic and Arabic Study",
    "Study Qur’an and Arabic with Al-Raajih Institute, a London learning community guided by scholarship, tradition and care.",
  );

  return (
    <PublicSiteShell tone="light">
      <main id="public-main" className="av-home">
        <section className="av-hero av-hero--reimagined" aria-labelledby="av-title">
          <div className="av-hero-grid" aria-hidden="true" />
          <div className="av-hero-copy">
            <Link className="av-eyebrow" href="/roadmap">
              <span aria-hidden="true" />
              EXPLORE THE STUDY ROADMAP
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
            <h1 id="av-title">Nurturing<br /><span>Quranic Heritage</span></h1>
            <p className="av-lede">
              Authentic Quranic education, where traditional systems meet modern learning methods.
            </p>
            <div className="av-actions">
              <Link className="av-button" href="/contact">Begin Your Journey <ArrowUpRight size={17} aria-hidden="true" /></Link>
            </div>
          </div>
          <figure className="av-video av-video--refined" aria-label="Introduction to Al-Raajih Institute">
            <div className="av-video-label">
              <span className="av-video-label-mark" aria-hidden="true" />
              A NOTE FROM THE INSTITUTE
            </div>
            <div className="av-video-frame">
              <iframe
                src="https://www.youtube-nocookie.com/embed/YMDcV2ccw-U?rel=0&playsinline=1"
                title="Introduction to Al-Raajih Institute"
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </figure>
        <a className="av-scroll" href="#scholars"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} aria-hidden="true" /></a>
        </section>

        <section className="av-scholars" id="scholars" aria-labelledby="av-scholars-title">
          <div className="av-scholars-heading" data-reveal>
            <p className="av-section-label av-section-label-dark"><span>01</span> KNOWLEDGE &amp; TRANSMISSION</p>
            <h2 id="av-scholars-title">Endorsed by leading scholars<span>.</span></h2>
          </div>
          <p className="av-scholar-swipe-hint" aria-hidden="true">
            <span>SCROLL / SWIPE TO EXPLORE</span><span>01—03</span>
          </p>
          <div className="av-scholar-scroll-stage">
            <div
              className="av-scholar-showcase"
              role="region"
              aria-roledescription="carousel"
              aria-label="Scholar endorsements. Move through all three profiles before continuing to the next section."
              tabIndex={0}
            >
              <div className="av-scholar-track">
                <article className="av-scholar av-scholar-primary" data-reveal>
                  <img className="av-scholar-photo" src={publicImage(scholars[0].image)} alt="" loading="eager" decoding="sync" />
                  <span className="av-scholar-field">
                    <span className="av-scholar-index">{scholars[0].index}</span>
                    <i aria-hidden="true" />
                    {scholars[0].field}
                  </span>
                  <div className="av-scholar-name"><h3>{scholars[0].name}</h3><p lang="ar" dir="rtl">{scholars[0].arabic}</p></div>
                  <p className="av-scholar-description">{scholars[0].description}</p>
                </article>
                <article className="av-scholar av-scholar-secondary" data-reveal>
                  <img className="av-scholar-photo" src={publicImage(scholars[1].image)} alt="" loading="eager" decoding="sync" />
                  <span className="av-scholar-field">
                    <span className="av-scholar-index">{scholars[1].index}</span>
                    <i aria-hidden="true" />
                    {scholars[1].field}
                  </span>
                  <div className="av-scholar-name"><h3>{scholars[1].name}</h3><p lang="ar" dir="rtl">{scholars[1].arabic}</p></div>
                  <p className="av-scholar-description">{scholars[1].description}</p>
                </article>
                <article className="av-scholar av-scholar-secondary av-scholar-tertiary" data-reveal>
                  <img className="av-scholar-photo" src={publicImage(scholars[2].image)} alt="" loading="eager" decoding="sync" />
                  <span className="av-scholar-field">
                    <span className="av-scholar-index">{scholars[2].index}</span>
                    <i aria-hidden="true" />
                    {scholars[2].field}
                  </span>
                  <div className="av-scholar-name"><h3>{scholars[2].name}</h3><p lang="ar" dir="rtl">{scholars[2].arabic}</p></div>
                  <p className="av-scholar-description">{scholars[2].description}</p>
                  <Link className="av-scholar-action" href="/about" aria-label="Meet our scholars and advisors"><ArrowUpRight size={18} aria-hidden="true" /></Link>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section className="av-pathways" id="roadmaps" aria-labelledby="av-pathways-title">
          <div className="av-pathway-top" data-reveal>
            <div>
              <p className="av-section-label"><span>02</span> STUDY ROADMAPS</p>
              <h2 id="av-pathways-title">Choose a<br /><em>study route.</em></h2>
            </div>
          </div>
          <div className="av-pathway-grid">
            <Link className="av-pathway av-pathway-quran" href="/roadmap#quran" aria-label="Explore the seven-stage Qur’an roadmap" data-reveal>
              <span className="av-pathway-index">07 STAGES</span>
              <span className="av-pathway-name">The Qur’an</span>
              <span className="av-pathway-detail">From Qaaidah Essentials to the Complete Ijazah Program.</span>
              <span className="av-pathway-link" aria-hidden="true"><ArrowUpRight size={17} /></span>
            </Link>
            <Link className="av-pathway av-pathway-arabic" href="/roadmap#arabic" aria-label="Explore the three-stage Arabic roadmap" data-reveal>
              <span className="av-pathway-index">03 STAGES</span>
              <span className="av-pathway-name">Arabic</span>
              <span className="av-pathway-detail">From foundational essentials to advanced study.</span>
              <span className="av-pathway-link" aria-hidden="true"><ArrowUpRight size={17} /></span>
            </Link>
          </div>
        </section>

        <section className="av-offerings" id="courses" aria-labelledby="av-offerings-title">
          <div className="av-offerings-head" data-reveal>
            <div>
              <p className="av-section-label"><span>03</span> THE COURSE LIBRARY</p>
              <h2 id="av-offerings-title">Study that<br /><em>stays with you.</em></h2>
            </div>
            <div className="av-offerings-aside">
              <p>Selected courses &amp; explorations</p>
              <span>Traditional texts. Guided study.<br />A living relationship with knowledge.</span>
              <Link className="av-inline-link" href="/courses">View all courses <ArrowUpRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>
          <div className="av-course-grid">
            {courses.map((course) => (
              <Link className={`av-course-card av-course-card-${course.theme}`} href={course.href} key={course.number} data-reveal>
                <div className="av-course-image-wrap">
                  <img src={publicImage(course.image)} alt="" loading="eager" decoding="sync" />
                  <span className="av-course-number">{course.number} / 03</span>
                  <span className="av-course-card-arrow"><ArrowUpRight size={20} aria-hidden="true" /></span>
                </div>
                <div className="av-course-card-copy">
                  <div><span className="av-course-teacher">{course.teacher}</span><span className="av-course-detail">{course.detail}</span></div>
                  <h3>{course.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="av-closing" data-reveal aria-labelledby="av-closing-title">
          <p className="av-section-label"><span>04</span> BEGIN WHERE YOU ARE</p>
          <h2 id="av-closing-title">The next step<br />starts <em>here.</em></h2>
          <div className="av-closing-actions">
            <Link className="av-button" href="/contact">Begin your journey <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <Link className="av-closing-link" href="/sign-in">Learner portal <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <span className="av-closing-orbit" aria-hidden="true">AL-RAAJIH · LONDON · QUR’AN · ARABIC</span>
        </section>
      </main>
    </PublicSiteShell>
  );
}
