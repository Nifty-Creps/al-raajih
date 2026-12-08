import { createInsertSchema } from "drizzle-zod";
import { index, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { authUsersTable } from "./auth";

export const studentTeacherAssignmentsTable = pgTable(
  "student_teacher_assignments",
  {
    studentId: uuid("student_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    courseId: text("course_id").notNull(),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    assignedBy: uuid("assigned_by")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "restrict" }),
    assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.studentId, table.courseId] }),
    index("student_teacher_assignments_teacher_course_idx").on(table.teacherId, table.courseId),
  ],
);

export const insertStudentTeacherAssignmentSchema = createInsertSchema(studentTeacherAssignmentsTable);
export type InsertStudentTeacherAssignment = z.infer<typeof insertStudentTeacherAssignmentSchema>;
export type StudentTeacherAssignment = typeof studentTeacherAssignmentsTable.$inferSelect;
