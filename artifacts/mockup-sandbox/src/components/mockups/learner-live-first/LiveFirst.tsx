import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FolderOpen,
  Home,
  Info,
  Megaphone,
  Radio,
  RefreshCw,
  UserRound,
} from "lucide-react";
import "./LiveFirst.css";

type LiveSession = {
  title: string;
  startsAt: string;
  timeZone: string;
  duration?: string;
  details?: string;
  accessNotes?: string;
  joinUrl?: string;
};

type SessionState =
  | { status: "loading" }
  | { status: "unavailable"; onRetry?: () => void }
  | { status: "absent" }
  | { status: "scheduled"; session: LiveSession };

function LiveSessionPanel({ state }: { state: SessionState }) {
  return (
    <section className="lf-session" aria-labelledby="lf-session-title">
      <div className="lf-session-top">
        <span className="lf-kicker"><span className="lf-live-dot" /> LIVE TEACHING</span>
        <Radio size={19} strokeWidth={1.7} aria-hidden="true" />
      </div>
      {state.status === "loading" ? (
        <div className="lf-loading" aria-label="Loading live session">
          <span /><span /><span />
          <small>Checking for session details…</small>
        </div>
      ) : state.status === "unavailable" ? (
        <div className="lf-session-state">
          <h2 id="lf-session-title">Session details aren’t available</h2>
          <p>We couldn’t load the latest information. Try again in a moment.</p>
          <button type="button" className="lf-retry" onClick={state.onRetry}>
            <RefreshCw size={14} /> Try again
          </button>
        </div>
      ) : state.status === "scheduled" ? (
        <div className="lf-session-state">
          <p className="lf-session-overline">NEXT LIVE SESSION</p>
          <h2 id="lf-session-title">{state.session.title}</h2>
          <div className="lf-session-facts">
            <span><CalendarDays size={15} />{state.session.startsAt}</span>
            <span><Clock3 size={15} />{state.session.timeZone}{state.session.duration ? ` · ${state.session.duration}` : ""}</span>
          </div>
          {state.session.details && <p className="lf-session-detail">{state.session.details}</p>}
          {state.session.accessNotes && <p className="lf-access-note"><Info size={14} />{state.session.accessNotes}</p>}
          {state.session.joinUrl && <a className="lf-join" href={state.session.joinUrl} target="_blank" rel="noreferrer">Join live class <ArrowRight size={16} /></a>}
        </div>
      ) : (
        <div className="lf-session-state">
          <span className="lf-session-ornament" aria-hidden="true"><CalendarDays size={22} /></span>
          <p className="lf-session-overline">YOUR NEXT STEP</p>
          <h2 id="lf-session-title">No session details yet.</h2>
          <p>Session details will appear here when your teacher shares them. Check back here for the time, access link, and any notes.</p>
        </div>
      )}
      <div className="lf-session-footer">
        <span>TAUGHT LIVE BY YOUR TEACHER</span>
        <span className="lf-session-marker">01 <i /> LIVE</span>
      </div>
    </section>
  );
}

const navItems = [
  { label: "My study", href: "#overview", icon: Home },
  { label: "Course lessons", href: "#lessons", icon: BookOpen },
  { label: "Resources", href: "#resources", icon: FolderOpen },
  { label: "Progress", href: "#progress", icon: CheckCircle2 },
  { label: "Announcements", href: "#announcements", icon: Megaphone },
];

