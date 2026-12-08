import type { ReactNode } from "react";
import { INSTITUTE_LOGO_URL } from "./preview-support";
import "./Current.css";

const manuscriptImage = "/__mockup/images/atelier-ustadh-ibrahim-manuscript.png";

export function AuthFrame({
  children,
  eyebrow,
  title,
}: {
  children: ReactNode;
  eyebrow: string;
  title: string;
}) {
  return (
    <main className="auth-page">
      <header className="auth-header">
        <a className="raajih-brand" href="/" aria-label="Al-Raajih Institute course home">
          <img className="raajih-logo" src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" />
        </a>
        <a className="auth-back-link" href="/">Back to course <span aria-hidden="true">↗</span></a>
      </header>
      <section className="auth-layout" aria-labelledby="auth-title">
        <div className="auth-introduction">
          <p className="auth-eyebrow">{eyebrow}</p>
          <h1 id="auth-title">{title}</h1>
          <p className="auth-copy">
            A quiet place to continue your guided reading of Tuhfatul Atfaal with Ustadh Ibrahim.
          </p>
          <figure className="auth-art">
            <img src={manuscriptImage} alt="An Arabic manuscript open on a wooden book stand" />
            <figcaption><span lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</span><small>A STUDY IN THE FOUNDATIONS OF TAJWEED</small></figcaption>
          </figure>
        </div>
        <div className="auth-form-wrap">{children}</div>
      </section>
      <footer className="auth-footer"><span>AL-RAAJIH INSTITUTE</span><i /><span>A GUIDED STUDY · TUHFATUL ATFAAL</span></footer>
    </main>
  );
}