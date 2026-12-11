import { Router, type IRouter } from "express";
import {
  CreateAccountInvitationBody,
  CreateAccountInvitationResponse,
  CreateAdminStudentBody,
  CreateAdminStudentResponse,
  CreateAdminTeacherBody,
  CreateAdminTeacherResponse,
  CreateAdminAssignmentBody,
  CreateAdminAssignmentResponse,
  DeleteAdminAssignmentBody,
  DeleteAdminAssignmentResponse,
  DeleteAdminUserParams,
  DeleteAdminUserResponse,
  ListAdminUsersResponse,
  UpdateAdminUserBody,
  UpdateAdminUserProfileBody,
  UpdateAdminUserProfileParams,
  UpdateAdminUserProfileResponse,
  UpdateAdminUserParams,
  UpdateAdminUserResponse,
  UpdateAdminUserCourseAccessBody,
  UpdateAdminUserCourseAccessParams,
  UpdateAdminUserCourseAccessResponse,
  UpdateAdminUserTeacherAssignmentsBody,
  UpdateAdminUserTeacherAssignmentsParams,
  UpdateAdminUserTeacherAssignmentsResponse,
  UpdateAdminUserPrivateTeacherBody,
  UpdateAdminUserPrivateTeacherParams,
  UpdateAdminUserPrivateTeacherResponse,
  type AdminPrivateTeacherAssignment,
  type AdminStudentTeacherAssignment,
} from "@workspace/api-zod";
import {
  accountInvitationsTable,
  authSessionsTable,
  authTokensTable,
  authUsersTable,
  courseEnrollmentsTable,
  courseTeachersTable,
  db,
  studentTeacherAssignmentsTable,
  privateStudentAssignmentsTable,
  teacherInvitationsTable,
} from "@workspace/db";
import { and, asc, eq, inArray, isNull, notInArray } from "drizzle-orm";
import { authRateLimit } from "../middlewares/authRateLimit";
import { getAuthenticatedUser, hashOpaqueToken, isAdminEmail, isEmailVerificationBypassed, makeOpaqueToken, normalizeEmail } from "../lib/auth";
import { escapeHtml, getAppOrigin, sendCourseEmail } from "../lib/course-email";
import { createIdentity, deleteIdentity, IdentityExistsError, migrateLegacyIdentity, setIdentityPassword } from "../lib/identity";
import { supabaseAdmin } from "../lib/supabase";
import { COURSE_CATALOG, isCourseId } from "../lib/course-catalog";
import { getAssignedCourseIds, hasCourseAccess } from "../lib/course-access";
import type { CourseId } from "@workspace/api-zod";

const router: IRouter = Router();
const ACCOUNT_INVITATION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

/** The signed-in admin and anyone on the ADMIN_EMAILS list can't be changed or removed from the dashboard. */
function isProtectedAccount(user: { id: string; email: string }, actorId: string): boolean {
  return user.id === actorId || isAdminEmail(user.email);
}

function adminUserOutput(
  actorId: string,
  user: typeof authUsersTable.$inferSelect,
  courseIds: string[] = [],
  teachingCourseIds: string[] = [],
  teacherAssignments: AdminStudentTeacherAssignment[] = [],
  privateTeacher: AdminPrivateTeacherAssignment | null = null,
) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    isProtected: isProtectedAccount(user, actorId),
    emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
    deactivatedAt: user.deactivatedAt?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
    courseIds: courseIds.filter(isCourseId),
    teachingCourseIds: teachingCourseIds.filter(isCourseId),
    teacherAssignments,
    privateTeacher,
  };
}

async function getStudentTeacherAssignments(studentId: string): Promise<AdminStudentTeacherAssignment[]> {
  const rows = await db
    .select({
      courseId: studentTeacherAssignmentsTable.courseId,
      teacherId: studentTeacherAssignmentsTable.teacherId,
      teacherName: authUsersTable.fullName,
    })
    .from(studentTeacherAssignmentsTable)
    .innerJoin(authUsersTable, eq(authUsersTable.id, studentTeacherAssignmentsTable.teacherId))
    .where(eq(studentTeacherAssignmentsTable.studentId, studentId));
  return rows.flatMap((row) => {
    const courseId = isCourseId(row.courseId) ? row.courseId : null;
    return courseId ? [{ courseId, teacherId: row.teacherId, teacherName: row.teacherName }] : [];
  });
}

async function getPrivateTeacherAssignment(studentId: string): Promise<AdminPrivateTeacherAssignment | null> {
  const [row] = await db
    .select({
      teacherId: privateStudentAssignmentsTable.teacherId,
      teacherName: authUsersTable.fullName,
    })
    .from(privateStudentAssignmentsTable)
    .innerJoin(authUsersTable, eq(authUsersTable.id, privateStudentAssignmentsTable.teacherId))
    .where(and(
      eq(privateStudentAssignmentsTable.studentId, studentId),
      eq(authUsersTable.role, "teacher"),
      isNull(authUsersTable.deactivatedAt),
    ))
    .limit(1);
  return row ?? null;
}