export function LiveFirst() {
  // The absent state is intentional for this preview. Live session data can be
  // supplied here without changing the session panel's loading/error/scheduled UI.
  const sessionState: SessionState = { status: "absent" };

  return (
    <main className="lf-app" id="overview">
      <div className="lf-frame">
        <aside className="lf-sidebar" aria-label="Student workspace navigation">
          <a className="lf-brand" href="#overview" aria-label="Al-Raajih student home">
            <img src="/__mockup/images/al-raajih-logo-forest.png" alt="Al-Raajih Institute" />
          </a>
          <p className="lf-side-label">YOUR WORKSPACE</p>
          <nav className="lf-nav">
            {navItems.map(({ label, href, icon: Icon }, index) => (
              <a className={index === 0 ? "is-active" : ""} href={href} key={label} aria-current={index === 0 ? "page" : undefined}>
                <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
                {index === 0 && <i className="lf-nav-mark" />}
              </a>
            ))}
          </nav>
          <p className="lf-side-label lf-course-label">CURRENT COURSE</p>
          <a className="lf-course-mini" href="#course-materials">
            <span className="lf-mini-cover"><img src="/__mockup/images/course-covers/tuhfatul-atfaal.webp" alt="" /></span>
            <span className="lf-mini-course-copy"><strong>Tuhfatul Atfaal</strong><small>Foundations of tajweed</small></span>
            <ChevronRight size={15} />
          </a>
          <a className="lf-instructor-mini" href="#instructor">
            <span className="lf-instructor-monogram">I</span>
            <span><small>YOUR INSTRUCTOR</small><strong>Meet your teacher</strong></span>
            <ArrowDownRight size={15} />
          </a>
          <div className="lf-side-bottom"><span>AL-RAAJIH INSTITUTE</span><i /> STUDENT SPACE</div>
        </aside>

        <section className="lf-main">
          <header className="lf-topbar">
            <div className="lf-breadcrumb"><span>Student space</span><ChevronRight size={14} /><strong>My study</strong></div>
            <a className="lf-course-link" href="#course-materials"><BookOpen size={15} /> My courses <ArrowRight size={14} /></a>
          </header>

          <div className="lf-content">
            <section className="lf-welcome">
              <div>
                <p className="lf-eyebrow"><span /> TUHFATUL ATFAAL · FIRST RUN</p>
                <h1>Learn together,<br /><em>live with your teacher.</em></h1>
                <p className="lf-welcome-note">This first run is taught live. Your study home will keep the next steps close.</p>
              </div>
              <div className="lf-run-stamp" aria-label="First live run">
                <span>FIRST</span><strong>رَوْنَق</strong><small>LIVE RUN</small>
              </div>
            </section>

            <div className="lf-main-grid">
              <div className="lf-primary">
                <LiveSessionPanel state={sessionState} />

                <section className="lf-recording-note" aria-labelledby="lf-recording-title">
                  <span className="lf-note-icon"><Info size={17} /></span>
                  <div>
                    <p className="lf-note-label">A NOTE ABOUT RECORDINGS</p>
                    <h2 id="lf-recording-title">No recordings for this program at this stage.</h2>
                    <p>Whether recordings will be available is undecided. The institute will discuss this separately.</p>
                  </div>
                </section>

                <section className="lf-materials" id="course-materials">
                  <div className="lf-materials-art">
                    <img src="/__mockup/images/course-covers/tuhfatul-atfaal.webp" alt="" />
                    <span className="lf-art-label">THE COURSE</span>
                  </div>
                  <div className="lf-materials-copy">
                    <p className="lf-section-kicker">YOUR STUDY MATERIALS</p>
                    <h2>A place for what<br />supports the live class.</h2>
                    <p>Lessons and resources will be gathered here as they’re shared. Start with the materials, then return for session details.</p>
                    <a className="lf-text-link" href="#lessons">Explore course lessons <ArrowRight size={15} /></a>
                  </div>
                </section>
              </div>

              <aside className="lf-secondary" aria-label="Course information and shortcuts">
                <section className="lf-next-card">
                  <div className="lf-next-number">01</div>
                  <div className="lf-next-content">
                    <p className="lf-section-kicker">HOW THIS RUN WORKS</p>
                    <h2>Live first.<br />Study alongside.</h2>
                    <p>Your teacher leads the learning live. This home is where you’ll find session details and supporting materials.</p>
                    <a href="#lessons" className="lf-next-link">See course lessons <ArrowRight size={14} /></a>
                  </div>
                  <div className="lf-next-rule"><span /><span /><span /></div>
                </section>

                <section className="lf-shortcuts" aria-labelledby="lf-shortcuts-title">
                  <div className="lf-shortcuts-heading">
                    <p className="lf-section-kicker">YOUR SPACE</p>
                    <h2 id="lf-shortcuts-title">Go to a section</h2>
                  </div>
                  <a href="#lessons" id="lessons"><span className="lf-shortcut-icon"><BookOpen size={16} /></span><span><strong>Course lessons</strong><small>Explore the lesson space</small></span><ChevronRight size={15} /></a>
                  <a href="#resources" id="resources"><span className="lf-shortcut-icon"><FolderOpen size={16} /></span><span><strong>Resources</strong><small>Materials for your study</small></span><ChevronRight size={15} /></a>
                  <a href="#progress" id="progress"><span className="lf-shortcut-icon"><CheckCircle2 size={16} /></span><span><strong>Progress</strong><small>Keep track of your learning</small></span><ChevronRight size={15} /></a>
                  <a href="#announcements" id="announcements"><span className="lf-shortcut-icon"><Megaphone size={16} /></span><span><strong>Announcements</strong><small>Updates from the institute</small></span><ChevronRight size={15} /></a>
                </section>

                <section className="lf-teacher-card" id="instructor">
                  <span className="lf-teacher-avatar"><UserRound size={19} /></span>
                  <div><p className="lf-section-kicker">YOUR INSTRUCTOR</p><h2>Ustadh Ibrahim</h2><p>Guidance for your Tuhfatul Atfaal study.</p></div>
                  <ArrowRight className="lf-teacher-arrow" size={16} />
                </section>
              </aside>
            </div>

            <footer className="lf-footer">
              <span>AL-RAAJIH INSTITUTE</span><i /><span>STUDY WITH PURPOSE</span>
              <span className="lf-footer-course">TUHFATUL ATFAAL · FIRST RUN</span>
            </footer>
          </div>
        </section>
      </div>

      <nav className="lf-mobile-nav" aria-label="Student navigation">
        {navItems.map(({ label, href, icon: Icon }, index) => (
          <a href={href} key={label} className={index === 0 ? "is-active" : ""} aria-current={index === 0 ? "page" : undefined}>
            <Icon size={18} /><span>{index === 4 ? "Updates" : index === 1 ? "Lessons" : label}</span>
          </a>
        ))}
      </nav>

    </main>
  );
}
