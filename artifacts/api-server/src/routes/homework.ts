import { Router, type IRouter, type Request, type Response } from "express";
import { and, asc, desc, eq, isNull, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import {
  CreateTeacherHomeworkBody,
  CreateTeacherHomeworkResponse,
  DeleteTeacherHomeworkParams,
  ListHomeworkResponse,
  ListTeacherHomeworkStudentsResponse,
  UpdateHomeworkStatusBody,
  UpdateHomeworkStatusParams,
  UpdateHomeworkStatusResponse,
} from "@workspace/api-zod";
import {
  authUsersTable,
  db,
  homeworkTable,
  privateStudentAssignmentsTable,
  studentTeacherAssignmentsTable,
} from "@workspace/db";
import { getAuthenticatedUser } from "../lib/auth";

const router: IRouter = Router();

router.use(["/homework", "/teacher/homework", "/teacher/homework-students"], (_request, response, next): void => {
  response.setHeader("Cache-Control", "no-store");
  next();
});

async function requireUser(request: Request, response: Response) {
  const user = await getAuthenticatedUser(request);
  if (!user) response.status(401).json({ error: "Sign in to see homework." });
  return user;
}

async function requireTeacher(request: Request, response: Response) {
  const user = await requireUser(request, response);
  if (!user) return null;
  if (user.role !== "teacher" && user.role !== "admin") {
    response.status(403).json({ error: "Teacher access is required." });
    return null;
  }
  return user;
}

async function listRows(where: SQL) {
  const student = alias(authUsersTable, "homework_student");
  const teacher = alias(authUsersTable, "homework_teacher");
  return db
    .select({
      id: homeworkTable.id,
      teacherId: homeworkTable.teacherId,
      teacherName: teacher.fullName,
      studentId: homeworkTable.studentId,
      studentName: student.fullName,
      title: homeworkTable.title,
      details: homeworkTable.details,
      dueOn: homeworkTable.dueOn,
      done: homeworkTable.done,
      doneAt: homeworkTable.doneAt,
      createdAt: homeworkTable.createdAt,
    })
    .from(homeworkTable)
    .innerJoin(student, eq(student.id, homeworkTable.studentId))
    .innerJoin(teacher, eq(teacher.id, homeworkTable.teacherId))
    .where(where)
    .orderBy(asc(homeworkTable.done), desc(homeworkTable.createdAt))
    .limit(200);
}

/** Learners a teacher teaches: 1-to-1 students plus students assigned to them on a course. */
async function teacherLearners(teacherId: string) {
  const active = and(eq(authUsersTable.role, "student"), isNull(authUsersTable.deactivatedAt));
  const [privateRows, courseRows] = await Promise.all([
    db
      .select({ id: authUsersTable.id, fullName: authUsersTable.fullName })
      .from(privateStudentAssignmentsTable)
      .innerJoin(authUsersTable, eq(authUsersTable.id, privateStudentAssignmentsTable.studentId))
      .where(and(eq(privateStudentAssignmentsTable.teacherId, teacherId), active)),
    db
      .select({ id: authUsersTable.id, fullName: authUsersTable.fullName })
      .from(studentTeacherAssignmentsTable)
      .innerJoin(authUsersTable, eq(authUsersTable.id, studentTeacherAssignmentsTable.studentId))
      .where(and(eq(studentTeacherAssignmentsTable.teacherId, teacherId), active)),
  ]);
  const byId = new Map<string, { id: string; fullName: string }>();
  for (const row of [...privateRows, ...courseRows]) byId.set(row.id, row);
  return [...byId.values()].sort((a, b) => a.fullName.localeCompare(b.fullName));
}

router.get("/homework", async (request, response): Promise<void> => {
  const user = await requireUser(request, response);
  if (!user) return;
  const where = user.role === "student" ? eq(homeworkTable.studentId, user.id) : eq(homeworkTable.teacherId, user.id);
  response.json(ListHomeworkResponse.parse(await listRows(where)));
});

router.patch("/homework/:id", async (request, response): Promise<void> => {
  const user = await requireUser(request, response);
  if (!user) return;
  const params = UpdateHomeworkStatusParams.safeParse(request.params);
  const body = UpdateHomeworkStatusBody.safeParse(request.body);
  if (!params.success || !body.success) {
    response.status(400).json({ error: "Choose valid homework." });
    return;
  }
  const [updated] = await db
    .update(homeworkTable)
    .set({ done: body.data.done, doneAt: body.data.done ? new Date() : null })
    .where(and(eq(homeworkTable.id, params.data.id), eq(homeworkTable.studentId, user.id)))
    .returning({ id: homeworkTable.id });
  if (!updated) {
    response.status(404).json({ error: "Homework not found." });
    return;
  }
  const [row] = await listRows(eq(homeworkTable.id, updated.id));
  response.json(UpdateHomeworkStatusResponse.parse(row));
});

router.get("/teacher/homework-students", async (request, response): Promise<void> => {
  const teacher = await requireTeacher(request, response);
  if (!teacher) return;
  response.json(ListTeacherHomeworkStudentsResponse.parse(await teacherLearners(teacher.id)));
});

router.post("/teacher/homework", async (request, response): Promise<void> => {
  const teacher = await requireTeacher(request, response);
  if (!teacher) return;
  const body = CreateTeacherHomeworkBody.safeParse(request.body);
  if (!body.success) {
    response.status(400).json({ error: "Give the homework a title and choose a learner." });
    return;
  }
  const learners = await teacherLearners(teacher.id);
  if (!learners.some((learner) => learner.id === body.data.studentId)) {
    response.status(403).json({ error: "That learner is not assigned to you." });
    return;
  }
  const [created] = await db
    .insert(homeworkTable)
    .values({
      teacherId: teacher.id,
      studentId: body.data.studentId,
      title: body.data.title.trim(),
      details: (body.data.details ?? "").trim(),
      dueOn: body.data.dueOn ?? "",
    })
    .returning({ id: homeworkTable.id });
  const [row] = await listRows(eq(homeworkTable.id, created!.id));
  response.status(201).json(CreateTeacherHomeworkResponse.parse(row));
});

router.delete("/teacher/homework/:id", async (request, response): Promise<void> => {
  const teacher = await requireTeacher(request, response);
  if (!teacher) return;
  const params = DeleteTeacherHomeworkParams.safeParse(request.params);
  if (!params.success) {
    response.status(400).json({ error: "Choose valid homework." });
    return;
  }
  const [deleted] = await db
    .delete(homeworkTable)
    .where(and(eq(homeworkTable.id, params.data.id), eq(homeworkTable.teacherId, teacher.id)))
    .returning({ id: homeworkTable.id });
  if (!deleted) {
    response.status(404).json({ error: "Homework not found." });
    return;
  }
  response.status(204).end();
});

export default router;
