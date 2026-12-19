import type { RequestHandler } from "express";
import { pool } from "@workspace/db";
import setupSql from "../../../../lib/db/supabase/setup.sql";
import { logger } from "./logger";
import { storageBucket, supabaseAdmin } from "./supabase";

/**
 * On a fresh Supabase project the API creates its own tables (lib/db/supabase/setup.sql)
 * and the private storage bucket the first time it runs, so nobody has to paste SQL.
 * Set AUTO_SETUP_DATABASE=false to turn this off.
 */
let ready: Promise<void> | null = null;

/** Small, idempotent column additions for databases created before a feature existed. */
const UPGRADES = [
  `alter table public.course_live_sessions add column if not exists second_meeting_url text not null default ''`,
  `alter table public.private_lessons add column if not exists second_meeting_url text not null default ''`,
  `alter table public.course_lessons add column if not exists free_preview boolean not null default false`,
  `create table if not exists public.homework (
    id serial primary key not null,
    teacher_id uuid not null references public.auth_users(id) on delete cascade,
    student_id uuid not null references public.auth_users(id) on delete cascade,
    title text not null,
    details text default '' not null,
    due_on text default '' not null,
    done boolean default false not null,
    done_at timestamp with time zone,
    created_at timestamp with time zone default now() not null
  )`,
  `create index if not exists homework_student_idx on public.homework using btree (student_id)`,
  `create index if not exists homework_teacher_idx on public.homework using btree (teacher_id)`,
  `alter table public.homework enable row level security`,
];

async function createTablesIfMissing(): Promise<void> {
  const client = await pool.connect();
  try {
    const { rows } = await client.query<{ t: string | null }>("select to_regclass('public.auth_users')::text as t");
    if (rows[0]?.t) {
      for (const statement of UPGRADES) await client.query(statement);
      return;
    }
    await client.query("BEGIN");
    try {
      await client.query("select pg_advisory_xact_lock(727001)");
      const again = await client.query<{ t: string | null }>("select to_regclass('public.auth_users')::text as t");
      if (!again.rows[0]?.t) {
        await client.query(setupSql);
        logger.info("Created the database tables");
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  } finally {
    client.release();
  }
}

async function createBucketIfMissing(): Promise<void> {
  if (!process.env.SUPABASE_URL) return;
  const storage = supabaseAdmin().storage;
  const { data } = await storage.getBucket(storageBucket());
  if (data) return;
  const { error } = await storage.createBucket(storageBucket(), { public: false });
  if (error && !/already exists/i.test(error.message)) throw error;
  if (!error) logger.info("Created the course files bucket");
}

export function setupDatabase(): Promise<void> {
  if (process.env.AUTO_SETUP_DATABASE === "false") return Promise.resolve();
  ready ??= Promise.all([createTablesIfMissing(), createBucketIfMissing()])
    .then(() => undefined)
    .catch((error) => {
      ready = null;
      throw error;
    });
  return ready;
}

export const ensureDatabase: RequestHandler = (request, _response, next) => {
  setupDatabase().then(() => next(), (error) => {
    request.log.error({ err: error }, "Database setup failed");
    next(error);
  });
};
