import { pgTable, timestamp, uuid, index } from "drizzle-orm/pg-core";
import { authUsersTable } from "./auth";

export const privateStudentAssignmentsTable = pgTable(
  "private_student_assignments",
  {
    studentId: uuid("student_id")
      .primaryKey()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    assignedBy: uuid("assigned_by")
      .references(() => authUsersTable.id, { onDelete: "set null" }),
    assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("private_student_assignments_teacher_id_idx").on(table.teacherId),
  ],
);

export type PrivateStudentAssignment = typeof privateStudentAssignmentsTable.$inferSelect;
