import { createInsertSchema } from "drizzle-zod";
import { index, integer, pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { authUsersTable } from "./auth";

export const courseLiveSessionsTable = pgTable(
  "course_live_sessions",
  {
    id: serial("id").primaryKey(),
    courseId: text("course_id").notNull().default("tuhfatul-atfaal"),
    title: text("title").notNull(),
    details: text("details").notNull().default(""),
    meetingUrl: text("meeting_url").notNull(),
    secondMeetingUrl: text("second_meeting_url").notNull().default(""),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    timeZone: text("time_zone").notNull(),
    durationMinutes: integer("duration_minutes").notNull().default(60),
    accessDetails: text("access_details").notNull().default(""),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (table) => [
    index("course_live_sessions_starts_at_idx").on(table.startsAt),
    index("course_live_sessions_created_at_idx").on(table.createdAt),
    index("course_live_sessions_course_id_idx").on(table.courseId),
  ],
);

export const insertCourseLiveSessionSchema = createInsertSchema(courseLiveSessionsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertCourseLiveSession = z.infer<typeof insertCourseLiveSessionSchema>;
export type CourseLiveSession = typeof courseLiveSessionsTable.$inferSelect;