router.use("/admin", async (request, response, next): Promise<void> => {
  response.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access the course." });
    return;
  }
  if (user.role !== "admin") {
    response.status(403).json({ error: "Administrator access is required." });
    return;
  }
  response.locals.adminId = user.id;
  next();
});

router.post("/admin/students", async (request, response): Promise<void> => {
  const parsedBody = CreateAdminStudentBody.safeParse(request.body);
  if (!parsedBody.success) {
    response.status(400).json({ error: "Enter a valid name, email address, password, and course selection." });
    return;
  }

  const email = normalizeEmail(parsedBody.data.email);
  const fullName = parsedBody.data.fullName.trim();
  const courseIds = parsedBody.data.courseIds.filter(isCourseId);
  if (
    fullName.length < 2
    || courseIds.length !== parsedBody.data.courseIds.length
    || new Set(courseIds).size !== courseIds.length
  ) {
    response.status(400).json({ error: "Enter a name and choose valid, non-duplicate courses." });
    return;
  }
  if (isAdminEmail(email)) {
    response.status(409).json({ error: "Administrator addresses cannot be created as student accounts." });
    return;
  }

  const actor = await getAuthenticatedUser(request);
  if (!actor || actor.role !== "admin") {
    response.status(actor ? 403 : 401).json({ error: "Administrator access is required." });
    return;
  }

  const [existingStudent] = await db
    .select({ id: authUsersTable.id })
    .from(authUsersTable)
    .where(eq(authUsersTable.email, email))
    .limit(1);
  if (existingStudent) {
    response.status(409).json({ error: "An account already uses this email. Update its course access in the account directory." });
    return;
  }

  let identityId: string;
  try {
    identityId = await createIdentity({ email, password: parsedBody.data.password, fullName, confirmed: true });
  } catch (error) {
    if (error instanceof IdentityExistsError) {
      response.status(409).json({ error: "An account already uses this email. Update its course access in the account directory." });
      return;
    }
    request.log.error({ err: error }, "Could not create the sign-in account");
    response.status(503).json({ error: "The account could not be created right now. Please try again." });
    return;
  }

  const now = new Date();
  const [student] = await db.transaction(async (transaction) => {
    const [createdStudent] = await transaction
      .insert(authUsersTable)
      .values({
        id: identityId,
        email,
        fullName,
        passwordHash: null,
        role: "student",
        emailVerifiedAt: now,
        courseAccessConfiguredAt: now,
      })
      .onConflictDoNothing({ target: authUsersTable.email })
      .returning();
    if (!createdStudent) return [];

    if (courseIds.length) {
      await transaction.insert(courseEnrollmentsTable).values(courseIds.map((courseId) => ({
        userId: createdStudent.id,
        courseId,
        grantedBy: actor.id,
      })));
    }
    return [createdStudent];
  });

  if (!student) {
    await deleteIdentity(identityId);
    response.status(409).json({ error: "An account already uses this email. Update its course access in the account directory." });
    return;
  }

  response.status(201).json(CreateAdminStudentResponse.parse({
    message: `Student account created for ${email}. Use this email as their username and share the initial password directly.`,
  }));
});

router.post("/admin/teachers", async (request, response): Promise<void> => {
  const parsedBody = CreateAdminTeacherBody.safeParse(request.body);
  if (!parsedBody.success) {
    response.status(400).json({ error: "Enter valid teacher details and course assignments." });
    return;
  }

  const email = normalizeEmail(parsedBody.data.email);
  const fullName = parsedBody.data.fullName.trim();
  const courseIds = parsedBody.data.courseIds.filter(isCourseId);
  if (
    fullName.length < 2
    || courseIds.length !== parsedBody.data.courseIds.length
    || new Set(courseIds).size !== courseIds.length
  ) {
    response.status(400).json({ error: "Enter a name and choose valid, non-duplicate courses." });
    return;
  }
  if (isAdminEmail(email)) {
    response.status(409).json({ error: "Administrator addresses cannot be created as teacher accounts." });
    return;
  }

  const actor = await getAuthenticatedUser(request);
  if (!actor || actor.role !== "admin") {
    response.status(actor ? 403 : 401).json({ error: "Administrator access is required." });
    return;
  }

  const [existingTeacher] = await db
    .select({ id: authUsersTable.id })
    .from(authUsersTable)
    .where(eq(authUsersTable.email, email))
    .limit(1);
  if (existingTeacher) {
    response.status(409).json({ error: "An account already uses this email. Update its course access in the account directory." });
    return;
  }

  let identityId: string;
  try {
    identityId = await createIdentity({ email, password: parsedBody.data.password, fullName, confirmed: true });
  } catch (error) {
    if (error instanceof IdentityExistsError) {
      response.status(409).json({ error: "An account already uses this email. Update its course access in the account directory." });
      return;
    }
    request.log.error({ err: error }, "Could not create the sign-in account");
    response.status(503).json({ error: "The account could not be created right now. Please try again." });
    return;
  }

  const now = new Date();
  const [teacher] = await db.transaction(async (transaction) => {
    const [createdTeacher] = await transaction
      .insert(authUsersTable)
      .values({
        id: identityId,
        email,
        fullName,
        passwordHash: null,
        role: "teacher",
        emailVerifiedAt: now,
        courseAccessConfiguredAt: now,
      })
      .onConflictDoNothing({ target: authUsersTable.email })
      .returning();
    if (!createdTeacher) return [];

    if (courseIds.length) {
      await transaction.insert(courseTeachersTable).values(courseIds.map((courseId) => ({
        userId: createdTeacher.id,
        courseId,
        assignedBy: actor.id,
      })));
    }
    return [createdTeacher];
  });

  if (!teacher) {
    await deleteIdentity(identityId);
    response.status(409).json({ error: "An account already uses this email. Update its course access in the account directory." });
    return;
  }

  response.status(201).json(CreateAdminTeacherResponse.parse({
    message: `Teacher account created for ${email}. Share the email and initial password directly.`,
  }));
});

