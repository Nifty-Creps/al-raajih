import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { PublicSiteShell, usePublicPageMeta } from "@/components/public-site-shell";
import "@/styles/roadmap-interactive.css";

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

const pathways = {
  quran: {
    id: "quran",
    label: "Qur’an studies",
    tag: "PATHWAY 01",
    description: "Seven stages from the essentials of reading through the recitation traditions.",
    stages: quranStages,
  },
  arabic: {
    id: "arabic",
    label: "Arabic studies",
    tag: "PATHWAY 02",
    description: "Three stages, from foundational Arabic to advanced linguistics.",
    stages: arabicStages,
  },
};

type PathwayKey = keyof typeof pathways;

export function RoadmapPage() {
  usePublicPageMeta(
    "Study Roadmap",
    "Explore Al-Raajih Institute’s seven-stage Qur’an pathway and three-stage Arabic pathway, from foundational study to advanced recitation.",
  );
  const [pathwayKey, setPathwayKey] = useState<PathwayKey>(() =>
    window.location.hash === "#arabic" ? "arabic" : "quran",
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const pathway = pathways[pathwayKey];
  const selectedStage = pathway.stages[selectedIndex];
  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const };

  useEffect(() => {
    function syncPathwayFromHash() {
      const hash = window.location.hash;
      if (hash !== "#quran" && hash !== "#arabic") return;
      const nextPathway = hash === "#arabic" ? "arabic" : "quran";
      setPathwayKey(nextPathway);
      setSelectedIndex(0);
    }

    window.addEventListener("hashchange", syncPathwayFromHash);
    return () => window.removeEventListener("hashchange", syncPathwayFromHash);
  }, []);

  function choosePathway(key: PathwayKey) {
    setPathwayKey(key);
    setSelectedIndex(0);
    window.history.replaceState(window.history.state, "", `#${key}`);
  }

  function moveStage(direction: -1 | 1) {
    setSelectedIndex((current) =>
      Math.min(pathway.stages.length - 1, Math.max(0, current + direction)),
    );
  }

  return (
    <PublicSiteShell tone="light">
      <main
        id="public-main"
        className="institution-page roadmap-page refresh-roadmap-page roadmap-interactive"
      >
        <section className="interactive-hero">
          <div className="interactive-hero-copy">
            <p className="public-kicker">Study roadmap</p>
            <h1>
              Your path to
              <br />
              <em>excellence.</em>
            </h1>
            <p className="interactive-intro">
              Seven Qur’an stages and three Arabic stages, from foundational learning to advanced study.
            </p>
          </div>
        </section>

        <section
          className="pathway-explorer"
          id="pathway-explorer"
          aria-label="Explore learning pathways"
        >
          <div className="explorer-heading">
            <div>
              <p className="public-kicker">Qur’an &amp; Arabic</p>
              <h2>Choose where to begin</h2>
            </div>
          </div>

          <div className="pathway-switch" role="tablist" aria-label="Learning pathways">
            {(Object.keys(pathways) as PathwayKey[]).map((key) => {
              const item = pathways[key];
              const isActive = key === pathwayKey;

              return (
                <button
                  className={`pathway-tab${isActive ? " is-active" : ""}`}
                  type="button"
                  role="tab"
                  id={`${item.id}-tab`}
                  aria-selected={isActive}
                  aria-controls={item.id}
                  tabIndex={isActive ? 0 : -1}
                  key={key}
                  onClick={() => choosePathway(key)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                      event.preventDefault();
                      const nextKey = key === "quran" ? "arabic" : "quran";
                      choosePathway(nextKey);
                      document.getElementById(`${nextKey}-tab`)?.focus();
                    }
                  }}
                >
                  <span className="tab-number">{item.tag}</span>
                  <span>{item.label}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              className="pathway-panel"
              id={pathway.id}
              role="tabpanel"
              aria-labelledby={`${pathway.id}-tab`}
              key={pathway.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={transition}
            >
              <header className="pathway-panel-heading">
                <div>
                  <span className="track-tag">{pathway.tag}</span>
                  <h3>{pathway.label}</h3>
                </div>
                <p>{pathway.description}</p>
              </header>

              <div className="timeline-layout">
                <div className="stage-timeline" role="group" aria-label={`${pathway.label} stages`}>
                  <span className="timeline-rule" aria-hidden="true" />
                  {pathway.stages.map(([number, title], index) => {
                    const isSelected = index === selectedIndex;

                    return (
                      <button
                        className={`timeline-stop${isSelected ? " is-selected" : ""}`}
                        type="button"
                        aria-current={isSelected ? "step" : undefined}
                        aria-label={`Stage ${number}: ${title}`}
                        key={number}
                        onClick={() => setSelectedIndex(index)}
                      >
                        <span className="timeline-dot">{number}</span>
                        <span className="timeline-stop-title">{title}</span>
                      </button>
                    );
                  })}
                </div>

                <article className="stage-detail" aria-live="polite" aria-atomic="true">
                  <div className="stage-detail-top">
                    <span className="detail-index">STAGE {selectedStage[0]}</span>
                    <span className="detail-count">
                      {String(selectedIndex + 1).padStart(2, "0")}
                      <i />
                      {String(pathway.stages.length).padStart(2, "0")}
                    </span>
                  </div>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      className="stage-detail-copy"
                      key={`${pathway.id}-${selectedStage[0]}`}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 7 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -5 }}
                      transition={transition}
                    >
                      <span className="detail-large-number">{selectedStage[0]}</span>
                      <h4>{selectedStage[1]}</h4>
                      <p>{selectedStage[2]}</p>
                      {pathwayKey === "quran" && selectedStage[0] === "04" && (
                        <Link className="stage-related" href="/courses/tuhfatul-atfaal">
                          Current course
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </Link>
                      )}
                    </motion.div>
                  </AnimatePresence>
                  <div className="stage-detail-controls">
                    <button
                      type="button"
                      className="stage-nav-button"
                      onClick={() => moveStage(-1)}
                      disabled={selectedIndex === 0}
                      aria-label="Previous stage"
                    >
                      <ChevronLeft size={16} aria-hidden="true" />
                      Previous
                    </button>
                    <button
                      type="button"
                      className="stage-nav-button stage-nav-next"
                      onClick={() => moveStage(1)}
                      disabled={selectedIndex === pathway.stages.length - 1}
                      aria-label="Next stage"
                    >
                      Next
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              </div>

              <p className="roadmap-note">
                These published pathways outline progression; they do not confirm current enrolment or
                course availability. Contact us to discuss your level and learning goals.
              </p>
            </motion.div>
          </AnimatePresence>
        </section>
      </main>
    </PublicSiteShell>
  );
}
