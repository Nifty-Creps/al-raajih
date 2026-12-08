import { createInsertSchema } from "drizzle-zod";
import { index, pgEnum, pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { authUsersTable } from "./auth";

export const communityPostKind = pgEnum("course_community_post_kind", [
  "announcement",
  "discussion",
]);

export const communityPostsTable = pgTable(
  "course_community_posts",
  {
    id: serial("id").primaryKey(),
    courseId: text("course_id").notNull().default("tuhfatul-atfaal"),
    kind: communityPostKind("kind").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("course_community_posts_created_at_idx").on(table.createdAt),
    index("course_community_posts_course_id_idx").on(table.courseId),
  ],
);

export const insertCommunityPostSchema = createInsertSchema(communityPostsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;
export type CommunityPost = typeof communityPostsTable.$inferSelect;
