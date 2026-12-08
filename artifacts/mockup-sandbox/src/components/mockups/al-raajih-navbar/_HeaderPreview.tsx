import { useState, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const logoUrl = "/__mockup/images/al-raajih-logo.png";

type PreviewLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
type HeaderVariant = "current" | "refined";
type HeaderTone = "dark" | "light";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/courses", label: "Courses" },
  { href: "/plans", label: "Plans" },
  { href: "/contact", label: "Contact" },
];

function PreviewLink({ href, children, onClick, ...props }: PreviewLinkProps) {
  return (
    <a
      href={href}
      {...props}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}

export function HeaderPreview({
  variant,
  tone,
}: {
  variant: HeaderVariant;
  tone: HeaderTone;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const className = [
    "public-site",
    `public-site--${tone}`,
    "navbar-preview-site",
  ].join(" ");

  return (
    <div className={className}>
      <header className={`public-header public-header--${variant}`}>
        <PreviewLink className="public-brand" href="/" aria-label="Al-Raajih Institute home">
          <img src={logoUrl} alt="Al-Raajih Institute" />
        </PreviewLink>
        <button
          className="public-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls={`public-navigation-${variant}-${tone}`}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
        </button>
        <nav
          className={`public-navigation${menuOpen ? " is-open" : ""}`}
          id={`public-navigation-${variant}-${tone}`}
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <PreviewLink
              className={`public-nav-link${link.href === "/courses" ? " is-current" : ""}`}
              href={link.href}
              key={link.href}
              aria-current={link.href === "/courses" ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </PreviewLink>
          ))}
          <PreviewLink className="public-portal-cta" href="/sign-in" onClick={() => setMenuOpen(false)}>
            Learner portal <ArrowUpRight size={15} aria-hidden="true" />
          </PreviewLink>
        </nav>
      </header>
    </div>
  );
}