router.post("/admin/account-invitations", authRateLimit, async (request, response): Promise<void> => {
  const parsedBody = CreateAccountInvitationBody.safeParse(request.body);
  if (!parsedBody.success) {
    response.status(400).json({ error: "Enter a valid email, role, and at least one course." });
    return;
  }

  const email = normalizeEmail(parsedBody.data.email);
  const courseIds = parsedBody.data.courseIds.filter(isCourseId);
  if (
    (parsedBody.data.role === "teacher" && !courseIds.length)
    || courseIds.length !== parsedBody.data.courseIds.length
    || new Set(courseIds).size !== courseIds.length
  ) {
    response.status(400).json({ error: "Choose at least one valid course." });
    return;
  }
  if (isAdminEmail(email)) {
    response.status(409).json({ error: "Administrator addresses cannot be invited as course accounts." });
    return;
  }

  const [existingUser] = await db
    .select({ id: authUsersTable.id })
    .from(authUsersTable)
    .where(eq(authUsersTable.email, email))
    .limit(1);
  if (existingUser) {
    response.status(409).json({ error: "An account already uses this email. Update its course access in the account directory." });
    return;
  }

  const actor = await getAuthenticatedUser(request);
  if (!actor || actor.role !== "admin") {
    response.status(actor ? 403 : 401).json({ error: "Administrator access is required." });
    return;
  }

  const [previousAccountInvitation] = await db
    .select()
    .from(accountInvitationsTable)
    .where(eq(accountInvitationsTable.email, email))
    .limit(1);
  const [previousTeacherInvitation] = await db
    .select()
    .from(teacherInvitationsTable)
    .where(eq(teacherInvitationsTable.email, email))
    .limit(1);

  const rawToken = makeOpaqueToken();
  const tokenHash = hashOpaqueToken(rawToken);
  const expiresAt = new Date(Date.now() + ACCOUNT_INVITATION_LIFETIME_MS);
  await db.transaction(async (transaction) => {
    await transaction.delete(accountInvitationsTable).where(eq(accountInvitationsTable.email, email));
    await transaction.delete(teacherInvitationsTable).where(eq(teacherInvitationsTable.email, email));
    await transaction.insert(accountInvitationsTable).values({
      email,
      role: parsedBody.data.role,
      courseIds,
      invitedBy: actor.id,
      tokenHash,
      expiresAt,
    });
  });

  const signupUrl = new URL("/sign-up", getAppOrigin(request));
  signupUrl.searchParams.set("token", rawToken);
  if (isEmailVerificationBypassed()) {
    response.status(201).json(CreateAccountInvitationResponse.parse({
      email,
      role: parsedBody.data.role,
      courseIds,
      message: `No email was sent in development. Share this secure invitation link (valid for 7 days): ${signupUrl.toString()}`,
    }));
    return;
  }

  const selectedCourses = COURSE_CATALOG.filter((course) => courseIds.includes(course.id));
  const courseList = selectedCourses.map((course) => `• ${course.title}`).join("\n");
  const roleLabel = parsedBody.data.role === "teacher" ? "teacher" : "student";
  const safeUrl = escapeHtml(signupUrl.toString());
  const safeCourseList = selectedCourses.map((course) => `<li>${escapeHtml(course.title)}</li>`).join("");
  try {
    await sendCourseEmail({
      to: email,
      subject: "You’re invited to Al-Raajih Institute",
      text: `Assalāmu ʿalaykum,\n\nYou have been invited to join Al-Raajih Institute as a ${roleLabel} for:\n${courseList}\n\nUse this secure link within 7 days to create your account:\n${signupUrl.toString()}\n\nYou’ll choose your own password and verify your email before signing in.\n`,
      html: `<p>Assalāmu ʿalaykum,</p><p>You have been invited to join Al-Raajih Institute as a ${roleLabel} for:</p><ul>${safeCourseList}</ul><p><a href="${safeUrl}">Create your account</a></p><p>This secure link expires in 7 days. You’ll choose your own password and verify your email before signing in.</p>`,
    });
  } catch (error) {
    await db.transaction(async (transaction) => {
      const [stillPending] = await transaction
        .select({ tokenHash: accountInvitationsTable.tokenHash })
        .from(accountInvitationsTable)
        .where(eq(accountInvitationsTable.tokenHash, tokenHash))
        .for("update")
        .limit(1);
      if (!stillPending) return;

      await transaction.delete(accountInvitationsTable).where(eq(accountInvitationsTable.tokenHash, tokenHash));
      if (previousAccountInvitation) {
        await transaction.insert(accountInvitationsTable).values(previousAccountInvitation).onConflictDoNothing();
      }
      if (previousTeacherInvitation) {
        await transaction.insert(teacherInvitationsTable).values(previousTeacherInvitation).onConflictDoNothing();
      }
    });
    request.log.warn({ err: error }, "Could not send an account invitation");
    response.status(503).json({ error: "The invitation email could not be sent. Please try again." });
    return;
  }

  response.status(201).json(CreateAccountInvitationResponse.parse({
    email,
    role: parsedBody.data.role,
    courseIds,
    message: `Invitation sent to ${email}. They’ll set their own password and verify their email before signing in.`,
  }));
});

