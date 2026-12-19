import { Router, type IRouter } from "express";
import {
  CheckLessonQuizAnswerBody, CheckLessonQuizAnswerParams, CheckLessonQuizAnswerResponse,
  CreateLessonBody, CreateLessonResponse, ListLessonsQueryParams, ListPreviewLessonsParams, ListPreviewLessonsResponse, CreateTeacherInvitationBody, CreateTeacherInvitationResponse,
  DeleteLessonParams, ListLessonsResponse, ListTeacherLessonsQueryParams, ListTeacherLessonsResponse,
  UpdateLessonBody, UpdateLessonParams, UpdateLessonResponse,
} from "@workspace/api-zod";
import type { LessonInput, TeacherLessonContent, TeacherQuizQuestion } from "@workspace/api-zod";
import { authUsersTable, db, lessonsTable, teacherInvitationsTable } from "@workspace/db";
import { and, asc, eq, gt } from "drizzle-orm";
import { youtubeId } from "../lib/youtube";
import { getAuthenticatedUser, hashOpaqueToken, isEmailVerificationBypassed, makeOpaqueToken, normalizeEmail } from "../lib/auth";
import { hasCourseAccess } from "../lib/course-access";
import { isCourseId } from "../lib/course-catalog";
import { authRateLimit } from "../middlewares/authRateLimit";
import { escapeHtml, getAppOrigin, sendCourseEmail } from "../lib/course-email";

const router: IRouter = Router();
type LessonInputData = LessonInput;
type LessonContent = TeacherLessonContent;
type QuizQuestion = TeacherQuizQuestion;

const lessonFields = (row: typeof lessonsTable.$inferSelect) => ({
  id: row.id, courseId: row.courseId, title: row.title, unit: row.unit, duration: row.duration,
  url: row.url, status: row.status, type: row.type, updated: row.updatedAt.toISOString(),
  freePreview: row.freePreview,
});
const teacherOutput = (row: typeof lessonsTable.$inferSelect) => ({
  ...lessonFields(row),
  content: row.content as LessonContent,
});
const studentOutput = (row: typeof lessonsTable.$inferSelect) => {
  const stored = row.content as LessonContent;
  const questions = stored.questions?.map(question => ({
    id: question.id,
    type: question.type,
    prompt: question.prompt,
    ...(question.options ? { options: question.options } : {}),
  }));
  return {
    ...lessonFields(row),
    status: "Published" as const,
    content: {
      ...(stored.body !== undefined ? { body: stored.body } : {}),
      ...(stored.linkLabel !== undefined ? { linkLabel: stored.linkLabel } : {}),
      ...(questions ? { questions } : {}),
    },
  };
};

const hasHttpsUrl = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

const validateQuestion = (question: QuizQuestion): string | null => {
  if (!question.prompt.trim()) return "Every quiz question needs a prompt.";
  if (question.type === "multiple_choice") {
    if (!question.options || question.options.length < 2 || question.options.some(option => !option.trim())) {
      return "Multiple-choice questions need at least two non-empty choices.";
    }
    if (!Number.isInteger(question.correctOptionIndex) || question.correctOptionIndex! < 0 || question.correctOptionIndex! >= question.options.length) {
      return "Choose the correct answer for every multiple-choice question.";
    }
    return null;
  }
  if (!question.acceptedAnswers?.some(answer => answer.trim())) {
    return "Add at least one accepted answer for each written-answer question.";
  }
  return null;
};

const validateLesson = (lesson: LessonInputData): string | null => {
  if (!lesson.title.trim()) return "Enter a lesson title.";
  // Units are the teacher's own (each course has its own), so any short name will do.
  if (!lesson.unit.trim()) return "Choose a course unit.";
  if (lesson.url.trim()) {
    if (lesson.type === "video" && !youtubeId(lesson.url.trim())) return "Enter a valid YouTube link.";
    if (lesson.type === "resource" && !hasHttpsUrl(lesson.url.trim())) return "Resource links must use HTTPS.";
  }
  if (lesson.status !== "Published") return null;
  if (lesson.type === "video" && !youtubeId(lesson.url.trim())) {
    return "Add a valid YouTube link before publishing this video lesson.";
  }
  if (lesson.type === "reading" && !lesson.content.body?.trim()) {
    return "Add the reading text before publishing.";
  }
  if (lesson.type === "resource" && !hasHttpsUrl(lesson.url.trim())) {
    return "Add a valid HTTPS resource link before publishing.";
  }
  if (lesson.type === "practice" && !lesson.content.body?.trim()) {
    return "Add the practice instructions before publishing.";
  }
  if (lesson.type === "quiz") {
    const questions = lesson.content.questions ?? [];
    if (!questions.length) return "Add at least one question before publishing the quiz.";
    for (const question of questions) {
      const problem = validateQuestion(question);
      if (problem) return problem;
    }
  }
  return null;
};

