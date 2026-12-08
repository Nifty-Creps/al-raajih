import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  FolderOpen,
  Home,
  Megaphone,
  Radio,
  Settings2,
} from "lucide-react";
import "./_group.css";
import "./Current.css";

export function Current() {
  return (
    <main className="sw-app">
      <div className="sw-shell">
        <aside className="sw-sidebar" aria-label="Student workspace navigation">
          <a className="sw-brand" href="#overview" aria-label="Al-Raajih student home">
            <img className="sw-brand-logo" src="/__mockup/images/al-raajih-logo-forest.png" alt="Al-Raajih Institute" />
          </a>
          <div className="sw-side-label">YOUR WORKSPACE</div>
          <nav className="sw-nav">
            <button className="active" type="button" aria-current="page"><Home size={17} /><span>My study</span></button>
            <button type="button"><BookOpen size={17} /><span>Course lessons</span><i>00</i></button>
            <button type="button"><FolderOpen size={17} /><span>Resources</span></button>
            <button type="button"><CheckCircle2 size={17} /><span>Progress</span></button>
            <button type="button"><Megaphone size={17} /><span>Announcements</span></button>
          </nav>
          <div className="sw-side-label sw-course-label">CURRENT COURSE</div>
          <button className="sw-sidebar-course" type="button">
            <div className="sw-sidebar-cover">
              <img src="/__mockup/images/course-covers/tuhfatul-atfaal.webp" alt="" />
              <span lang="ar" dir="rtl">ط</span>
            </div>
            <span className="sw-sidebar-course-copy">
              <strong>Tuhfatul Atfaal</strong>
              <span>Foundations of tajweed</span>
            </span>
            <span className="sw-mini-progress" aria-hidden="true"><span style={{ width: "0%" }} /></span>
            <span className="sw-mini-progress-caption"><span>0% complete</span><span>00 / 00</span></span>
          </button>
          <div className="sw-sidebar-bottom">
            <div className="sw-teacher-avatar" aria-hidden="true">I</div>
            <div><small>YOUR INSTRUCTOR</small><strong>Ustadh Ibrahim</strong></div>
            <span className="sw-online-dot" aria-hidden="true" />
          </div>
        </aside>

        <section className="sw-main">
          <header className="sw-topbar">
            <div className="sw-breadcrumb"><span>Student space</span><ChevronRight size={14} /><strong>My study</strong></div>
            <div className="sw-topbar-actions">
              <span className="sw-course-library-link"><BookOpen size={15} /><span>My courses</span></span>
              <button className="sw-settings-button" type="button" aria-label="Course settings"><Settings2 size={17} /></button>
            </div>
          </header>

          <div className="sw-content">
            <section className="sw-welcome" id="overview">
              <div>
                <div className="sw-eyebrow"><span /> YOUR LEARNING HOME</div>
                <h1>Good to see you <em>back.</em></h1>
                <p>Your Tuhfatul Atfaal study, all in one place.</p>
              </div>
            </section>

            <div className="sw-dashboard-grid">
              <div className="sw-primary-column">
                <section className="sw-feature-card" aria-labelledby="sw-feature-title">
                  <div className="sw-media">
                    <img src="/__mockup/images/course-covers/tuhfatul-atfaal.webp" alt="Tuhfatul Atfaal course cover" />
                    <div className="sw-media-top"><span><i /> YOUR COURSE</span></div>
                    <span className="sw-arabic-title" lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</span>
                    <div className="sw-media-bottom"><span>COURSE OVERVIEW</span><span>WITH USTADH IBRAHIM</span></div>
                  </div>
                  <div className="sw-feature-copy">
                    <div className="sw-feature-meta"><span className="sw-up-next">COURSE UPDATE</span></div>
                    <h2 id="sw-feature-title">Your study space is ready.</h2>
                    <p>Published lessons from Ustadh Ibrahim will appear here as they become available.</p>
                    <div className="sw-feature-actions">
                      <button className="sw-secondary-action" type="button"><BookOpen size={16} /><span>Browse lessons</span></button>
                    </div>
                  </div>
                </section>
              </div>

              <aside className="sw-dashboard-aside" aria-label="Your instructor">
                <section className="sw-live-class-card" aria-labelledby="sw-live-class-title">
                  <div className="sw-live-card-heading">
                    <span className="sw-live-pill"><i /> LIVE CLASS</span>
                    <Radio size={17} aria-hidden="true" />
                  </div>
                  <div className="sw-live-state">
                    <strong id="sw-live-class-title">No class scheduled</strong>
                    <span>Your teacher’s next live class will appear here.</span>
                  </div>
                </section>
                <section className="sw-guide-card" id="instructor" aria-label="Your instructor">
                  <div className="sw-guide-avatar" aria-hidden="true">I</div>
                  <div><span className="sw-eyebrow">YOUR INSTRUCTOR</span><strong>Ustadh Ibrahim</strong><p>Guidance for your Tuhfatul Atfaal study.</p></div>
                </section>
              </aside>
            </div>
            <footer className="sw-footer"><span>AL-RAAJIH INSTITUTE</span><i /><span>TUHFATUL ATFAAL · STUDENT SPACE</span></footer>
          </div>
        </section>

        <nav className="sw-mobile-nav" aria-label="Student navigation">
          <button type="button" aria-current="page"><Home size={18} /><span>Study</span></button>
          <button type="button"><BookOpen size={18} /><span>Lessons</span></button>
          <button type="button"><FolderOpen size={18} /><span>Resources</span></button>
          <button type="button"><CheckCircle2 size={18} /><span>Progress</span></button>
          <button type="button"><Megaphone size={18} /><span>Updates</span></button>
        </nav>
      </div>
    </main>
  );
}
