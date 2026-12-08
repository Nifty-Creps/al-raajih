import "./_group.css";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export function Current() {
  return (
    <div className="pathway-preview">
      <section className="av-pathways" aria-labelledby="current-pathways-title">
        <div className="av-pathway-top">
          <div>
            <p className="av-section-label"><span>02</span> YOUR STUDY, MADE VISIBLE</p>
            <h2 id="current-pathways-title">A clear path.<br /><em>Step by step.</em></h2>
          </div>
          <p>Our roadmaps bring the traditional study journey into focus — a guide to what comes next, from first foundations to advanced study.</p>
        </div>
        <div className="av-pathway-grid">
          <a className="av-pathway av-pathway-quran" href="/roadmap#quran" aria-label="Explore the seven-stage Qur’an roadmap">
            <span className="av-pathway-index">QUR’AN STUDIES <i /> 07 STAGES</span>
            <span className="av-pathway-count" aria-hidden="true">07</span>
            <span className="av-pathway-name">The Qur’an<br /><em>pathway</em></span>
            <span className="av-pathway-detail">From Qaaidah Essentials through the Complete Ijazah Program.</span>
            <span className="av-pathway-link">Explore the seven stages <ArrowUpRight size={16} aria-hidden="true" /></span>
          </a>
          <a className="av-pathway av-pathway-arabic" href="/roadmap#arabic" aria-label="Explore the three-stage Arabic roadmap">
            <span className="av-pathway-index">ARABIC LANGUAGE <i /> 03 STAGES</span>
            <span className="av-pathway-count" aria-hidden="true">03</span>
            <span className="av-pathway-name">Arabic<br /><em>pathway</em></span>
            <span className="av-pathway-detail">A three step journey to mastery.</span>
            <span className="av-pathway-link">Explore the three stages <ArrowUpRight size={16} aria-hidden="true" /></span>
          </a>
        </div>
        <a className="av-all-roadmap" href="/roadmap">View the complete study roadmap <ArrowRight size={15} aria-hidden="true" /></a>
      </section>
    </div>
  );
}