const lessonInput = (
  body: unknown,
  schema: typeof CreateLessonBody | typeof UpdateLessonBody,
) => {
  const parsed = schema.safeParse(body);
  if (!parsed.success) return { error: "Check the lesson details and try again." } as const;
  const problem = validateLesson(parsed.data as LessonInputData);
  if (problem) return { error: problem } as const;
  return { data: parsed.data as LessonInputData } as const;
};

const normalizeAnswer = (answer: string) =>
  answer.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase();

const parseLessonId = (raw: string | string[] | undefined): number | null => {
  const id = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

router.get("/portal", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(req);
  if (!user) { res.status(401).json({ error: "Sign in to access the course." }); return; }
  res.json({ destination: user.role === "admin" ? "/admin" : user.role === "teacher" ? "/teacher" : "/learn" });
});

/** Visitors' view of a course: every published lesson, with only the free previews playable. */
router.get("/public/courses/:courseId/lessons", async (req, res): Promise<void> => {
  const params = ListPreviewLessonsParams.safeParse(req.params);
  if (!params.success) { res.status(404).json({ error: "Course not found." }); return; }
  const rows = await db.select().from(lessonsTable)
    .where(and(eq(lessonsTable.status, "Published"), eq(lessonsTable.courseId, params.data.courseId)))
    .orderBy(asc(lessonsTable.id));
  res.setHeader("Cache-Control", "public, max-age=60");
  res.json(ListPreviewLessonsResponse.parse(rows.map((row) => {
    const lesson = studentOutput(row);
    return row.freePreview
      ? { ...lesson, locked: false }
      : { ...lesson, url: "", content: {}, locked: true };
  })));
});

