import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import Current from "./Current";
import "./StudentInspired.css";

/**
 * A visual-only redesign of the extracted Current admin screen.
 * Current supplies the real layout, fictional fixture records, and local demo
 * interactions; this wrapper intentionally adds no API or auth behavior.
 */
export default function StudentInspired() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<"accounts" | "teaching">(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("page") === "teaching"
      ? "teaching"
      : "accounts",
  );
  const [appBarTarget, setAppBarTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const target = rootRef.current?.querySelector(".admin-topbar-right");
    if (target instanceof HTMLElement) setAppBarTarget(target);
  }, []);

  function handleExistingNavigation(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('[data-testid="nav-accounts"]')) {
      setPage("accounts");
    } else if (event.target.closest('[data-testid="nav-teacher-studio"]')) {
      event.preventDefault();
      setPage("teaching");
    }
  }

  return (
    <div
      ref={rootRef}
      className="student-inspired-preview"
      data-admin-page={page}
      data-testid="student-inspired-preview"
      onClick={handleExistingNavigation}
    >
      {appBarTarget && createPortal(
        <nav className="admin-page-switcher" aria-label="Admin pages">
          <button
            type="button"
            aria-pressed={page === "accounts"}
            className={page === "accounts" ? "is-current" : ""}
            onClick={() => setPage("accounts")}
          >
            Accounts
          </button>
          <button
            type="button"
            aria-pressed={page === "teaching"}
            className={page === "teaching" ? "is-current" : ""}
            onClick={() => setPage("teaching")}
          >
            Teaching
          </button>
        </nav>,
        appBarTarget,
      )}
      <Current />
    </div>
  );
}
