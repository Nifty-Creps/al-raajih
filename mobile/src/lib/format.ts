import { locale, t } from "./i18n";
export function youtubeId(url: string | undefined | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = parsed.pathname.slice(1);
    else if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      id = parsed.searchParams.get("v") ?? parsed.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? null;
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function meetingProviderName(url: string): string {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host === "meet.google.com") return "Google Meet";
    if (host === "zoom.us" || host.endsWith(".zoom.us")) return "Zoom";
  } catch {
    /* fall through */
  }
  return t("the meeting");
}

export function formatSessionTime(iso: string, timeZone?: string) {
  const date = new Date(iso);
  const opts = (o: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat(locale(), { ...o, timeZone }).format(date);
    } catch {
      return new Intl.DateTimeFormat(locale(), o).format(date);
    }
  };
  return {
    weekday: opts({ weekday: "short" }).toUpperCase(),
    day: opts({ day: "numeric" }),
    month: opts({ month: "short" }).toUpperCase(),
    time: opts({ hour: "numeric", minute: "2-digit" }),
    full: opts({ dateStyle: "full", timeStyle: "short" }),
  };
}

export function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return t("just now");
  if (minutes < 60) return t("{n}m ago", { n: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t("{n}h ago", { n: hours });
  const days = Math.round(hours / 24);
  if (days < 7) return t("{n}d ago", { n: days });
  return new Intl.DateTimeFormat(locale(), { day: "numeric", month: "short" }).format(new Date(iso));
}

export function formatBytes(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(0)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export const pad2 = (n: number) => String(n).padStart(2, "0");

export const deviceTimeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London";
  } catch {
    return "Europe/London";
  }
};

/** Accepts either the raw token or the full link from an account email. */
export function extractToken(input: string) {
  const trimmed = input.trim();
  const match = trimmed.match(/[?&]token=([^&#\s]+)/);
  return match ? decodeURIComponent(match[1]) : trimmed;
}

/** "Starts in 3h", "Tomorrow, 7:00 PM", "Live now". */
export function countdown(iso: string, durationMinutes = 60) {
  const start = new Date(iso).getTime();
  const now = Date.now();
  // Plain English keys ("Live now", "Ended") are compared elsewhere, so they are translated where shown.
  if (now >= start - 10 * 60_000 && now <= start + durationMinutes * 60_000) return "Live now";
  const minutes = Math.round((start - now) / 60_000);
  if (minutes < 0) return "Ended";
  if (minutes < 60) return t("Starts in {n} min", { n: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t("Starts in {n}h", { n: hours });
  const days = Math.round(hours / 24);
  return days === 1 ? "Tomorrow" : t("In {n} days", { n: days });
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** Today's Hijri date (Umm al-Qura), e.g. "18 Jumada II 1448 AH". Empty when the runtime lacks the calendar. */
export function hijriToday(date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat(`${locale()}-u-ca-islamic-umalqura`.replace("-u-nu-latn-u-", "-u-nu-latn-"), { day: "numeric", month: "long", year: "numeric" }).formatToParts(date);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
    const year = get("year").replace(/\D/g, "");
    if (!year || Number(year) > 1700) return "";
    return `${get("day")} ${get("month")} ${year} AH`;
  } catch {
    return "";
  }
}
