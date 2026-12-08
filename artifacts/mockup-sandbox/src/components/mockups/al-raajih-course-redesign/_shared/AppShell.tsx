import type { ReactNode } from "react";
import { BookOpen, Home, UserRound } from "lucide-react";
import "./AppShell.css";

type CourseAppShellProps = {
  active?: "home" | "courses" | "portal";
  children: ReactNode;
};

const navigation = [
  { label: "Home", href: "#home", key: "home", Icon: Home },
  { label: "Courses", href: "#courses", key: "courses", Icon: BookOpen },
  { label: "Learner portal", href: "#portal", key: "portal", Icon: UserRound },
] as const;

export function CourseAppShell({ active = "courses", children }: CourseAppShellProps) {
  return (
    <div className="raajih-app-shell min-h-screen">
      <aside className="raajih-app-rail" aria-label="Al-Raajih course navigation">
        <a className="raajih-app-brand" href="#home" aria-label="Al-Raajih Institute home">
          <img src="/__mockup/images/al-raajih-logo.png" alt="Al-Raajih Institute" />
        </a>
        <p className="raajih-app-rail-label">Learning</p>
        <nav className="raajih-app-rail-nav">
          {navigation.map(({ label, href, key, Icon }) => (
            <a
              key={key}
              href={href}
              className={`raajih-app-nav-item${active === key ? " is-active" : ""}`}
              aria-current={active === key ? "page" : undefined}
            >
              <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <p className="raajih-app-rail-note">Al-Raajih Institute<br />Learn with care.</p>
      </aside>

      <div className="raajih-app-content">
        <header className="raajih-app-mobile-header">
          <a href="#home" aria-label="Al-Raajih Institute home">
            <img src="/__mockup/images/al-raajih-logo.png" alt="Al-Raajih Institute" />
          </a>
          <span>Learning space</span>
        </header>
        <main>{children}</main>
      </div>

      <nav className="raajih-app-bottom-nav" aria-label="Primary navigation">
        {navigation.map(({ label, href, key, Icon }) => (
          <a
            key={key}
            href={href}
            className={`raajih-app-bottom-item${active === key ? " is-active" : ""}`}
            aria-current={active === key ? "page" : undefined}
          >
            <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
            <span>{key === "portal" ? "Portal" : label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
