import { useState, type AnchorHTMLAttributes, type ReactNode } from "react";
import { ArrowUpRight, BookOpen, Menu, X } from "lucide-react";
const INSTITUTE_LOGO_URL = "/__mockup/images/al-raajih-logo.png";

type PreviewLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

const Link = ({ href, children, onClick, ...props }: PreviewLinkProps) => (
  <a
    href={href}
    {...props}
    onClick={(event) => {
      event.preventDefault();
      onClick?.(event);
    }}
  >
    {children}
  </a>
);

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/courses", label: "Courses" },
  { href: "/plans", label: "Plans" },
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
        {links.slice(1).map((link) => (
          <Link href={link.href} key={link.href}>{link.label}</Link>
        ))}
        <Link href="/study"><BookOpen size={14} aria-hidden="true" /> Choose a study path</Link>
      </nav>
      <p className="public-footer-note">© Al-Raajih Institute</p>
    </footer>
  );
}

export function PublicSiteShell({
  children,
  tone = "dark",
}: {
  children: ReactNode;
  tone?: "dark" | "light";
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const activePath = "/courses";

  return (
    <div className={`public-site public-site--${tone}`}>
      <a className="public-skip-link" href="#public-main">Skip to content</a>
      <header className="public-header">
        <Link className="public-brand" href="/" aria-label="Al-Raajih Institute home">
          <img src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" />
        </Link>
        <button
          className="public-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="public-navigation"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
          data-testid="button-public-menu"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav
          className={`public-navigation${menuOpen ? " is-open" : ""}`}
          id="public-navigation"
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <Link
              className={`public-nav-link${activePath === link.href ? " is-current" : ""}`}
              href={link.href}
              key={link.href}
              aria-current={activePath === link.href ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Link className="public-portal-cta" href="/sign-in" onClick={() => setMenuOpen(false)}>
            Learner portal <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </nav>
      </header>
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
