import { Router, type IRouter, type Request, type Response } from "express";
import { and, asc, eq, gte, isNull, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import {
  CreateTeacherPrivateLessonBody,
  CreateTeacherPrivateLessonResponse,
  DeleteTeacherPrivateLessonParams,
  GetPrivateLessonHomeResponse,
  ListTeacherPrivateLessonsResponse,
  ListTeacherPrivateStudentsResponse,
  type PrivateLessonInput,
  UpdateTeacherPrivateLessonBody,
  UpdateTeacherPrivateLessonParams,
  UpdateTeacherPrivateLessonResponse,
} from "@workspace/api-zod";
import {
  authUsersTable,
  db,
  privateLessonsTable,
  privateStudentAssignmentsTable,
} from "@workspace/db";
import { getAuthenticatedUser } from "../lib/auth";
import { getAssignedCourseIds } from "../lib/course-access";

const router: IRouter = Router();

router.use((_request, response, next): void => {
  response.setHeader("Cache-Control", "no-store");
  next();
});

type AuthenticatedUser = NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>>;

function teacherAllowed(user: AuthenticatedUser): boolean {
  return user.role === "teacher" || user.role === "admin";
}

async function requireTeacher(request: Request, response: Response) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access private lessons." });
    return null;
  }
  if (!teacherAllowed(user)) {
    response.status(403).json({ error: "Teacher access is required." });
    return null;
  }
  return user;
}

const privateLessonRowColumns = () => {
  const student = alias(authUsersTable, "private_lesson_student");
  const teacher = alias(authUsersTable, "private_lesson_teacher");
  return { student, teacher };
};

