import { boolean, index, pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { authUsersTable } from "./auth";

/** Homework a teacher sets for one of their learners (course or 1-to-1). The learner ticks it off. */
export const homeworkTable = pgTable(
  "homework",
  {
    id: serial("id").primaryKey(),
    teacherId: uuid("teacher_id").notNull().references(() => authUsersTable.id, { onDelete: "cascade" }),
    studentId: uuid("student_id").notNull().references(() => authUsersTable.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    details: text("details").notNull().default(""),
    /** yyyy-mm-dd, or "" for no due date. */
    dueOn: text("due_on").notNull().default(""),
    done: boolean("done").notNull().default(false),
    doneAt: timestamp("done_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("homework_student_idx").on(table.studentId),
    index("homework_teacher_idx").on(table.teacherId),
  ],
);
