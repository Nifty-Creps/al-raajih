import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { INSTITUTE_LOGO_URL } from "@/lib/brand";
import "@/styles/public-site.css";

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/courses", label: "Courses" },
  { href: "/plans", label: "Plans" },
  { href: "/contact", label: "Contact" },
];

const navigationLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/courses", label: "Courses" },
  { href: "/contact", label: "Contact" },
];

export function PublicSiteFooter({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <footer className={`public-footer public-footer--${tone}`}>
      <div className="public-footer-brand">
        <img src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" />
        <p>Authentic Qur’anic education, guided by tradition.</p>
      </div>
      <nav className="public-footer-links" aria-label="Footer navigation">
        {footerLinks.slice(1).map((link) => (
          <Link href={link.href} key={link.href}>{link.label}</Link>
        ))}
        <Link href="/study"><BookOpen size={14} aria-hidden="true" /> Choose a study path</Link>
      </nav>
      <p className="public-footer-note">© Al-Raajih Institute</p>
    </footer>
  );
}

export function PublicSiteNavigation({ sticky = false }: { sticky?: boolean }) {
  const [location] = useLocation();
  const isPortalSignIn = location === "/sign-in";
  const activePath = location.startsWith("/courses")
    ? "/courses"
    : location === "/pricing"
      ? "/plans"
      : location;
  const portalHref = isPortalSignIn
    ? `${location}${typeof window === "undefined" ? "" : window.location.search}`
    : "/sign-in";

  return (
    <header className={`public-header public-header--refined public-header--tabs${sticky ? " public-course-header" : ""}`}>
      <div className="public-header-top">
        <Link className="public-brand" href="/" aria-label="Al-Raajih Institute home">
          <img src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" />
        </Link>
        <Link
          className={`public-portal-cta${isPortalSignIn ? " is-current" : ""}`}
          href={portalHref}
          aria-current={isPortalSignIn ? "page" : undefined}
          data-testid="link-learner-portal"
        >
          Learner portal <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
      <nav className="public-navigation" aria-label="Main navigation">
        {navigationLinks.map((link) => (
          <Link
            className={`public-nav-link${activePath === link.href ? " is-current" : ""}`}
            href={link.href}
            key={link.href}
            aria-current={activePath === link.href ? "page" : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function PublicSiteShell({
  children,
  tone = "dark",
}: {
  children: ReactNode;
  tone?: "dark" | "light";
}) {
  return (
    <div className={`public-site public-site--${tone}`}>
      <a className="public-skip-link" href="#public-main">Skip to content</a>
      <PublicSiteNavigation />
      {children}
      <PublicSiteFooter tone={tone} />
    </div>
  );
}

export function usePublicPageMeta(title: string, description: string) {
  document.title = `${title} · Al-Raajih Institute`;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (meta) meta.content = description;
  const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
  if (ogTitle) ogTitle.content = `${title} · Al-Raajih Institute`;
  const ogDescription = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
  if (ogDescription) ogDescription.content = description;
}