router.get("/admin/users", async (_request, response): Promise<void> => {
  const actorId = response.locals.adminId as string;
  const users = await db
    .select()
    .from(authUsersTable)
    .orderBy(asc(authUsersTable.fullName), asc(authUsersTable.email));
  const userIds = users.map((user) => user.id);
  const [enrollments, teachingAssignments] = userIds.length
    ? await Promise.all([
        db
          .select({ userId: courseEnrollmentsTable.userId, courseId: courseEnrollmentsTable.courseId })
          .from(courseEnrollmentsTable)
          .where(inArray(courseEnrollmentsTable.userId, userIds)),
        db
          .select({ userId: courseTeachersTable.userId, courseId: courseTeachersTable.courseId })
          .from(courseTeachersTable)
          .where(inArray(courseTeachersTable.userId, userIds)),
      ])
    : [[], []];
  const teacherAssignments = userIds.length
    ? await db
        .select({
          studentId: studentTeacherAssignmentsTable.studentId,
          courseId: studentTeacherAssignmentsTable.courseId,
          teacherId: studentTeacherAssignmentsTable.teacherId,
          teacherName: authUsersTable.fullName,
        })
        .from(studentTeacherAssignmentsTable)
        .innerJoin(authUsersTable, eq(authUsersTable.id, studentTeacherAssignmentsTable.teacherId))
        .where(inArray(studentTeacherAssignmentsTable.studentId, userIds))
    : [];
  const privateAssignments = userIds.length
    ? await db
      .select({
        studentId: privateStudentAssignmentsTable.studentId,
        teacherId: privateStudentAssignmentsTable.teacherId,
        teacherName: authUsersTable.fullName,
      })
      .from(privateStudentAssignmentsTable)
      .innerJoin(authUsersTable, eq(authUsersTable.id, privateStudentAssignmentsTable.teacherId))
      .where(inArray(privateStudentAssignmentsTable.studentId, userIds))
    : [];
  const studentCourseIds = new Map<string, string[]>();
  const teacherCourseIds = new Map<string, string[]>();
  const teachersByStudent = new Map<string, AdminStudentTeacherAssignment[]>();
  const privateTeachersByStudent = new Map<string, AdminPrivateTeacherAssignment>();
  for (const assignment of enrollments) {
    studentCourseIds.set(assignment.userId, [...(studentCourseIds.get(assignment.userId) ?? []), assignment.courseId]);
  }
  for (const assignment of teachingAssignments) {
    teacherCourseIds.set(assignment.userId, [...(teacherCourseIds.get(assignment.userId) ?? []), assignment.courseId]);
  }
  for (const assignment of teacherAssignments) {
    if (!isCourseId(assignment.courseId)) continue;
    teachersByStudent.set(assignment.studentId, [
      ...(teachersByStudent.get(assignment.studentId) ?? []),
      { courseId: assignment.courseId, teacherId: assignment.teacherId, teacherName: assignment.teacherName },
    ]);
  }
  for (const assignment of privateAssignments) {
    privateTeachersByStudent.set(assignment.studentId, {
      teacherId: assignment.teacherId,
      teacherName: assignment.teacherName,
    });
  }
  response.json(ListAdminUsersResponse.parse(users.map((user) => adminUserOutput(
    actorId,
    user,
    studentCourseIds.get(user.id) ?? (user.courseAccessConfiguredAt ? [] : ["tuhfatul-atfaal"]),
    teacherCourseIds.get(user.id) ?? (user.courseAccessConfiguredAt ? [] : ["tuhfatul-atfaal"]),
    teachersByStudent.get(user.id) ?? [],
    privateTeachersByStudent.get(user.id) ?? null,
  ))));
});

