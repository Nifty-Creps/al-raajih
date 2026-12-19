import { index, jsonb, pgTable, serial, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const lessonsTable = pgTable(
  "course_lessons",
  {
    id: serial("id").primaryKey(),
    courseId: text("course_id").notNull().default("tuhfatul-atfaal"),
    title: text("title").notNull(),
    unit: text("unit").notNull(),
    duration: text("duration").notNull().default(""),
    url: text("url").notNull().default(""),
    type: text("type").notNull().default("video"),
    content: jsonb("content").$type<object>().notNull().default({}),
    status: text("status").notNull().default("Draft"),
    /** Free for everyone (visitors included): the course's opening lessons. */
    freePreview: boolean("free_preview").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("course_lessons_course_id_idx").on(table.courseId)],
);