async function listPrivateLessonRows(where: SQL) {
  const { student, teacher } = privateLessonRowColumns();
  const rows = await db
    .select({
      id: privateLessonsTable.id,
      studentId: privateLessonsTable.studentId,
      studentName: student.fullName,
      teacherId: privateLessonsTable.teacherId,
      teacherName: teacher.fullName,
      title: privateLessonsTable.title,
      details: privateLessonsTable.details,
      meetingUrl: privateLessonsTable.meetingUrl,
      secondMeetingUrl: privateLessonsTable.secondMeetingUrl,
      startsAt: privateLessonsTable.startsAt,
      timeZone: privateLessonsTable.timeZone,
      durationMinutes: privateLessonsTable.durationMinutes,
      createdAt: privateLessonsTable.createdAt,
      updatedAt: privateLessonsTable.updatedAt,
    })
    .from(privateLessonsTable)
    .innerJoin(student, eq(student.id, privateLessonsTable.studentId))
    .innerJoin(teacher, eq(teacher.id, privateLessonsTable.teacherId))
    .where(where)
    .orderBy(asc(privateLessonsTable.startsAt));
  return rows.map((row) => ({
    ...row,
    startsAt: row.startsAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

async function parsePrivateLessonInput(body: unknown, schema: typeof CreateTeacherPrivateLessonBody | typeof UpdateTeacherPrivateLessonBody) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) return { error: "Check the private lesson details and try again." } as const;
  const input = parsed.data as PrivateLessonInput;
  if (!input.title.trim()) return { error: "Enter a title for the private lesson." } as const;
  if (!Number.isInteger(input.durationMinutes)) return { error: "Choose a whole number of minutes for the lesson." } as const;

  let startsAt: Date;
  try {
    const meetingUrl = new URL(input.meetingUrl);
    const host = meetingUrl.hostname.toLowerCase();
    const isGoogleMeet = host === "meet.google.com";
    const isZoom = host === "zoom.us" || host.endsWith(".zoom.us");
    startsAt = new Date(input.startsAt);
    new Intl.DateTimeFormat("en", { timeZone: input.timeZone });
    if (meetingUrl.protocol !== "https:" || (!isGoogleMeet && !isZoom) || !Number.isFinite(startsAt.getTime())) {
      return { error: "Use a valid date and a secure Google Meet or Zoom link." } as const;
    }
  } catch {
    return { error: "Enter a valid date, time zone, and secure class link." } as const;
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
      studentId: input.studentId,
      title: input.title.trim(),
      details: input.details.trim(),
      meetingUrl: input.meetingUrl.trim(),
      secondMeetingUrl: second,
      startsAt,
      timeZone: input.timeZone,
      durationMinutes: input.durationMinutes,
    },
  } as const;
}

function parseLessonId(raw: string | string[] | undefined): number | null {
  const value = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

async function studentIsAssignedToTeacher(studentId: string, teacherId: string): Promise<boolean> {
  const [assignment] = await db
    .select({ studentId: privateStudentAssignmentsTable.studentId })
    .from(privateStudentAssignmentsTable)
    .innerJoin(authUsersTable, eq(authUsersTable.id, privateStudentAssignmentsTable.studentId))
    .where(and(
      eq(privateStudentAssignmentsTable.studentId, studentId),
      eq(privateStudentAssignmentsTable.teacherId, teacherId),
      eq(authUsersTable.role, "student"),
      isNull(authUsersTable.deactivatedAt),
    ))
    .limit(1);
  return Boolean(assignment);
}

router.get("/private-lessons/home", async (request, response): Promise<void> => {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access private lessons." });
    return;
  }
  if (user.role !== "student") {
    response.status(403).json({ error: "Student access is required." });
    return;
  }

  const isPrivateOnly = (await getAssignedCourseIds(user, "student")).length === 0;
  const [assignment] = await db
    .select({
      id: authUsersTable.id,
      fullName: authUsersTable.fullName,
      role: authUsersTable.role,
    })
    .from(privateStudentAssignmentsTable)
    .innerJoin(authUsersTable, eq(authUsersTable.id, privateStudentAssignmentsTable.teacherId))
    .where(and(
      eq(privateStudentAssignmentsTable.studentId, user.id),
      eq(authUsersTable.role, "teacher"),
      isNull(authUsersTable.deactivatedAt),
    ))
    .limit(1);

  const sessions = assignment
    ? await listPrivateLessonRows(and(
      eq(privateLessonsTable.studentId, user.id),
      eq(privateLessonsTable.teacherId, assignment.id),
      gte(privateLessonsTable.startsAt, new Date()),
    )!)
    : [];
  response.json(GetPrivateLessonHomeResponse.parse({
    isPrivateOnly,
    teacher: assignment ? { id: assignment.id, fullName: assignment.fullName, role: assignment.role } : null,
    sessions,
  }));
});

router.get("/teacher/private-students", async (request, response): Promise<void> => {
  const teacher = await requireTeacher(request, response);
  if (!teacher) return;
  const rows = await db
    .select({
      id: authUsersTable.id,
      fullName: authUsersTable.fullName,
    })
    .from(privateStudentAssignmentsTable)
    .innerJoin(authUsersTable, eq(authUsersTable.id, privateStudentAssignmentsTable.studentId))
    .where(and(
      eq(privateStudentAssignmentsTable.teacherId, teacher.id),
      eq(authUsersTable.role, "student"),
      isNull(authUsersTable.deactivatedAt),
    ))
    .orderBy(asc(authUsersTable.fullName));
  response.json(ListTeacherPrivateStudentsResponse.parse(rows));
});

router.get("/teacher/private-lessons", async (request, response): Promise<void> => {
  const teacher = await requireTeacher(request, response);
  if (!teacher) return;
  const rows = await listPrivateLessonRows(eq(privateLessonsTable.teacherId, teacher.id));
  response.json(ListTeacherPrivateLessonsResponse.parse(rows));
});

router.post("/teacher/private-lessons", async (request, response): Promise<void> => {
  const teacher = await requireTeacher(request, response);
  if (!teacher) return;
  const parsed = await parsePrivateLessonInput(request.body, CreateTeacherPrivateLessonBody);
  if (!parsed.data) {
    request.log.warn({ error: parsed.error }, "Invalid private lesson details");
    response.status(400).json({ error: parsed.error });
    return;
  }
  if (!(await studentIsAssignedToTeacher(parsed.data.studentId, teacher.id))) {
    response.status(403).json({ error: "The student is not assigned to this teacher." });
    return;
  }

  const [saved] = await db.insert(privateLessonsTable).values({
    ...parsed.data,
    teacherId: teacher.id,
  }).returning({ id: privateLessonsTable.id });
  const [row] = await listPrivateLessonRows(eq(privateLessonsTable.id, saved.id));
  response.status(201).json(CreateTeacherPrivateLessonResponse.parse(row));
});

router.patch("/teacher/private-lessons/:id", async (request, response): Promise<void> => {
  const teacher = await requireTeacher(request, response);
  if (!teacher) return;
  const id = parseLessonId(request.params.id);
  if (!id || !UpdateTeacherPrivateLessonParams.safeParse({ id }).success) {
    response.status(400).json({ error: "Invalid private lesson ID." });
    return;
  }
  const parsed = await parsePrivateLessonInput(request.body, UpdateTeacherPrivateLessonBody);
  if (!parsed.data) {
    request.log.warn({ error: parsed.error }, "Invalid private lesson update");
    response.status(400).json({ error: parsed.error });
    return;
  }
  if (!(await studentIsAssignedToTeacher(parsed.data.studentId, teacher.id))) {
    response.status(403).json({ error: "The student is not assigned to this teacher." });
    return;
  }

  const [updated] = await db.update(privateLessonsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(and(eq(privateLessonsTable.id, id), eq(privateLessonsTable.teacherId, teacher.id)))
    .returning({ id: privateLessonsTable.id });
  if (!updated) {
    response.status(404).json({ error: "Private lesson not found." });
    return;
  }
  const [row] = await listPrivateLessonRows(eq(privateLessonsTable.id, id));
  response.json(UpdateTeacherPrivateLessonResponse.parse(row));
});

router.delete("/teacher/private-lessons/:id", async (request, response): Promise<void> => {
  const teacher = await requireTeacher(request, response);
  if (!teacher) return;
  const id = parseLessonId(request.params.id);
  if (!id || !DeleteTeacherPrivateLessonParams.safeParse({ id }).success) {
    response.status(400).json({ error: "Invalid private lesson ID." });
    return;
  }
  const [deleted] = await db.delete(privateLessonsTable)
    .where(and(eq(privateLessonsTable.id, id), eq(privateLessonsTable.teacherId, teacher.id)))
    .returning({ id: privateLessonsTable.id });
  if (!deleted) {
    response.status(404).json({ error: "Private lesson not found." });
    return;
  }
  response.status(204).end();
});

export default router;
