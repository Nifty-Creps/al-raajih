import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import type { AnchorHTMLAttributes } from "react";
import "./_group.css";
import "./Reimagined.css";

type PreviewLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

function PreviewLink({ href, children, ...props }: PreviewLinkProps) {
  return (
    <a href={href} {...props} onClick={(event) => event.preventDefault()}>
      {children}
    </a>
  );
}

export function Reimagined() {
  return (
    <main className="av-home-preview av-home-preview--reimagined">
      <section className="av-hero" aria-labelledby="av-title">
        <div className="av-hero-grid" aria-hidden="true" />
        <div className="av-hero-copy">
          <PreviewLink className="av-eyebrow" href="/roadmap">
            <span aria-hidden="true" />
            EXPLORE THE STUDY ROADMAP
            <ArrowRight size={12} aria-hidden="true" />
          </PreviewLink>
          <h1 id="av-title">
            Nurturing
            <br />
            <span>Quranic Heritage</span>
          </h1>
          <p className="av-lede">
            Authentic Quranic education, where traditional systems meet modern
            learning methods.
          </p>
          <div className="av-actions">
            <PreviewLink className="av-button" href="/contact">
              Begin Your Journey{" "}
              <ArrowUpRight size={17} aria-hidden="true" />
            </PreviewLink>
          </div>
        </div>
        <figure
          className="av-video av-video--refined"
          aria-label="Introduction to Al-Raajih Institute"
        >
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
        <a
          className="av-scroll"
          href="#scholars"
          onClick={(event) => event.preventDefault()}
        >
          <span>SCROLL TO EXPLORE</span>
          <ArrowDown size={14} aria-hidden="true" />
        </a>
      </section>
    </main>
  );
}
