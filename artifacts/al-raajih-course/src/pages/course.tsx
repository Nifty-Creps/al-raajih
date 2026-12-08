import { EnrollmentSection } from "@/components/enrollment-section";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import "@/styles/course.css";
import "@/styles/course-home-polished.css";
import "@/styles/course-home-light-editorial.css";
import "@/styles/course-study-section.css";
import { PublicCourseNav } from "@/components/public-course-nav";
import { PublicSiteFooter, usePublicPageMeta } from "@/components/public-site-shell";

const IMG = `${import.meta.env.BASE_URL}images/atelier-ustadh-ibrahim-manuscript.png`;

export default function CoursePage() {
  usePublicPageMeta("Tuhfatul Atfaal Course", "Study the core tajwīd rules of Tuhfatul Atfaal in a guided sharḥ with Ustadh Ibrahim. Weekly lessons begin 17 October. Fee £45.");
  return (
    <div className="polished-course">
      <div className="raajih-page">
      <PublicCourseNav />
      <main id="top">
        <section className="raajih-hero" aria-labelledby="course-title">
          <Link className="raajih-course-library-link" href="/courses#courses" data-testid="link-breadcrumb-courses-tuhfatul-atfaal">
            <ArrowLeft aria-hidden="true" size={14} strokeWidth={1.8} />
            <span>All courses</span>
          </Link>
          <div className="raajih-layout">
            <div className="raajih-copy">
              <h1 className="raajih-title" id="course-title">Tuhfatul <em>Atfaal</em></h1>
              <p className="raajih-description">
                Study the poem’s core tajwīd rules in a guided sharḥ.
              </p>
              <div className="raajih-hero-details">
                <div className="raajih-guide">
                  <span className="raajih-guide-mark" aria-hidden="true">I</span>
                  <span className="raajih-guide-copy">
                    <span className="raajih-guide-label">Instructor</span>
                    <span className="raajih-guide-name">Ustadh Ibrahim</span>
                  </span>
                </div>
                <div className="raajih-hero-meta" aria-label="Course details">
                  <div>
                    <span>Lessons</span>
                    <strong>Weekly</strong>
                  </div>
                  <div>
                    <span>Begins</span>
                    <strong>17 October</strong>
                  </div>
                  <div>
                    <span>Course fee</span>
                    <strong>£45</strong>
                  </div>
                </div>
              </div>
              <a className="raajih-scroll" href="#enrol">Enrol by bank transfer <span aria-hidden="true">↓</span></a>
            </div>
            <figure className="raajih-art-wrap">
              <div className="raajih-art">
                <img className="raajih-art-image" src={IMG} alt="An illuminated Arabic manuscript open on a wooden book stand" />
                <div className="raajih-art-content">
                  <p className="raajih-arabic-subtitle" lang="ar" dir="rtl">شَرْح</p>
                  <div className="raajih-art-rule" aria-hidden="true" />
                  <p className="raajih-arabic" lang="ar" dir="rtl">
                    <span>تُحْفَةُ</span>{" "}
                    <span>الأَطْفَال</span>
                  </p>
                </div>
              </div>
            </figure>
          </div>
        </section>

        <section className="raajih-study" id="details" aria-labelledby="study-title">
          <div className="raajih-study-inner">
            <div className="raajih-study-heading">
              <div className="raajih-study-title">
                <p className="raajih-study-eyebrow">
                  A live, guided walkthrough of Tuhfatul Atfaal, made simple and practical.
                </p>
                <h2 id="study-title">What you&apos;ll study.</h2>
              </div>
            </div>
            <div className="raajih-study-topics">
              <article className="raajih-study-topic">
                <div className="raajih-study-topic-meta">
                  <span>01</span>
                  <span>THE POEM</span>
                </div>
                <h3>Tuhfatul Atfaal</h3>
                <p>A clear, accessible explanation of the poem&apos;s verses.</p>
              </article>
              <article className="raajih-study-topic">
                <div className="raajih-study-topic-meta">
                  <span>02</span>
                  <span>THE RULES</span>
                </div>
                <h3>Learn the rules</h3>
                <p>The foundational rules of tajweed, understood clearly.</p>
              </article>
              <article className="raajih-study-topic">
                <div className="raajih-study-topic-meta">
                  <span>03</span>
                  <span>IN PRACTICE</span>
                </div>
                <h3>Apply them with confidence</h3>
                <p>Practical guidance on applying tajweed when reading the Qur&apos;an.</p>
              </article>
            </div>
            <a className="raajih-scroll" href="#enrol" data-testid="link-tuhfatul-enrol">Continue to bank-transfer enrolment <span aria-hidden="true">↓</span></a>
          </div>
        </section>

        <EnrollmentSection />
      </main>
      <PublicSiteFooter tone="light" />
      </div>
    </div>
  );
}
