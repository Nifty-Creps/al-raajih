import { createInsertSchema } from "drizzle-zod";
import { index, integer, pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { authUsersTable } from "./auth";
import { communityPostsTable } from "./community-posts";

export const communityRepliesTable = pgTable(
  "course_community_replies",
  {
    id: serial("id").primaryKey(),
    postId: integer("post_id")
      .notNull()
      .references(() => communityPostsTable.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("course_community_replies_post_created_at_idx").on(table.postId, table.createdAt),
  ],
);

export const insertCommunityReplySchema = createInsertSchema(communityRepliesTable).omit({
  id: true,
  createdAt: true,
});

export type InsertCommunityReply = z.infer<typeof insertCommunityReplySchema>;
export type CommunityReply = typeof communityRepliesTable.$inferSelect;