router.use(["/lessons", "/teacher"], async (req, res, next): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(req);
  if (!user) { res.status(401).json({ error: "Sign in to access the course." }); return; }
  if (req.path.startsWith("/teacher") && user.role !== "teacher" && user.role !== "admin") {
    res.status(403).json({ error: "This studio is available to course teachers only." });
    return;
  }
  next();
});
router.post("/teacher/invitations", authRateLimit, async (req, res): Promise<void> => {
  const email = typeof req.body?.email === "string" ? normalizeEmail(req.body.email) : undefined;
  const parsed = CreateTeacherInvitationBody.safeParse({ email });
  if (!parsed.success) {
    req.log.warn("Invalid teacher invitation request");
    res.status(400).json({ error: "Enter a valid email address." });
    return;
  }

  const inviter = await getAuthenticatedUser(req);
  if (!inviter || (inviter.role !== "teacher" && inviter.role !== "admin")) {
    res.status(inviter ? 403 : 401).json({
      error: inviter ? "Teacher or administrator access is required to invite another teacher." : "Sign in to access the course.",
    });
    return;
  }

  const [existingUser] = await db
    .select({ id: authUsersTable.id })
    .from(authUsersTable)
    .where(eq(authUsersTable.email, parsed.data.email))
    .limit(1);
  const now = new Date();
  if (existingUser) {
    res.status(400).json({ error: "An account already uses this email address." });
    return;
  }

  const rawToken = makeOpaqueToken();
  const tokenHash = hashOpaqueToken(rawToken);
  await db.delete(teacherInvitationsTable).where(eq(teacherInvitationsTable.email, parsed.data.email));
  await db.insert(teacherInvitationsTable).values({
    email: parsed.data.email,
    tokenHash,
    invitedBy: inviter.id,
    expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
  });

  try {
    const signupUrl = new URL("/sign-up", getAppOrigin(req));
    signupUrl.searchParams.set("token", rawToken);
  if (isEmailVerificationBypassed()) {
    res.status(201).json(CreateTeacherInvitationResponse.parse({
      email: parsed.data.email,
      message: `No email was sent in development. Share this teacher invitation link (valid for 7 days): ${signupUrl.toString()}`,
    }));
    return;
  }
    const safeUrl = escapeHtml(signupUrl.toString());
    await sendCourseEmail({
      to: parsed.data.email,
      subject: "You’re invited to teach with Al-Raajih Institute",
      text: `A teacher has invited you to join the Tuhfatul Atfaal course as a teacher.\n\nAccept your invitation within 7 days:\n${signupUrl.toString()}\n`,
      html: `<p>A teacher has invited you to join the Tuhfatul Atfaal course as a teacher.</p><p><a href="${safeUrl}">Accept your teacher invitation</a></p><p>This invitation expires in 7 days.</p>`,
    });
    res.status(201).json(CreateTeacherInvitationResponse.parse({
      email: parsed.data.email,
      message: "Invitation sent.",
    }));
  } catch (error) {
    await db.delete(teacherInvitationsTable).where(and(
      eq(teacherInvitationsTable.tokenHash, tokenHash),
      gt(teacherInvitationsTable.expiresAt, new Date()),
    ));
    req.log.warn({ err: error }, "Could not send a teacher invitation");
    res.status(503).json({ error: "The invitation email could not be sent. Please try again." });
  }
});
router.get("/lessons", async (req, res): Promise<void> => {
  const query = ListLessonsQueryParams.safeParse(req.query);
  if (!query.success) { res.status(400).json({ error: "Choose a valid course." }); return; }
  const user = await getAuthenticatedUser(req);
  // Full lessons are for learners (and teachers) with access to this course; everyone else
  // gets the free previews from /public/courses/:courseId/lessons.
  if (!user || !((await hasCourseAccess(user, query.data.courseId, "student")) || (await hasCourseAccess(user, query.data.courseId, "teacher")))) {
    res.status(user ? 403 : 401).json({ error: user ? "You do not have access to this course." : "Sign in to access the course." });
    return;
  }
  const rows = await db.select().from(lessonsTable)
    .where(and(eq(lessonsTable.status, "Published"), eq(lessonsTable.courseId, query.data.courseId)))
    .orderBy(asc(lessonsTable.id));
  res.json(ListLessonsResponse.parse(rows.map(studentOutput)));
});
router.get("/teacher/lessons", async (_req, res): Promise<void> => {
  const query = ListTeacherLessonsQueryParams.safeParse(_req.query);
  if (!query.success) { res.status(400).json({ error: "Choose a valid course." }); return; }
  const user = await getAuthenticatedUser(_req);
  if (!user || !(await hasCourseAccess(user, query.data.courseId, "teacher"))) {
    res.status(user ? 403 : 401).json({ error: user ? "You do not have access to this course." : "Sign in to access the course." });
    return;
  }
  const rows = await db.select().from(lessonsTable)
    .where(eq(lessonsTable.courseId, query.data.courseId))
    .orderBy(asc(lessonsTable.id));
  res.json(ListTeacherLessonsResponse.parse(rows.map(teacherOutput)));
});

router.post("/lessons/:id/quiz/check", async (req, res): Promise<void> => {
  const id = parseLessonId(req.params.id);
  if (!id || !CheckLessonQuizAnswerParams.safeParse({ id }).success) {
    res.status(400).json({ error: "Invalid lesson ID." });
    return;
  }
  const parsedAnswer = CheckLessonQuizAnswerBody.safeParse(req.body);
  if (!parsedAnswer.success) {
    res.status(400).json({ error: "Enter an answer to check." });
    return;
  }
  const [lesson] = await db.select().from(lessonsTable)
    .where(eq(lessonsTable.id, id)).limit(1);
  if (!lesson || lesson.status !== "Published") {
    res.status(404).json({ error: "Published quiz not found." });
    return;
  }
  if (lesson.type !== "quiz") {
    res.status(400).json({ error: "This lesson does not contain a quiz." });
    return;
  }
  const content = lesson.content as LessonContent;
  const question = content.questions?.find(item => item.id === parsedAnswer.data.questionId);
  if (!question) {
    res.status(404).json({ error: "Quiz question not found." });
    return;
  }

  let isCorrect = false;
  let expectedAnswer: string | null = null;
  if (question.type === "multiple_choice") {
    if (parsedAnswer.data.optionIndex === undefined || parsedAnswer.data.answer !== undefined) {
      res.status(400).json({ error: "Choose one of the answer options." });
      return;
    }
    if (!question.options || parsedAnswer.data.optionIndex >= question.options.length) {
      res.status(400).json({ error: "Choose a valid answer option." });
      return;
    }
    const correctIndex = question.correctOptionIndex;
    if (correctIndex === undefined || !question.options[correctIndex]) {
      res.status(500).json({ error: "This quiz question is not configured correctly." });
      return;
    }
    isCorrect = parsedAnswer.data.optionIndex === correctIndex;
    expectedAnswer = question.options[correctIndex];
  } else {
    const answer = parsedAnswer.data.answer;
    if (typeof answer !== "string" || !answer.trim() || parsedAnswer.data.optionIndex !== undefined) {
      res.status(400).json({ error: "Enter a written answer to check." });
      return;
    }
    const accepted = question.acceptedAnswers ?? [];
    expectedAnswer = accepted[0] ?? null;
    isCorrect = accepted.some(value => normalizeAnswer(value) === normalizeAnswer(answer));
  }

  res.json(CheckLessonQuizAnswerResponse.parse({
    questionId: question.id,
    isCorrect,
    explanation: question.explanation ?? "",
    expectedAnswer,
  }));
});