router.patch("/admin/users/:id", async (request, response): Promise<void> => {
  const parsedParams = UpdateAdminUserParams.safeParse(request.params);
  if (!parsedParams.success) {
    response.status(400).json({ error: "Invalid account ID." });
    return;
  }

  const parsedBody = UpdateAdminUserBody.safeParse(request.body);
  if (!parsedBody.success || Object.keys(parsedBody.data ?? {}).length === 0) {
    response.status(400).json({ error: "Choose a role or account status change." });
    return;
  }
  const actorId = response.locals.adminId as string;

  const result = await db.transaction(async (transaction) => {
    const [current] = await transaction
      .select()
      .from(authUsersTable)
      .where(eq(authUsersTable.id, parsedParams.data.id))
      .for("update")
      .limit(1);

    if (!current) return { kind: "not_found" as const };
    if (isProtectedAccount(current, actorId)) return { kind: "protected" as const };

    const updates: Partial<typeof authUsersTable.$inferInsert> = {};
    if (parsedBody.data.role !== undefined) updates.role = parsedBody.data.role;
    if (parsedBody.data.isActive === true) updates.deactivatedAt = null;
    if (parsedBody.data.isActive === false) updates.deactivatedAt = current.deactivatedAt ?? new Date();
    if (parsedBody.data.role !== undefined && parsedBody.data.role !== current.role) {
      updates.courseAccessConfiguredAt = new Date();
      await transaction.delete(courseEnrollmentsTable).where(eq(courseEnrollmentsTable.userId, current.id));
      await transaction.delete(courseTeachersTable).where(eq(courseTeachersTable.userId, current.id));
      await transaction.delete(studentTeacherAssignmentsTable).where(eq(studentTeacherAssignmentsTable.studentId, current.id));
      await transaction.delete(studentTeacherAssignmentsTable).where(eq(studentTeacherAssignmentsTable.teacherId, current.id));
      await transaction.delete(privateStudentAssignmentsTable).where(eq(privateStudentAssignmentsTable.studentId, current.id));
      await transaction.delete(privateStudentAssignmentsTable).where(eq(privateStudentAssignmentsTable.teacherId, current.id));
    }

    const [updated] = await transaction
      .update(authUsersTable)
      .set(updates)
      .where(eq(authUsersTable.id, current.id))
      .returning();

    if (parsedBody.data.isActive === false) {
      await transaction.delete(authSessionsTable).where(eq(authSessionsTable.userId, current.id));
      await transaction.delete(authTokensTable).where(eq(authTokensTable.userId, current.id));
      await transaction.delete(teacherInvitationsTable).where(eq(teacherInvitationsTable.invitedBy, current.id));
      if (current.role === "teacher") {
        await transaction.delete(studentTeacherAssignmentsTable).where(eq(studentTeacherAssignmentsTable.teacherId, current.id));
        await transaction.delete(privateStudentAssignmentsTable).where(eq(privateStudentAssignmentsTable.teacherId, current.id));
      }
    } else if (current.role === "teacher" && parsedBody.data.role === "student") {
      await transaction.delete(teacherInvitationsTable).where(eq(teacherInvitationsTable.invitedBy, current.id));
    }

    return updated ? { kind: "updated" as const, user: updated } : { kind: "not_found" as const };
  });

  if (result.kind === "not_found") {
    response.status(404).json({ error: "Account not found." });
    return;
  }
  if (result.kind === "protected") {
    response.status(409).json({ error: "Your own account and addresses on the server’s admin list can’t be changed here." });
    return;
  }

  const teacherAssignments = result.user.role === "student"
    ? await getStudentTeacherAssignments(result.user.id)
    : [];
  const privateTeacher = result.user.role === "student"
    ? await getPrivateTeacherAssignment(result.user.id)
    : null;
  response.json(UpdateAdminUserResponse.parse(adminUserOutput(
    actorId,
    result.user,
    result.user.role === "student" ? await getAssignedCourseIds(result.user, "student") : [],
    result.user.role === "teacher" ? await getAssignedCourseIds(result.user, "teacher") : [],
    teacherAssignments,
    privateTeacher,
  )));
});

/** Change anyone's display name, or set them a new password (no email needed). */
router.patch("/admin/users/:id/profile", async (request, response): Promise<void> => {
  const parsedParams = UpdateAdminUserProfileParams.safeParse(request.params);
  if (!parsedParams.success) {
    response.status(400).json({ error: "Invalid account ID." });
    return;
  }
  const parsedBody = UpdateAdminUserProfileBody.safeParse(request.body);
  const fullName = parsedBody.success ? parsedBody.data.fullName?.trim() : undefined;
  const password = parsedBody.success ? parsedBody.data.password : undefined;
  if (!parsedBody.success || (fullName === undefined && password === undefined) || fullName === "") {
    response.status(400).json({ error: "Enter a name, or a new password of at least 6 characters." });
    return;
  }
  const actorId = response.locals.adminId as string;
  const [current] = await db.select().from(authUsersTable).where(eq(authUsersTable.id, parsedParams.data.id)).limit(1);
  if (!current) {
    response.status(404).json({ error: "Account not found." });
    return;
  }
  if (isProtectedAccount(current, actorId)) {
    response.status(409).json({ error: "Your own account and addresses on the server’s admin list are changed from their own Profile." });
    return;
  }

  try {
    if (password !== undefined) {
      if (current.passwordHash) await migrateLegacyIdentity(current, password);
      else await setIdentityPassword(current.id, password);
    }
    if (fullName !== undefined) {
      await supabaseAdmin().auth.admin.updateUserById(current.id, { user_metadata: { full_name: fullName } }).catch(() => undefined);
    }
  } catch (error) {
    request.log.warn({ err: error }, "Admin profile update failed");
    response.status(503).json({ error: "That change couldn’t be saved right now. Please try again." });
    return;
  }

  const [updated] = fullName !== undefined
    ? await db.update(authUsersTable).set({ fullName }).where(eq(authUsersTable.id, current.id)).returning()
    : await db.select().from(authUsersTable).where(eq(authUsersTable.id, current.id)).limit(1);
  const user = updated ?? current;
  response.json(UpdateAdminUserProfileResponse.parse(adminUserOutput(
    actorId,
    user,
    user.role === "student" ? await getAssignedCourseIds(user, "student") : [],
    user.role === "teacher" ? await getAssignedCourseIds(user, "teacher") : [],
    user.role === "student" ? await getStudentTeacherAssignments(user.id) : [],
    user.role === "student" ? await getPrivateTeacherAssignment(user.id) : null,
  )));
});

