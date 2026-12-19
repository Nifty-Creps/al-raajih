// Export your models here. Add one export per file
// export * from "./posts";
//
// Each model/table should ideally be split into different files.
// Each model/table should define a Drizzle table, insert schema, and types:
//
//   import { pgTable, text, serial } from "drizzle-orm/pg-core";
//   import { createInsertSchema } from "drizzle-zod";
//   import { z } from "zod/v4";
//
//   export const postsTable = pgTable("posts", {
//     id: serial("id").primaryKey(),
//     title: text("title").notNull(),
//   });
//
//   export const insertPostSchema = createInsertSchema(postsTable).omit({ id: true });
//   export type InsertPost = z.infer<typeof insertPostSchema>;
//   export type Post = typeof postsTable.$inferSelect;

export * from "./lessons";
export * from "./auth";
export * from "./account-invitations";
export * from "./community-posts";
export * from "./community-replies";
export * from "./course-resources";
export * from "./course-access";
export * from "./live-sessions";
export * from "./class-messages";
export * from "./student-teacher-assignments";
export * from "./private-student-assignments";
export * from "./private-lessons";
export * from "./private-messages";export * from "./homework";
