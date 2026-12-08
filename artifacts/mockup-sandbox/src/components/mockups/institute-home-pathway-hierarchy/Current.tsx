import "./_group.css";
import { ArrowUpRight } from "lucide-react";

export function Current() {
  return (
    <div className="pathway-preview">
      <section className="av-pathways" aria-labelledby="av-pathways-current">
        <div className="av-pathway-top">
          <div>
            <p className="av-section-label"><span>02</span> STUDY ROADMAPS</p>
            <h2 id="av-pathways-current">Choose a<br /><em>study route.</em></h2>
          </div>
        </div>
        <div className="av-pathway-grid">
          <a className="av-pathway av-pathway-quran" href="/roadmap#quran" aria-label="Explore the seven-stage Qur’an roadmap">
            <span className="av-pathway-index">07 STAGES</span>
            <span className="av-pathway-name">The Qur’an</span>
            <span className="av-pathway-detail">From Qaaidah Essentials to the Complete Ijazah Program.</span>
            <span className="av-pathway-link" aria-hidden="true"><ArrowUpRight size={17} /></span>
          </a>
          <a className="av-pathway av-pathway-arabic" href="/roadmap#arabic" aria-label="Explore the three-stage Arabic roadmap">
            <span className="av-pathway-index">03 STAGES</span>
            <span className="av-pathway-name">Arabic</span>
            <span className="av-pathway-detail">From foundational essentials to advanced study.</span>
            <span className="av-pathway-link" aria-hidden="true"><ArrowUpRight size={17} /></span>
          </a>
        </div>
      </section>
    </div>
  );
}