router.delete("/admin/users/:id", async (request, response): Promise<void> => {
  const parsedParams = DeleteAdminUserParams.safeParse(request.params);
  if (!parsedParams.success) {
    response.status(400).json({ error: "Invalid account ID." });
    return;
  }
  const actorId = response.locals.adminId as string;

  const result = await db.transaction(async (transaction) => {
    const [target] = await transaction
      .select()
      .from(authUsersTable)
      .where(eq(authUsersTable.id, parsedParams.data.id))
      .for("update")
      .limit(1);
    if (!target) return { kind: "not_found" as const };
    if (isProtectedAccount(target, actorId)) return { kind: "protected" as const };

    // Records this person granted to others stay, credited to the admin removing them.
    await transaction.update(courseEnrollmentsTable).set({ grantedBy: actorId }).where(eq(courseEnrollmentsTable.grantedBy, target.id));
    await transaction.update(courseTeachersTable).set({ assignedBy: actorId }).where(eq(courseTeachersTable.assignedBy, target.id));
    await transaction.update(studentTeacherAssignmentsTable).set({ assignedBy: actorId }).where(eq(studentTeacherAssignmentsTable.assignedBy, target.id));
    await transaction.delete(accountInvitationsTable).where(eq(accountInvitationsTable.email, target.email));
    await transaction.delete(teacherInvitationsTable).where(eq(teacherInvitationsTable.email, target.email));
    await transaction.delete(authUsersTable).where(eq(authUsersTable.id, target.id));
    return { kind: "deleted" as const, user: target };
  });

  if (result.kind === "not_found") {
    response.status(404).json({ error: "Account not found." });
    return;
  }
  if (result.kind === "protected") {
    response.status(409).json({ error: "Your own account and addresses on the server’s admin list can’t be removed here." });
    return;
  }
  await deleteIdentity(result.user.id);
  response.json(DeleteAdminUserResponse.parse({
    message: `${result.user.fullName || result.user.email} has been removed.`,
  }));
});

router.post("/admin/assignments", async (request, response): Promise<void> => {
  const parsedBody = CreateAdminAssignmentBody.safeParse(request.body);
  if (!parsedBody.success) {
    response.status(400).json({ error: "Choose a student, a teacher and a course." });
    return;
  }
  const actorId = response.locals.adminId as string;
  const { studentId, teacherId, courseId } = parsedBody.data;

  const result = await db.transaction(async (transaction) => {
    const [student] = await transaction
      .select()
      .from(authUsersTable)
      .where(and(eq(authUsersTable.id, studentId), eq(authUsersTable.role, "student")))
      .for("update")
      .limit(1);
    if (!student) return { kind: "student_not_found" as const };
    const [teacher] = await transaction
      .select()
      .from(authUsersTable)
      .where(and(eq(authUsersTable.id, teacherId), eq(authUsersTable.role, "teacher"), isNull(authUsersTable.deactivatedAt)))
      .for("update")
      .limit(1);
    if (!teacher) return { kind: "teacher_not_found" as const };

    // Assigning implies access: give both people the course if they don't have it yet.
    if (!(await hasCourseAccess(student, courseId, "student"))) {
      // Older accounts with no saved access implicitly have Tuhfatul Atfaal; keep it once access is saved.
      const keep: CourseId[] = student.courseAccessConfiguredAt ? [] : ["tuhfatul-atfaal"];
      await transaction.insert(courseEnrollmentsTable)
        .values([...new Set<CourseId>([courseId, ...keep])].map((id) => ({ userId: student.id, courseId: id, grantedBy: actorId })))
        .onConflictDoNothing();
      await transaction.update(authUsersTable).set({ courseAccessConfiguredAt: student.courseAccessConfiguredAt ?? new Date() }).where(eq(authUsersTable.id, student.id));
    }
    if (!(await hasCourseAccess(teacher, courseId, "teacher"))) {
      // Older accounts with no saved access implicitly have Tuhfatul Atfaal; keep it once access is saved.
      const keep: CourseId[] = teacher.courseAccessConfiguredAt ? [] : ["tuhfatul-atfaal"];
      await transaction.insert(courseTeachersTable)
        .values([...new Set<CourseId>([courseId, ...keep])].map((id) => ({ userId: teacher.id, courseId: id, assignedBy: actorId })))
        .onConflictDoNothing();
      await transaction.update(authUsersTable).set({ courseAccessConfiguredAt: teacher.courseAccessConfiguredAt ?? new Date() }).where(eq(authUsersTable.id, teacher.id));
    }

    await transaction.delete(studentTeacherAssignmentsTable).where(and(
      eq(studentTeacherAssignmentsTable.studentId, student.id),
      eq(studentTeacherAssignmentsTable.courseId, courseId),
    ));
    await transaction.insert(studentTeacherAssignmentsTable).values({
      studentId: student.id,
      teacherId: teacher.id,
      courseId,
      assignedBy: actorId,
    });
    return { kind: "updated" as const, student, teacher };
  });

  if (result.kind === "student_not_found") {
    response.status(404).json({ error: "Student account not found." });
    return;
  }
  if (result.kind === "teacher_not_found") {
    response.status(404).json({ error: "Choose an active teacher account." });
    return;
  }
  const course = COURSE_CATALOG.find((entry) => entry.id === courseId);
  response.json(CreateAdminAssignmentResponse.parse({
    message: `${result.student.fullName || result.student.email} now studies ${course?.title ?? "this course"} with ${result.teacher.fullName || result.teacher.email}.`,
  }));
});

