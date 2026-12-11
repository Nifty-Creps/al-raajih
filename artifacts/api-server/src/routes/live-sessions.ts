import { Router, type IRouter, type NextFunction, type Request, type Response } from "express";
import {
  CreateLiveSessionBody,
  CreateLiveSessionResponse,
  DeleteLiveSessionParams,
  ListTeacherLiveSessionsQueryParams,
  ListTeacherLiveSessionsResponse,
  ListUpcomingLiveSessionsQueryParams,
  ListUpcomingLiveSessionsResponse,
  UpdateLiveSessionBody,
  UpdateLiveSessionParams,
  UpdateLiveSessionResponse,
} from "@workspace/api-zod";
import type { LiveSessionInput } from "@workspace/api-zod";
import { authUsersTable, courseLiveSessionsTable, db } from "@workspace/db";
import { asc, eq } from "drizzle-orm";
import { getAuthenticatedUser } from "../lib/auth";

const router: IRouter = Router();

const sessionColumns = {
  id: courseLiveSessionsTable.id,
  courseId: courseLiveSessionsTable.courseId,
  title: courseLiveSessionsTable.title,
  details: courseLiveSessionsTable.details,
  meetingUrl: courseLiveSessionsTable.meetingUrl,
  secondMeetingUrl: courseLiveSessionsTable.secondMeetingUrl,
  startsAt: courseLiveSessionsTable.startsAt,
  timeZone: courseLiveSessionsTable.timeZone,
  durationMinutes: courseLiveSessionsTable.durationMinutes,
  accessDetails: courseLiveSessionsTable.accessDetails,
  teacherName: authUsersTable.fullName,
  createdAt: courseLiveSessionsTable.createdAt,
};

async function teacherOnly(req: Request, res: Response, next: NextFunction): Promise<void> {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in to manage course live sessions." });
    return;
  }
  if (user.role !== "teacher" && user.role !== "admin") {
    res.status(403).json({ error: "Teacher or administrator access is required to manage live sessions." });
    return;
  }
  next();
}

function parseSessionInput(body: unknown, schema: typeof CreateLiveSessionBody | typeof UpdateLiveSessionBody) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) return { error: "Check the live class details and try again." } as const;
  const input = parsed.data as LiveSessionInput;
  if (!input.title.trim()) return { error: "Enter a title for the live class." } as const;
  if (!Number.isInteger(input.durationMinutes)) return { error: "Choose a whole number of minutes for the class duration." } as const;

  try {
    const meetingUrl = new URL(input.meetingUrl);
    if (meetingUrl.protocol !== "https:") return { error: "The class link must use HTTPS." } as const;
    const host = meetingUrl.hostname.toLowerCase();
    const isGoogleMeet = host === "meet.google.com";
    const isZoom = host === "zoom.us" || host.endsWith(".zoom.us");
    if (!isGoogleMeet && !isZoom) return { error: "Use a secure Google Meet or Zoom meeting link." } as const;
    new Intl.DateTimeFormat("en", { timeZone: input.timeZone });
  } catch {
    return { error: "Enter a valid secure class link and time zone." } as const;
  }

  const second = input.secondMeetingUrl?.trim() ?? "";
  if (second) {
    try {
      const url = new URL(second);
      const host = url.hostname.toLowerCase();
      const ok = url.protocol === "https:" && (host === "meet.google.com" || host === "zoom.us" || host.endsWith(".zoom.us"));
      if (!ok) return { error: "The second link must be a secure Google Meet or Zoom link." } as const;
    } catch {
      return { error: "Enter a valid second class link, or leave it empty." } as const;
    }
  }

  return {
    data: {
      ...input,
      title: input.title.trim(),
      details: input.details?.trim() ?? "",
      meetingUrl: input.meetingUrl.trim(),
      secondMeetingUrl: second,
      accessDetails: input.accessDetails?.trim() ?? "",
    },
  } as const;
}

