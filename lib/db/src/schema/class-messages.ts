import { createInsertSchema } from "drizzle-zod";
import {
  index,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { authUsersTable } from "./auth";

export const classConversationsTable = pgTable(
  "class_conversations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: text("course_id").notNull(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    studentReadAt: timestamp("student_read_at", { withTimezone: true }),
    teacherReadAt: timestamp("teacher_read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("class_conversations_course_student_teacher_unique").on(
      table.courseId,
      table.studentId,
      table.teacherId,
    ),
    index("class_conversations_student_course_idx").on(table.studentId, table.courseId),
    index("class_conversations_teacher_course_idx").on(table.teacherId, table.courseId),
  ],
);

export const classMessagesTable = pgTable(
  "class_messages",
  {
    id: serial("id").primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => classConversationsTable.id, { onDelete: "cascade" }),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("class_messages_conversation_created_idx").on(table.conversationId, table.createdAt),
  ],
);

export const insertClassConversationSchema = createInsertSchema(classConversationsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertClassMessageSchema = createInsertSchema(classMessagesTable).omit({
  id: true,
  createdAt: true,
});

export type InsertClassConversation = z.infer<typeof insertClassConversationSchema>;
export type InsertClassMessage = z.infer<typeof insertClassMessageSchema>;
export type ClassConversation = typeof classConversationsTable.$inferSelect;
export type ClassMessage = typeof classMessagesTable.$inferSelect;
