/** One class or private lesson, already formatted in the device's own time zone for the widget. */
export type WidgetClass = {
  key: string;
  title: string;
  /** "With Ustadh Ahmed", "With Aisha", or the course name. */
  who: string;
  /** Start and end, in milliseconds since 1970. */
  start: number;
  end: number;
  /** "TUE" */
  weekday: string;
  /** "16" */
  day: string;
  /** "Tue 16 Dec" */
  dayLabel: string;
  /** "18:30" */
  time: string;
  /** Deep link that opens the class's meeting through the app: alraajih://join?class=<key> */
  joinLink: string;
};

export type NextClassProps = {
  /** "signedOut" before sign-in, "staff" for admins (no timetable), otherwise the learner's or teacher's view. */
  state: "signedOut" | "staff" | "ready";
  role: "student" | "teacher" | "";
  /** The next few classes, soonest first. The widget skips any that have already ended. */
  items: WidgetClass[];
};

export const EMPTY_NEXT_CLASS: NextClassProps = { state: "signedOut", role: "", items: [] };