function parseSessionId(raw: string | string[] | undefined): number | null {
  const value = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

router.get("/live-sessions", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const params = ListUpcomingLiveSessionsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: "Choose a valid course to view live sessions." });
    return;
  }
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in to access course live sessions." });
    return;
  }

  const now = new Date();
  const rows = await db
    .select(sessionColumns)
    .from(courseLiveSessionsTable)
    .innerJoin(authUsersTable, eq(courseLiveSessionsTable.createdBy, authUsersTable.id))
    .where(eq(courseLiveSessionsTable.courseId, params.data.courseId))
    .orderBy(asc(courseLiveSessionsTable.startsAt));
  const activeAndUpcoming = rows.filter(row =>
    row.startsAt.getTime() + row.durationMinutes * 60_000 > now.getTime(),
  );
  res.json(ListUpcomingLiveSessionsResponse.parse(activeAndUpcoming));
});

router.use("/teacher/live-sessions", teacherOnly);

router.get("/teacher/live-sessions", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const params = ListTeacherLiveSessionsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: "Choose a valid course to manage live sessions." });
    return;
  }
  const rows = await db
    .select(sessionColumns)
    .from(courseLiveSessionsTable)
    .innerJoin(authUsersTable, eq(courseLiveSessionsTable.createdBy, authUsersTable.id))
    .where(eq(courseLiveSessionsTable.courseId, params.data.courseId))
    .orderBy(asc(courseLiveSessionsTable.startsAt));
  res.json(ListTeacherLiveSessionsResponse.parse(rows));
});

router.post("/teacher/live-sessions", async (req, res): Promise<void> => {
  const teacher = await getAuthenticatedUser(req);
  if (!teacher || (teacher.role !== "teacher" && teacher.role !== "admin")) {
    res.status(teacher ? 403 : 401).json({ error: "Teacher or administrator access is required." });
    return;
  }

  const parsed = parseSessionInput(req.body, CreateLiveSessionBody);
  if (!parsed.data) {
    req.log.warn({ error: parsed.error }, "Invalid live class details");
    res.status(400).json({ error: parsed.error });
    return;
  }

  const [row] = await db.insert(courseLiveSessionsTable).values({
    ...parsed.data,
    createdBy: teacher.id,
  }).returning();
  const [saved] = await db
    .select(sessionColumns)
    .from(courseLiveSessionsTable)
    .innerJoin(authUsersTable, eq(courseLiveSessionsTable.createdBy, authUsersTable.id))
    .where(eq(courseLiveSessionsTable.id, row.id))
    .limit(1);
  res.status(201).json(CreateLiveSessionResponse.parse(saved));
});

router.patch("/teacher/live-sessions/:id", async (req, res): Promise<void> => {
  const id = parseSessionId(req.params.id);
  const params = UpdateLiveSessionParams.safeParse({ id });
  if (!id || !params.success) {
    res.status(400).json({ error: "Invalid live class ID." });
    return;
  }

  const parsed = parseSessionInput(req.body, UpdateLiveSessionBody);
  if (!parsed.data) {
    req.log.warn({ error: parsed.error }, "Invalid live class update");
    res.status(400).json({ error: parsed.error });
    return;
  }

  const [updated] = await db.update(courseLiveSessionsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(courseLiveSessionsTable.id, id))
    .returning({ id: courseLiveSessionsTable.id });
  if (!updated) {
    res.status(404).json({ error: "Live class not found." });
    return;
  }

  const [row] = await db
    .select(sessionColumns)
    .from(courseLiveSessionsTable)
    .innerJoin(authUsersTable, eq(courseLiveSessionsTable.createdBy, authUsersTable.id))
    .where(eq(courseLiveSessionsTable.id, id))
    .limit(1);
  res.json(UpdateLiveSessionResponse.parse(row));
});

router.delete("/teacher/live-sessions/:id", async (req, res): Promise<void> => {
  const id = parseSessionId(req.params.id);
  const params = DeleteLiveSessionParams.safeParse({ id });
  if (!id || !params.success) {
    res.status(400).json({ error: "Invalid live class ID." });
    return;
  }
  const [deleted] = await db.delete(courseLiveSessionsTable)
    .where(eq(courseLiveSessionsTable.id, id))
    .returning({ id: courseLiveSessionsTable.id });
  if (!deleted) {
    res.status(404).json({ error: "Live class not found." });
    return;
  }
  res.status(204).end();
});

export default router;
