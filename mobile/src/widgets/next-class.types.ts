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
  /** "19:15" */
  endTime: string;
  /** The course's colour (or the private-lesson colour) for the small bar beside the class. */
  color: string;
  /** Deep link that opens the class's meeting through the app: alraajih://join?class=<key> */
  joinLink: string;
};

/** One day of the rolling week strip. */
export type WidgetDay = {
  /** Local midnight, in milliseconds. */
  start: number;
  /** "T" */
  letter: string;
  /** "TUE" */
  weekday: string;
  /** "16" */
  day: string;
  /** "December" */
  month: string;
  /** Whether a class is on that day. */
  has: boolean;
};

export type NextClassProps = {
  /** "signedOut" before sign-in, "staff" for admins (no timetable), otherwise the learner's or teacher's view. */
  state: "signedOut" | "staff" | "ready";
  role: "student" | "teacher" | "";
  /** The next few classes, soonest first. The widget skips any that have already ended. */
  items: WidgetClass[];
  /** Today and the next 13 days, so the week strip stays right after midnight without the app. */
  days: WidgetDay[];
};

export const EMPTY_NEXT_CLASS: NextClassProps = { state: "signedOut", role: "", items: [], days: [] };