router.post("/teacher/lessons", async (req, res): Promise<void> => {
  const parsed = lessonInput(req.body, CreateLessonBody);
  if (!parsed.data) {
    res.status(400).json({ error: parsed.error });
    return;
  }
  const user = await getAuthenticatedUser(req);
  if (!user || !(await hasCourseAccess(user, parsed.data.courseId, "teacher"))) {
    res.status(user ? 403 : 401).json({ error: user ? "You do not have access to this course." : "Sign in to access the course." });
    return;
  }
  const [row] = await db.insert(lessonsTable).values({
    courseId: parsed.data.courseId,
    title: parsed.data.title.trim(),
    unit: parsed.data.unit,
    duration: parsed.data.duration.trim(),
    url: parsed.data.url.trim(),
    type: parsed.data.type,
    content: parsed.data.content,
    status: parsed.data.status,
    freePreview: parsed.data.freePreview ?? false,
    updatedAt: new Date(),
  }).returning();
  res.status(201).json(CreateLessonResponse.parse(teacherOutput(row)));
});
router.put("/teacher/lessons/:id", async (req, res): Promise<void> => {
  const id = parseLessonId(req.params.id);
  if (!id || !UpdateLessonParams.safeParse({ id }).success) { res.status(400).json({ error: "Invalid lesson ID." }); return; }
  const parsed = lessonInput(req.body, UpdateLessonBody);
  if (!parsed.data) {
    res.status(400).json({ error: parsed.error });
    return;
  }
  const [existing] = await db.select({ courseId: lessonsTable.courseId })
    .from(lessonsTable)
    .where(eq(lessonsTable.id, id))
    .limit(1);
  if (!existing) { res.status(404).json({ error: "Lesson not found." }); return; }
  const user = await getAuthenticatedUser(req);
  if (!user
    || !isCourseId(existing.courseId)
    || !(await hasCourseAccess(user, existing.courseId, "teacher"))
    || !(await hasCourseAccess(user, parsed.data.courseId, "teacher"))) {
    res.status(user ? 403 : 401).json({ error: user ? "You do not have access to this course." : "Sign in to access the course." });
    return;
  }
  const [row] = await db.update(lessonsTable).set({
    courseId: parsed.data.courseId,
    title: parsed.data.title.trim(),
    unit: parsed.data.unit,
    duration: parsed.data.duration.trim(),
    url: parsed.data.url.trim(),
    type: parsed.data.type,
    content: parsed.data.content,
    status: parsed.data.status,
    freePreview: parsed.data.freePreview ?? false,
    updatedAt: new Date(),
  }).where(eq(lessonsTable.id, id)).returning();
  if (!row) { res.status(404).json({ error: "Lesson not found." }); return; }
  res.json(UpdateLessonResponse.parse(teacherOutput(row)));
});
router.delete("/teacher/lessons/:id", async (req, res): Promise<void> => {
  const id = parseLessonId(req.params.id);
  if (!id || !DeleteLessonParams.safeParse({ id }).success) { res.status(400).json({ error: "Invalid lesson ID." }); return; }
  const [existing] = await db.select({ courseId: lessonsTable.courseId })
    .from(lessonsTable)
    .where(eq(lessonsTable.id, id))
    .limit(1);
  if (!existing) { res.status(404).json({ error: "Lesson not found." }); return; }
  const user = await getAuthenticatedUser(req);
  if (!user || !isCourseId(existing.courseId) || !(await hasCourseAccess(user, existing.courseId, "teacher"))) {
    res.status(user ? 403 : 401).json({ error: user ? "You do not have access to this course." : "Sign in to access the course." });
    return;
  }
  const [row] = await db.delete(lessonsTable).where(eq(lessonsTable.id, id)).returning();
  if (!row) { res.status(404).json({ error: "Lesson not found." }); return; }
  res.status(204).end();
});
export default router;