router.delete("/admin/assignments", async (request, response): Promise<void> => {
  const parsedBody = DeleteAdminAssignmentBody.safeParse(request.body);
  if (!parsedBody.success) {
    response.status(400).json({ error: "Choose a student and a course." });
    return;
  }
  await db.delete(studentTeacherAssignmentsTable).where(and(
    eq(studentTeacherAssignmentsTable.studentId, parsedBody.data.studentId),
    eq(studentTeacherAssignmentsTable.courseId, parsedBody.data.courseId),
  ));
  response.json(DeleteAdminAssignmentResponse.parse({ message: "Teacher removed for that course. The student keeps their course access." }));
});

router.put("/admin/users/:id/course-access", async (request, response): Promise<void> => {
  const parsedParams = UpdateAdminUserCourseAccessParams.safeParse(request.params);
  const parsedBody = UpdateAdminUserCourseAccessBody.safeParse(request.body);
  if (!parsedParams.success || !parsedBody.success) {
    response.status(400).json({ error: "Choose valid course assignments." });
    return;
  }

  const actor = await getAuthenticatedUser(request);
  if (!actor || actor.role !== "admin") {
    response.status(actor ? 403 : 401).json({ error: "Administrator access is required." });
    return;
  }

  const result = await db.transaction(async (transaction) => {
    const [target] = await transaction
      .select({ id: authUsersTable.id, role: authUsersTable.role })
      .from(authUsersTable)
      .where(eq(authUsersTable.id, parsedParams.data.id))
      .for("update")
      .limit(1);
    if (!target) return { kind: "not_found" as const };
    if (target.role === "admin") return { kind: "protected" as const };

    const courseIds = parsedBody.data.courseIds;
    if (target.role === "student") {
      await transaction.delete(courseEnrollmentsTable).where(eq(courseEnrollmentsTable.userId, target.id));
      if (courseIds.length) {
        await transaction.insert(courseEnrollmentsTable).values(courseIds.map((courseId) => ({
          userId: target.id,
          courseId,
          grantedBy: actor.id,
        })));
        await transaction.delete(studentTeacherAssignmentsTable).where(
          and(
            eq(studentTeacherAssignmentsTable.studentId, target.id),
            notInArray(studentTeacherAssignmentsTable.courseId, courseIds),
          ),
        );
      } else {
        await transaction.delete(studentTeacherAssignmentsTable).where(eq(studentTeacherAssignmentsTable.studentId, target.id));
      }
    } else {
      await transaction.delete(courseTeachersTable).where(eq(courseTeachersTable.userId, target.id));
      if (courseIds.length) {
        await transaction.insert(courseTeachersTable).values(courseIds.map((courseId) => ({
          userId: target.id,
          courseId,
          assignedBy: actor.id,
        })));
        await transaction.delete(studentTeacherAssignmentsTable).where(
          and(
            eq(studentTeacherAssignmentsTable.teacherId, target.id),
            notInArray(studentTeacherAssignmentsTable.courseId, courseIds),
          ),
        );
      } else {
        await transaction.delete(studentTeacherAssignmentsTable).where(eq(studentTeacherAssignmentsTable.teacherId, target.id));
      }
    }

    await transaction.update(authUsersTable)
      .set({ courseAccessConfiguredAt: new Date() })
      .where(eq(authUsersTable.id, target.id));
    return { kind: "updated" as const, courseIds };
  });

  if (result.kind === "not_found") {
    response.status(404).json({ error: "Account not found." });
    return;
  }
  if (result.kind === "protected") {
    response.status(409).json({ error: "Administrator accounts cannot be assigned course access here." });
    return;
  }
  response.json(UpdateAdminUserCourseAccessResponse.parse({ courseIds: result.courseIds }));
});

