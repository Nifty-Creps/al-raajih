import { createInsertSchema } from "drizzle-zod";
import { index, pgTable, serial, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { authUsersTable } from "./auth";

export const privateLessonConversationsTable = pgTable(
  "private_lesson_conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    studentReadAt: timestamp("student_read_at", { withTimezone: true }),
    teacherReadAt: timestamp("teacher_read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("private_lesson_conversations_student_teacher_unique").on(table.studentId, table.teacherId),
    index("private_lesson_conversations_teacher_updated_idx").on(table.teacherId, table.updatedAt),
  ],
);

export const privateLessonMessagesTable = pgTable(
  "private_lesson_messages",
  {
    id: serial("id").primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => privateLessonConversationsTable.id, { onDelete: "cascade" }),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("private_lesson_messages_conversation_created_idx").on(table.conversationId, table.createdAt),
  ],
);

export const insertPrivateLessonMessageSchema = createInsertSchema(privateLessonMessagesTable).omit({
  id: true,
  createdAt: true,
});

export type InsertPrivateLessonMessage = z.infer<typeof insertPrivateLessonMessageSchema>;
export type PrivateLessonMessage = typeof privateLessonMessagesTable.$inferSelect;
