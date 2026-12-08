import { createInsertSchema } from "drizzle-zod";
import { index, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { authUsersTable } from "./auth";

export const courseEnrollmentsTable = pgTable(
  "course_enrollments",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    courseId: text("course_id").notNull(),
    grantedBy: uuid("granted_by")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "restrict" }),
    grantedAt: timestamp("granted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.courseId] }),
    index("course_enrollments_course_id_idx").on(table.courseId),
  ],
);

export const courseTeachersTable = pgTable(
  "course_teachers",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    courseId: text("course_id").notNull(),
    assignedBy: uuid("assigned_by")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "restrict" }),
    assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.courseId] }),
    index("course_teachers_course_id_idx").on(table.courseId),
  ],
);

export const insertCourseEnrollmentSchema = createInsertSchema(courseEnrollmentsTable);
export const insertCourseTeacherSchema = createInsertSchema(courseTeachersTable);
export type InsertCourseEnrollment = z.infer<typeof insertCourseEnrollmentSchema>;
export type InsertCourseTeacher = z.infer<typeof insertCourseTeacherSchema>;
export type CourseEnrollment = typeof courseEnrollmentsTable.$inferSelect;
export type CourseTeacher = typeof courseTeachersTable.$inferSelect;
