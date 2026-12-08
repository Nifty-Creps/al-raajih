export type MeetingProvider = "google-meet" | "zoom";

export function getMeetingProvider(url: string): MeetingProvider | null {
  try {
    const meetingUrl = new URL(url);
    if (meetingUrl.protocol !== "https:") return null;
    const host = meetingUrl.hostname.toLowerCase();
    if (host === "meet.google.com") return "google-meet";
    if (host === "zoom.us" || host.endsWith(".zoom.us")) return "zoom";
  } catch {
    return null;
  }
  return null;
}

export function meetingProviderName(provider: MeetingProvider): string {
  return provider === "google-meet" ? "Google Meet" : "Zoom";
}

export function meetingProviderDomain(provider: MeetingProvider): string {
  return provider === "google-meet" ? "meet.google.com" : "zoom.us";
}