router.put("/admin/users/:id/teacher-assignments", async (request, response): Promise<void> => {
  const parsedParams = UpdateAdminUserTeacherAssignmentsParams.safeParse(request.params);
  const parsedBody = UpdateAdminUserTeacherAssignmentsBody.safeParse(request.body);
  if (!parsedParams.success || !parsedBody.success) {
    response.status(400).json({ error: "Choose valid course and teacher assignments." });
    return;
  }

  const requestedAssignments = parsedBody.data.assignments;
  if (new Set(requestedAssignments.map((assignment) => assignment.courseId)).size !== requestedAssignments.length) {
    response.status(400).json({ error: "A student can have only one teacher per course." });
    return;
  }
  const actor = await getAuthenticatedUser(request);
  if (!actor || actor.role !== "admin") {
    response.status(actor ? 403 : 401).json({ error: "Administrator access is required." });
    return;
  }

  const result = await db.transaction(async (transaction) => {
    const [student] = await transaction
      .select()
      .from(authUsersTable)
      .where(eq(authUsersTable.id, parsedParams.data.id))
      .for("update")
      .limit(1);
    if (!student) return { kind: "not_found" as const };
    if (student.role !== "student") return { kind: "wrong_role" as const };

    const validAssignments: { courseId: CourseId; teacherId: string }[] = [];
    for (const assignment of requestedAssignments) {
      if (!(await hasCourseAccess(student, assignment.courseId, "student"))) {
        return { kind: "invalid_assignment" as const };
      }
      const [teacher] = await transaction
        .select()
        .from(authUsersTable)
        .where(and(
          eq(authUsersTable.id, assignment.teacherId),
          eq(authUsersTable.role, "teacher"),
          isNull(authUsersTable.deactivatedAt),
        ))
        .limit(1);
      if (!teacher || !(await hasCourseAccess(teacher, assignment.courseId, "teacher"))) {
        return { kind: "invalid_assignment" as const };
      }
      validAssignments.push({ courseId: assignment.courseId, teacherId: teacher.id });
    }

    await transaction.delete(studentTeacherAssignmentsTable)
      .where(eq(studentTeacherAssignmentsTable.studentId, student.id));
    if (validAssignments.length) {
      await transaction.insert(studentTeacherAssignmentsTable).values(validAssignments.map((assignment) => ({
        studentId: student.id,
        courseId: assignment.courseId,
        teacherId: assignment.teacherId,
        assignedBy: actor.id,
      })));
    }
    return { kind: "updated" as const, assignments: validAssignments };
  });

  if (result.kind === "not_found") {
    response.status(404).json({ error: "Account not found." });
    return;
  }
  if (result.kind === "wrong_role") {
    response.status(409).json({ error: "Teacher assignments can only be set for a student account." });
    return;
  }
  if (result.kind === "invalid_assignment") {
    response.status(400).json({ error: "The student and teacher must both have access to each selected course." });
    return;
  }
  response.json(UpdateAdminUserTeacherAssignmentsResponse.parse({ assignments: result.assignments }));
});

router.put("/admin/users/:id/private-teacher", async (request, response): Promise<void> => {
  const parsedParams = UpdateAdminUserPrivateTeacherParams.safeParse(request.params);
  const parsedBody = UpdateAdminUserPrivateTeacherBody.safeParse(request.body);
  if (!parsedParams.success || !parsedBody.success) {
    response.status(400).json({ error: "Choose a valid private teacher." });
    return;
  }

  const administrator = await getAuthenticatedUser(request);
  if (!administrator) {
    response.status(401).json({ error: "Sign in as an administrator." });
    return;
  }
  const result = await db.transaction(async (transaction) => {
    const [student] = await transaction
      .select({ id: authUsersTable.id, role: authUsersTable.role })
      .from(authUsersTable)
      .where(eq(authUsersTable.id, parsedParams.data.id))
      .for("update")
      .limit(1);
    if (!student || student.role !== "student") return { kind: "student_not_found" as const };

    const teacherId = parsedBody.data.teacherId;
    if (teacherId === null) {
      await transaction.delete(privateStudentAssignmentsTable)
        .where(eq(privateStudentAssignmentsTable.studentId, student.id));
      return { kind: "updated" as const, assignment: null };
    }

    const [teacher] = await transaction
      .select({ id: authUsersTable.id, fullName: authUsersTable.fullName })
      .from(authUsersTable)
      .where(and(
        eq(authUsersTable.id, teacherId),
        eq(authUsersTable.role, "teacher"),
        isNull(authUsersTable.deactivatedAt),
      ))
      .limit(1);
    if (!teacher) return { kind: "teacher_not_found" as const };

    await transaction.insert(privateStudentAssignmentsTable)
      .values({ studentId: student.id, teacherId: teacher.id, assignedBy: administrator.id })
      .onConflictDoUpdate({
        target: privateStudentAssignmentsTable.studentId,
        set: { teacherId: teacher.id, assignedBy: administrator.id, assignedAt: new Date() },
      });
    return {
      kind: "updated" as const,
      assignment: { teacherId: teacher.id, teacherName: teacher.fullName },
    };
  });

  if (result.kind === "student_not_found") {
    response.status(404).json({ error: "Student account not found." });
    return;
  }
  if (result.kind === "teacher_not_found") {
    response.status(404).json({ error: "Choose an active teacher account." });
    return;
  }
  response.json(UpdateAdminUserPrivateTeacherResponse.parse(result.assignment));
});

export default router;