import { ArrowDown, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import type { AnchorHTMLAttributes } from "react";
import "./_group.css";

type PreviewLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

function PreviewLink({ href, children, ...props }: PreviewLinkProps) {
  return (
    <a href={href} {...props} onClick={(event) => event.preventDefault()}>
      {children}
    </a>
  );
}

export function Current() {
  return (
    <main className="av-home-preview">
      <section className="av-hero" aria-labelledby="av-current-title">
        <div className="av-hero-grid" aria-hidden="true" />
        <div className="av-hero-copy">
          <p className="av-eyebrow">
            <span /> AL-RAAJIH INSTITUTE
            <PreviewLink className="av-eyebrow-read-more" href="/about">
              Read more <ArrowRight size={12} aria-hidden="true" />
            </PreviewLink>
          </p>
          <h1 id="av-current-title">Nurturing<br /><span>Quranic Heritage</span></h1>
          <p className="av-lede">
            Authentic Quranic education, where traditional systems meet modern learning methods.
          </p>
          <div className="av-actions">
            <PreviewLink className="av-button" href="/contact">
              Begin Your Journey <ArrowUpRight size={17} aria-hidden="true" />
            </PreviewLink>
            <PreviewLink className="av-text-link" href="/courses">
              Explore Programs <ArrowRight size={16} aria-hidden="true" />
            </PreviewLink>
          </div>
          <div className="av-hero-foot">
            <span>AL-RAAJIH INSTITUTE</span><i /><span>ESTABLISHED IN TRADITION</span>
          </div>
        </div>
        <figure className="av-video">
          <div className="av-video-label">
            <span className="av-video-play"><Play size={12} fill="currentColor" /></span>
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
          <figcaption><span>Learning with purpose</span><span>01 / 03</span></figcaption>
          <span className="av-video-stamp" aria-hidden="true">AR</span>
        </figure>
        <a className="av-scroll" href="#av-current-title">
          <span>SCROLL TO EXPLORE</span><ArrowDown size={14} aria-hidden="true" />
        </a>
        <div className="av-hero-side" aria-hidden="true">AN INSTITUTE FOR QUR’ANIC LEARNING · LONDON</div>
      </section>
    </main>
  );
}
