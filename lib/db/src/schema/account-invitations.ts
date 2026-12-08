import { createInsertSchema } from "drizzle-zod";
import { index, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { authUsersTable, courseUserRole } from "./auth";

export const accountInvitationsTable = pgTable(
  "account_invitations",
  {
    tokenHash: text("token_hash").primaryKey(),
    email: text("email").notNull(),
    role: courseUserRole("role").notNull(),
    courseIds: jsonb("course_ids").$type<string[]>().notNull(),
    invitedBy: uuid("invited_by")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("account_invitations_email_unique").on(table.email),
    index("account_invitations_expires_at_idx").on(table.expiresAt),
  ],
);

export const insertAccountInvitationSchema = createInsertSchema(accountInvitationsTable);
export type InsertAccountInvitation = z.infer<typeof insertAccountInvitationSchema>;
export type AccountInvitation = typeof accountInvitationsTable.$inferSelect;
