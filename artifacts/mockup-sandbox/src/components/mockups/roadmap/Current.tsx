import { ArrowRight, ArrowUpRight } from "lucide-react";
import "./_group.css";

const quranStages = [
  ["01", "Qaaidah Essentials", "Begin with the foundations of reading and pronunciation."],
  ["02", "Tajweed Foundations", "Develop the foundational rules and their application in recitation."],
  ["03", "Memorisation / Hifdh", "Build a guided practice in memorisation and revision."],
  ["04", "Advanced Tajweed", "Study the mutoon: Tuhfatul Atfaal, Salsabil Al-Shafi and Al-Jazariyyah."],
  ["05", "Ijaza Program [Hafs]", "A pathway in the Hafs recitation tradition."],
  ["06", "Qir’aat Ashr—Foundations", "Begin study of the ten recitations."],
  ["07", "Complete Ijazah Program", "Qiraa’aat Al-Ashr through the study of mutoon."],
];

const arabicStages = [
  ["01", "Foundational & Essentials", "Build a foundation in Arabic language study."],
  ["02", "Advanced Linguistics", "Progress to advanced linguistic study."],
  ["03", "Advanced Plus Study", "Continue into the advanced plus stage."],
];

export function Current() {
  return (
    <main className="roadmap-current roadmap-page refresh-roadmap-page">
      <section className="editorial-hero editorial-hero--roadmap refresh-roadmap-hero">
        <p className="public-kicker">A guided progression <span>/</span> Learning pathways</p>
        <h1>Study with direction.<br /><em>Grow with purpose.</em></h1>
        <p>Use these pathways to understand how study may progress. Your next step depends on your experience and goals.</p>
        <a className="underlined-link" href="#quran">Explore the Qur’an pathway <ArrowRight size={15} /></a>
        <p className="refresh-roadmap-disclaimer">A pathway is a study guide and does not confirm current enrolment or course availability.</p>
      </section>
      <section className="roadmap-track refresh-roadmap-track" id="quran" aria-labelledby="quran-roadmap-title">
        <header className="roadmap-track-heading">
          <div><span className="track-tag">PATHWAY 01</span><h2 id="quran-roadmap-title">Qur’an studies</h2></div>
          <p>Seven stages from the essentials of reading through the recitation traditions.</p>
        </header>
        <div className="stage-list">
          {quranStages.map(([number, title, description]) => (
            <article className="stage-row" key={number}>
              <span className="stage-number">{number}</span>
              <div className="stage-content"><h3>{title}</h3><p>{description}</p></div>
              {number === "04" && <a href="#course" className="stage-related">Current course <ArrowUpRight size={14} /></a>}
            </article>
          ))}
        </div>
      </section>
      <section className="roadmap-track roadmap-track--arabic refresh-roadmap-track" id="arabic" aria-labelledby="arabic-roadmap-title">
        <header className="roadmap-track-heading">
          <div><span className="track-tag">PATHWAY 02</span><h2 id="arabic-roadmap-title">Arabic studies</h2></div>
          <p>A published three-stage progression from foundational essentials to advanced study.</p>
        </header>
        <div className="stage-list">
          {arabicStages.map(([number, title, description]) => (
            <article className="stage-row" key={number}>
              <span className="stage-number">{number}</span>
              <div className="stage-content"><h3>{title}</h3><p>{description}</p></div>
            </article>
          ))}
        </div>
        <p className="roadmap-note">A pathway is a study guide and does not confirm current enrolment or course availability. Contact us to discuss your level and learning goals.</p>
      </section>
    </main>
  );
}
