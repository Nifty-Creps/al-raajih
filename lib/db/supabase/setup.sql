-- Al-Raajih database for Supabase. The API runs this automatically on first start when the
-- tables are missing (see artifacts/api-server/src/lib/setup-database.ts); it can also be run by hand
-- in the Supabase SQL editor.
-- Generated from lib/db/src/schema with drizzle-kit export; later schema changes: pnpm --filter @workspace/db run push

-- 1. Tables
CREATE TYPE "public"."auth_token_purpose" AS ENUM('verify_email', 'reset_password');
CREATE TYPE "public"."course_user_role" AS ENUM('student', 'teacher', 'admin');
CREATE TYPE "public"."course_community_post_kind" AS ENUM('announcement', 'discussion');
CREATE TYPE "public"."course_resource_kind" AS ENUM('resource', 'recording');
CREATE TABLE "course_lessons" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" text DEFAULT 'tuhfatul-atfaal' NOT NULL,
	"title" text NOT NULL,
	"unit" text NOT NULL,
	"duration" text DEFAULT '' NOT NULL,
	"url" text DEFAULT '' NOT NULL,
	"type" text DEFAULT 'video' NOT NULL,
	"content" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" text DEFAULT 'Draft' NOT NULL,
	"free_preview" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "auth_sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "auth_tokens" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"purpose" "auth_token_purpose" NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "auth_users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"full_name" text NOT NULL,
	"password_hash" text,
	"role" "course_user_role" DEFAULT 'student' NOT NULL,
	"email_verified_at" timestamp with time zone,
	"deactivated_at" timestamp with time zone,
	"course_access_configured_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "auth_users_email_unique" UNIQUE("email")
);

CREATE TABLE "teacher_invitations" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"invited_by" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "account_invitations" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"role" "course_user_role" NOT NULL,
	"course_ids" jsonb NOT NULL,
	"invited_by" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "course_community_posts" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" text DEFAULT 'tuhfatul-atfaal' NOT NULL,
	"kind" "course_community_post_kind" NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"author_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "course_community_replies" (
	"id" serial PRIMARY KEY NOT NULL,
	"post_id" integer NOT NULL,
	"body" text NOT NULL,
	"author_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "course_resources" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" text DEFAULT 'tuhfatul-atfaal' NOT NULL,
	"kind" "course_resource_kind" DEFAULT 'resource' NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"file_name" text NOT NULL,
	"content_type" text NOT NULL,
	"size" integer NOT NULL,
	"object_path" text NOT NULL,
	"uploaded_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "course_resources_object_path_unique" UNIQUE("object_path")
);

CREATE TABLE "course_enrollments" (
	"user_id" uuid NOT NULL,
	"course_id" text NOT NULL,
	"granted_by" uuid NOT NULL,
	"granted_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "course_enrollments_user_id_course_id_pk" PRIMARY KEY("user_id","course_id")
);

CREATE TABLE "course_teachers" (
	"user_id" uuid NOT NULL,
	"course_id" text NOT NULL,
	"assigned_by" uuid NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "course_teachers_user_id_course_id_pk" PRIMARY KEY("user_id","course_id")
);

CREATE TABLE "course_live_sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" text DEFAULT 'tuhfatul-atfaal' NOT NULL,
	"title" text NOT NULL,
	"details" text DEFAULT '' NOT NULL,
	"meeting_url" text NOT NULL,
	"second_meeting_url" text DEFAULT '' NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"time_zone" text NOT NULL,
	"duration_minutes" integer DEFAULT 60 NOT NULL,
	"access_details" text DEFAULT '' NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "class_conversations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" text NOT NULL,
	"student_id" uuid NOT NULL,
	"teacher_id" uuid NOT NULL,
	"student_read_at" timestamp with time zone,
	"teacher_read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "class_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"conversation_id" uuid NOT NULL,
	"sender_id" uuid NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "student_teacher_assignments" (
	"student_id" uuid NOT NULL,
	"course_id" text NOT NULL,
	"teacher_id" uuid NOT NULL,
	"assigned_by" uuid NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "student_teacher_assignments_student_id_course_id_pk" PRIMARY KEY("student_id","course_id")
);

