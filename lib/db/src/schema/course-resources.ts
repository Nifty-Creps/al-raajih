import { createInsertSchema } from "drizzle-zod";
import { index, integer, pgEnum, pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { authUsersTable } from "./auth";

export const courseResourceKind = pgEnum("course_resource_kind", ["resource", "recording"]);

export const courseResourcesTable = pgTable(
  "course_resources",
  {
    id: serial("id").primaryKey(),
    courseId: text("course_id").notNull().default("tuhfatul-atfaal"),
    kind: courseResourceKind("kind").notNull().default("resource"),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    fileName: text("file_name").notNull(),
    contentType: text("content_type").notNull(),
    size: integer("size").notNull(),
    objectPath: text("object_path").notNull().unique(),
    uploadedBy: uuid("uploaded_by")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("course_resources_created_at_idx").on(table.createdAt),
    index("course_resources_course_id_idx").on(table.courseId),
  ],
);

export const insertCourseResourceSchema = createInsertSchema(courseResourcesTable).omit({
  id: true,
  createdAt: true,
});

export type InsertCourseResource = z.infer<typeof insertCourseResourceSchema>;
export type CourseResource = typeof courseResourcesTable.$inferSelect;
