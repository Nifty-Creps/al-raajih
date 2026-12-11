import { createInsertSchema } from "drizzle-zod";
import { index, integer, pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { authUsersTable } from "./auth";

export const privateLessonsTable = pgTable(
  "private_lessons",
  {
    id: serial("id").primaryKey(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    details: text("details").notNull().default(""),
    meetingUrl: text("meeting_url").notNull(),
    secondMeetingUrl: text("second_meeting_url").notNull().default(""),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    timeZone: text("time_zone").notNull(),
    durationMinutes: integer("duration_minutes").notNull().default(60),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (table) => [
    index("private_lessons_student_starts_at_idx").on(table.studentId, table.startsAt),
    index("private_lessons_teacher_starts_at_idx").on(table.teacherId, table.startsAt),
  ],
);

export const insertPrivateLessonSchema = createInsertSchema(privateLessonsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPrivateLesson = z.infer<typeof insertPrivateLessonSchema>;
export type PrivateLesson = typeof privateLessonsTable.$inferSelect;