CREATE TABLE "private_student_assignments" (
	"student_id" uuid PRIMARY KEY NOT NULL,
	"teacher_id" uuid NOT NULL,
	"assigned_by" uuid,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "private_lessons" (
	"id" serial PRIMARY KEY NOT NULL,
	"student_id" uuid NOT NULL,
	"teacher_id" uuid NOT NULL,
	"title" text NOT NULL,
	"details" text DEFAULT '' NOT NULL,
	"meeting_url" text NOT NULL,
	"second_meeting_url" text DEFAULT '' NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"time_zone" text NOT NULL,
	"duration_minutes" integer DEFAULT 60 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "private_lesson_conversations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" uuid NOT NULL,
	"teacher_id" uuid NOT NULL,
	"student_read_at" timestamp with time zone,
	"teacher_read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "private_lesson_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"conversation_id" uuid NOT NULL,
	"sender_id" uuid NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_user_id_auth_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "auth_tokens" ADD CONSTRAINT "auth_tokens_user_id_auth_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "teacher_invitations" ADD CONSTRAINT "teacher_invitations_invited_by_auth_users_id_fk" FOREIGN KEY ("invited_by") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "account_invitations" ADD CONSTRAINT "account_invitations_invited_by_auth_users_id_fk" FOREIGN KEY ("invited_by") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "course_community_posts" ADD CONSTRAINT "course_community_posts_author_id_auth_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "course_community_replies" ADD CONSTRAINT "course_community_replies_post_id_course_community_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."course_community_posts"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "course_community_replies" ADD CONSTRAINT "course_community_replies_author_id_auth_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "course_resources" ADD CONSTRAINT "course_resources_uploaded_by_auth_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "course_enrollments" ADD CONSTRAINT "course_enrollments_user_id_auth_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "course_enrollments" ADD CONSTRAINT "course_enrollments_granted_by_auth_users_id_fk" FOREIGN KEY ("granted_by") REFERENCES "public"."auth_users"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "course_teachers" ADD CONSTRAINT "course_teachers_user_id_auth_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "course_teachers" ADD CONSTRAINT "course_teachers_assigned_by_auth_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."auth_users"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "course_live_sessions" ADD CONSTRAINT "course_live_sessions_created_by_auth_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "class_conversations" ADD CONSTRAINT "class_conversations_student_id_auth_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "class_conversations" ADD CONSTRAINT "class_conversations_teacher_id_auth_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "class_messages" ADD CONSTRAINT "class_messages_conversation_id_class_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."class_conversations"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "class_messages" ADD CONSTRAINT "class_messages_sender_id_auth_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "student_teacher_assignments" ADD CONSTRAINT "student_teacher_assignments_student_id_auth_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "student_teacher_assignments" ADD CONSTRAINT "student_teacher_assignments_teacher_id_auth_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "student_teacher_assignments" ADD CONSTRAINT "student_teacher_assignments_assigned_by_auth_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."auth_users"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "private_student_assignments" ADD CONSTRAINT "private_student_assignments_student_id_auth_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "private_student_assignments" ADD CONSTRAINT "private_student_assignments_teacher_id_auth_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "private_student_assignments" ADD CONSTRAINT "private_student_assignments_assigned_by_auth_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."auth_users"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "private_lessons" ADD CONSTRAINT "private_lessons_student_id_auth_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "private_lessons" ADD CONSTRAINT "private_lessons_teacher_id_auth_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "private_lesson_conversations" ADD CONSTRAINT "private_lesson_conversations_student_id_auth_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "private_lesson_conversations" ADD CONSTRAINT "private_lesson_conversations_teacher_id_auth_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "private_lesson_messages" ADD CONSTRAINT "private_lesson_messages_conversation_id_private_lesson_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."private_lesson_conversations"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "private_lesson_messages" ADD CONSTRAINT "private_lesson_messages_sender_id_auth_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "course_lessons_course_id_idx" ON "course_lessons" USING btree ("course_id");
CREATE INDEX "auth_sessions_user_id_idx" ON "auth_sessions" USING btree ("user_id");
CREATE INDEX "auth_sessions_expires_at_idx" ON "auth_sessions" USING btree ("expires_at");
CREATE INDEX "auth_tokens_user_purpose_idx" ON "auth_tokens" USING btree ("user_id","purpose");
CREATE INDEX "auth_tokens_expires_at_idx" ON "auth_tokens" USING btree ("expires_at");
CREATE UNIQUE INDEX "teacher_invitations_email_unique" ON "teacher_invitations" USING btree ("email");
CREATE INDEX "teacher_invitations_expires_at_idx" ON "teacher_invitations" USING btree ("expires_at");
CREATE UNIQUE INDEX "account_invitations_email_unique" ON "account_invitations" USING btree ("email");
CREATE INDEX "account_invitations_expires_at_idx" ON "account_invitations" USING btree ("expires_at");
CREATE INDEX "course_community_posts_created_at_idx" ON "course_community_posts" USING btree ("created_at");
CREATE INDEX "course_community_posts_course_id_idx" ON "course_community_posts" USING btree ("course_id");
CREATE INDEX "course_community_replies_post_created_at_idx" ON "course_community_replies" USING btree ("post_id","created_at");
CREATE INDEX "course_resources_created_at_idx" ON "course_resources" USING btree ("created_at");
CREATE INDEX "course_resources_course_id_idx" ON "course_resources" USING btree ("course_id");
CREATE INDEX "course_enrollments_course_id_idx" ON "course_enrollments" USING btree ("course_id");
CREATE INDEX "course_teachers_course_id_idx" ON "course_teachers" USING btree ("course_id");
CREATE INDEX "course_live_sessions_starts_at_idx" ON "course_live_sessions" USING btree ("starts_at");
CREATE INDEX "course_live_sessions_created_at_idx" ON "course_live_sessions" USING btree ("created_at");
CREATE INDEX "course_live_sessions_course_id_idx" ON "course_live_sessions" USING btree ("course_id");
CREATE UNIQUE INDEX "class_conversations_course_student_teacher_unique" ON "class_conversations" USING btree ("course_id","student_id","teacher_id");
CREATE INDEX "class_conversations_student_course_idx" ON "class_conversations" USING btree ("student_id","course_id");
CREATE INDEX "class_conversations_teacher_course_idx" ON "class_conversations" USING btree ("teacher_id","course_id");
CREATE INDEX "class_messages_conversation_created_idx" ON "class_messages" USING btree ("conversation_id","created_at");
CREATE INDEX "student_teacher_assignments_teacher_course_idx" ON "student_teacher_assignments" USING btree ("teacher_id","course_id");
CREATE INDEX "private_student_assignments_teacher_id_idx" ON "private_student_assignments" USING btree ("teacher_id");
CREATE INDEX "private_lessons_student_starts_at_idx" ON "private_lessons" USING btree ("student_id","starts_at");
CREATE INDEX "private_lessons_teacher_starts_at_idx" ON "private_lessons" USING btree ("teacher_id","starts_at");
CREATE UNIQUE INDEX "private_lesson_conversations_student_teacher_unique" ON "private_lesson_conversations" USING btree ("student_id","teacher_id");
CREATE INDEX "private_lesson_conversations_teacher_updated_idx" ON "private_lesson_conversations" USING btree ("teacher_id","updated_at");
CREATE INDEX "private_lesson_messages_conversation_created_idx" ON "private_lesson_messages" USING btree ("conversation_id","created_at");

-- 2. Lock every table away from Supabase's public REST API. The app reaches the
--    database only through its own server (as the postgres role), so no policies are needed.
ALTER TABLE "public"."course_lessons" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."auth_sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."auth_tokens" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."auth_users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."teacher_invitations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."account_invitations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."course_community_posts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."course_community_replies" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."course_resources" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."course_enrollments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."course_teachers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."course_live_sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."class_conversations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."class_messages" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."student_teacher_assignments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."private_student_assignments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."private_lessons" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."private_lesson_conversations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."private_lesson_messages" ENABLE ROW LEVEL SECURITY;


CREATE TABLE IF NOT EXISTS "homework" (
	"id" serial PRIMARY KEY NOT NULL,
	"teacher_id" uuid NOT NULL REFERENCES "auth_users"("id") ON DELETE cascade,
	"student_id" uuid NOT NULL REFERENCES "auth_users"("id") ON DELETE cascade,
	"title" text NOT NULL,
	"details" text DEFAULT '' NOT NULL,
	"due_on" text DEFAULT '' NOT NULL,
	"done" boolean DEFAULT false NOT NULL,
	"done_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "homework_student_idx" ON "homework" USING btree ("student_id");
CREATE INDEX IF NOT EXISTS "homework_teacher_idx" ON "homework" USING btree ("teacher_id");
ALTER TABLE "public"."homework" ENABLE ROW LEVEL SECURITY;
