declare module "@/lib/meeting-provider" {
  export const getMeetingProvider: (...args: unknown[]) => string | null;
  export const meetingProviderDomain: (...args: unknown[]) => string;
  export const meetingProviderName: (...args: unknown[]) => string;
}
