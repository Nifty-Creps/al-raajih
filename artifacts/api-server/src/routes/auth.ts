import { Router, type IRouter, type Request } from "express";
import { and, eq, gt } from "drizzle-orm";
import {
  GetAccountInvitationQueryParams,
  GetAccountInvitationResponse,
  ChangePasswordBody,
  ChangePasswordResponse,
  GetCurrentUserResponse,
  UpdateCurrentUserBody,
  UpdateCurrentUserResponse,
  RequestPasswordResetBody,
  RequestPasswordResetResponse,
  ResetPasswordBody,
  ResetPasswordResponse,
  ResendVerificationBody,
  ResendVerificationResponse,
  SignInBody,
  SignInResponse,
  SignUpBody,
  SignUpResponse,
  VerifyEmailBody,
  VerifyEmailResponse,
} from "@workspace/api-zod";
import {
  accountInvitationsTable,
  authUsersTable,
  authSessionsTable,
  courseEnrollmentsTable,
  courseTeachersTable,
  db,
  teacherInvitationsTable,
} from "@workspace/db";
import { authRateLimit } from "../middlewares/authRateLimit";
import {
  createSession,
  getAuthenticatedUser,
  hashOpaqueToken,
  isAdminEmail,
  isEmailVerificationBypassed,
  isTeacherEmail,
  normalizeEmail,
  revokeSession,
} from "../lib/auth";
import {
  checkPassword,
  checkPasswordForMissingAccount,
  consumeEmailToken,
  createEmailToken,
  createIdentity,
  deleteIdentity,
  IdentityExistsError,
  migrateLegacyIdentity,
  setIdentityPassword,
} from "../lib/identity";
import { supabaseAdmin } from "../lib/supabase";
import { escapeHtml, getAppOrigin, sendCourseEmail } from "../lib/course-email";
import { isCourseId } from "../lib/course-catalog";

const router: IRouter = Router();
const GENERIC_SIGNUP_NOTICE = "If this address is available, we’ll send the next step by email.";
const GENERIC_EMAIL_NOTICE = "If an account matches this address, the requested email is on its way.";

type LocalUser = typeof authUsersTable.$inferSelect;

function publicUser(user: LocalUser) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  };
}

function roleForAccount(email: string, invited = false, currentRole?: "student" | "teacher" | "admin") {
  if (isAdminEmail(email) || currentRole === "admin") return "admin";
  if (invited || isTeacherEmail(email) || currentRole === "teacher") return "teacher";
  return "student";
}

function emailLink(origin: string, path: string, token: string): string {
  const link = new URL(path, origin);
  link.searchParams.set("token", token);
  return link.toString();
}

function verificationEmail(to: string, fullName: string, url: string) {
  const safeName = escapeHtml(fullName);
  const safeUrl = escapeHtml(url);
  return {
    to,
    subject: "Confirm your Al-Raajih Institute account",
    text: `Assalāmu ʿalaykum ${fullName},\n\nConfirm your email address to open your Al-Raajih Institute course space:\n${url}\n\nThis link expires in one hour. If you did not create this account, you can ignore this message.`,
    html: `<p>Assalāmu ʿalaykum ${safeName},</p><p>Confirm your email address to open your Al-Raajih Institute course space.</p><p><a href="${safeUrl}">Confirm email address</a></p><p>This link expires in one hour. If you did not create this account, you can ignore this message.</p>`,
  };
}

function passwordResetEmail(to: string, url: string) {
  const safeUrl = escapeHtml(url);
  return {
    to,
    subject: "Reset your Al-Raajih course password",
    text: `Use this link to choose a new password for your Al-Raajih Institute account:\n${url}\n\nThis link expires in one hour. If you did not request a password reset, you can ignore this message.`,
    html: `<p>Use this link to choose a new password for your Al-Raajih Institute account.</p><p><a href="${safeUrl}">Choose a new password</a></p><p>This link expires in one hour. If you did not request a password reset, you can ignore this message.</p>`,
  };
}

async function sendVerificationLink(request: Request, user: LocalUser): Promise<void> {
  if (user.passwordHash) await migrateLegacyIdentity(user);
  const token = await createEmailToken(user.email, "verify");
  const link = emailLink(getAppOrigin(request), "/auth/verify-email", token);
  await sendCourseEmail(verificationEmail(user.email, user.fullName, link));
}

/** Marks the address confirmed in Supabase and in auth_users (development bypass). */
async function confirmWithoutEmail(user: LocalUser): Promise<LocalUser | null> {
  if (user.passwordHash) await migrateLegacyIdentity(user);
  await supabaseAdmin().auth.admin.updateUserById(user.id, { email_confirm: true });
  const [verifiedUser] = await db
    .update(authUsersTable)
    .set({
      emailVerifiedAt: user.emailVerifiedAt ?? new Date(),
      role: roleForAccount(user.email, false, user.role),
    })
    .where(eq(authUsersTable.id, user.id))
    .returning();
  return verifiedUser ?? null;
}

class AuthFlowError extends Error {
  constructor(readonly code: "invalid_invitation" | "account_exists") {
    super(code);
  }
}

router.get("/auth/me", async (request, response): Promise<void> => {
  response.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access the course." });
    return;
  }
  response.json(GetCurrentUserResponse.parse(user));
});

router.patch("/auth/me", async (request, response): Promise<void> => {
  response.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access the course." });
    return;
  }
  const parsed = UpdateCurrentUserBody.safeParse(request.body);
  const fullName = parsed.success ? parsed.data.fullName.trim() : "";
  if (!fullName) {
    response.status(400).json({ error: "Enter your name." });
    return;
  }
  await db.update(authUsersTable).set({ fullName }).where(eq(authUsersTable.id, user.id));
  await supabaseAdmin().auth.admin.updateUserById(user.id, { user_metadata: { full_name: fullName } }).catch(() => undefined);
  response.json(UpdateCurrentUserResponse.parse({ ...user, fullName }));
});

router.post("/auth/change-password", authRateLimit, async (request, response): Promise<void> => {
  const sessionUser = await getAuthenticatedUser(request);
  if (!sessionUser) {
    response.status(401).json({ error: "Sign in to access the course." });
    return;
  }
  const parsed = ChangePasswordBody.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: "Your new password needs at least 8 characters." });
    return;
  }
  const [user] = await db.select().from(authUsersTable).where(eq(authUsersTable.id, sessionUser.id)).limit(1);
  if (!user) {
    response.status(401).json({ error: "Sign in to access the course." });
    return;
  }
  try {
    const check = await checkPassword(user, parsed.data.currentPassword);
    if (check === "invalid") {
      response.status(400).json({ error: "Your current password isn’t right." });
      return;
    }
    await setIdentityPassword(user.id, parsed.data.newPassword);
  } catch (error) {
    request.log.warn({ err: error }, "Password change failed");
    response.status(503).json({ error: "Your password couldn’t be changed right now. Please try again." });
    return;
  }
  response.json(ChangePasswordResponse.parse({ message: "Your password has been changed." }));
});

router.get("/auth/invitation", async (request, response): Promise<void> => {
  const parsed = GetAccountInvitationQueryParams.safeParse(request.query);
  if (!parsed.success) {
    response.status(404).json({ error: "This invitation is invalid or has expired." });
    return;
  }

  const tokenHash = hashOpaqueToken(parsed.data.token);
  const [accountInvitation] = await db
    .select({
      email: accountInvitationsTable.email,
      role: accountInvitationsTable.role,
      courseIds: accountInvitationsTable.courseIds,
    })
    .from(accountInvitationsTable)
    .where(and(
      eq(accountInvitationsTable.tokenHash, tokenHash),
      gt(accountInvitationsTable.expiresAt, new Date()),
    ))
    .limit(1);

  if (accountInvitation) {
    const role = accountInvitation.role === "student" || accountInvitation.role === "teacher"
      ? accountInvitation.role
      : null;
    const courseIds = accountInvitation.courseIds.filter(isCourseId);
    if (!role || (role === "teacher" && !courseIds.length)) {
      response.status(404).json({ error: "This invitation is invalid or has expired." });
      return;
    }
    response.json(GetAccountInvitationResponse.parse({ email: accountInvitation.email, role, courseIds }));
    return;
  }

  const [teacherInvitation] = await db
    .select({ email: teacherInvitationsTable.email })
    .from(teacherInvitationsTable)
    .where(and(
      eq(teacherInvitationsTable.tokenHash, tokenHash),
      gt(teacherInvitationsTable.expiresAt, new Date()),
    ))
    .limit(1);
  if (!teacherInvitation) {
    response.status(404).json({ error: "This invitation is invalid or has expired." });
    return;
  }
  response.json(GetAccountInvitationResponse.parse({
    email: teacherInvitation.email,
    role: "teacher",
    courseIds: ["tuhfatul-atfaal"],
  }));
});

router.post("/auth/sign-up", authRateLimit, async (request, response): Promise<void> => {
  const parsed = SignUpBody.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: "Enter your name, a valid email address, and a password of at least 10 characters." });
    return;
  }

  const email = normalizeEmail(parsed.data.email);
  const fullName = parsed.data.fullName.trim();
  const password = parsed.data.password;
  const invitationToken = parsed.data.invitationToken;
  const now = new Date();
  const invited = Boolean(invitationToken);
  const emailBypass = isEmailVerificationBypassed();
  let createdIdentityId: string | null = null;

  try {
    if (!invited) {
      const [existingUser] = await db
        .select()
        .from(authUsersTable)
        .where(eq(authUsersTable.email, email))
        .limit(1);

      if (existingUser) {
        if (!existingUser.deactivatedAt && !existingUser.emailVerifiedAt) {
          const check = await checkPassword(existingUser, password);
          if (check !== "invalid" && emailBypass) {
            await confirmWithoutEmail(existingUser);
            response.status(201).json(SignUpResponse.parse({ message: "Your account is ready. You can sign in now." }));
            return;
          }
          if (check !== "invalid") await sendVerificationLink(request, existingUser);
        }
        response.status(201).json(SignUpResponse.parse({ message: GENERIC_SIGNUP_NOTICE }));
        return;
      }
    }

    const { user: createdUser, invitationType } = await db.transaction(async (transaction) => {
      let invitationType: "none" | "account" | "legacy_teacher" = "none";
      let assignedRole: "student" | "teacher" | "admin" = roleForAccount(email);
      let assignedCourseIds: string[] = [];
      let assignedBy: string | null = null;

      if (invitationToken) {
        const [accountInvitation] = await transaction
          .delete(accountInvitationsTable)
          .where(and(
            eq(accountInvitationsTable.tokenHash, hashOpaqueToken(invitationToken)),
            eq(accountInvitationsTable.email, email),
            gt(accountInvitationsTable.expiresAt, now),
          ))
          .returning();

        if (accountInvitation) {
          if (accountInvitation.role !== "student" && accountInvitation.role !== "teacher") {
            throw new AuthFlowError("invalid_invitation");
          }
          assignedCourseIds = accountInvitation.courseIds.filter(isCourseId);
          if (
            (accountInvitation.role === "teacher" && !assignedCourseIds.length)
            || assignedCourseIds.length !== accountInvitation.courseIds.length
          ) {
            throw new AuthFlowError("invalid_invitation");
          }
          assignedRole = accountInvitation.role;
          assignedBy = accountInvitation.invitedBy;
          invitationType = "account";
        } else {
          const [claimedInvitation] = await transaction
            .delete(teacherInvitationsTable)
            .where(and(
              eq(teacherInvitationsTable.tokenHash, hashOpaqueToken(invitationToken)),
              eq(teacherInvitationsTable.email, email),
              gt(teacherInvitationsTable.expiresAt, now),
            ))
            .returning({ email: teacherInvitationsTable.email });
          if (!claimedInvitation) throw new AuthFlowError("invalid_invitation");
          invitationType = "legacy_teacher";
          assignedRole = roleForAccount(email, true);
        }
      }

      const [alreadyLocal] = await transaction
        .select({ id: authUsersTable.id })
        .from(authUsersTable)
        .where(eq(authUsersTable.email, email))
        .limit(1);
      if (alreadyLocal) throw new AuthFlowError("account_exists");

      const confirmed = invitationType === "legacy_teacher" || emailBypass;
      try {
        createdIdentityId = await createIdentity({ email, password, fullName, confirmed });
      } catch (error) {
        if (error instanceof IdentityExistsError) throw new AuthFlowError("account_exists");
        throw error;
      }

      const [user] = await transaction
        .insert(authUsersTable)
        .values({
          id: createdIdentityId,
          email,
          fullName,
          passwordHash: null,
          role: assignedRole,
          emailVerifiedAt: confirmed ? now : null,
          courseAccessConfiguredAt: invitationType === "account" ? now : null,
        })
        .onConflictDoNothing({ target: authUsersTable.email })
        .returning();
      if (!user) throw new AuthFlowError("account_exists");
      if (invitationType === "account" && assignedBy) {
        if (assignedRole === "student") {
          await transaction.insert(courseEnrollmentsTable).values(
            assignedCourseIds.map((courseId) => ({ userId: user.id, courseId, grantedBy: assignedBy })),
          );
        } else if (assignedRole === "teacher") {
          await transaction.insert(courseTeachersTable).values(
            assignedCourseIds.map((courseId) => ({ userId: user.id, courseId, assignedBy })),
          );
        }
      }
      return { user, invitationType };
    });
    createdIdentityId = null; // saved: keep it

    if (invitationType === "legacy_teacher") {
      response.status(201).json(SignUpResponse.parse({
        message: "Your teacher account is ready. Sign in with this email and your new password.",
      }));
      return;
    }

    if (emailBypass) {
      response.status(201).json(SignUpResponse.parse({
        message: "Your account is ready. You can sign in now.",
      }));
      return;
    }

    if (invitationType === "account") {
      try {
        await sendVerificationLink(request, createdUser);
      } catch (error) {
        request.log.warn({ err: error }, "Account invitation was accepted but verification email could not be sent");
        response.status(503).json({
          error: "Your account was created, but the verification email could not be sent. Request a fresh verification link to continue.",
        });
        return;
      }
      response.status(201).json(SignUpResponse.parse({
        message: "Your account is set up. Check your email to verify your address before signing in.",
      }));
      return;
    }

    await sendVerificationLink(request, createdUser);
    response.status(201).json(SignUpResponse.parse({ message: GENERIC_SIGNUP_NOTICE }));
  } catch (error) {
    if (createdIdentityId) await deleteIdentity(createdIdentityId);
    if (error instanceof AuthFlowError) {
      if (error.code === "invalid_invitation") {
        response.status(400).json({ error: "This invitation is invalid, expired, or addressed to a different email." });
        return;
      }
      if (invited) {
        response.status(409).json({ error: "This email already has an account. Sign in, or ask an administrator to update its course access." });
        return;
      }
      response.status(201).json(SignUpResponse.parse({ message: GENERIC_SIGNUP_NOTICE }));
      return;
    }
    request.log.warn({ err: error }, "Course sign-up could not be completed");
    response.status(503).json({ error: "Your account could not be set up right now. Please try again." });
  }
});

router.post("/auth/sign-in", authRateLimit, async (request, response): Promise<void> => {
  const parsed = SignInBody.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: "Enter a valid email address and password." });
    return;
  }

  const email = normalizeEmail(parsed.data.email);
  const [candidate] = await db.select().from(authUsersTable).where(eq(authUsersTable.email, email)).limit(1);
  if (!candidate) {
    await checkPasswordForMissingAccount(parsed.data.password);
    response.status(401).json({ error: "Email or password is incorrect." });
    return;
  }

  let user: LocalUser = candidate;
  let check: Awaited<ReturnType<typeof checkPassword>>;
  try {
    check = await checkPassword(user, parsed.data.password);
  } catch (error) {
    request.log.warn({ err: error }, "Password check failed");
    response.status(503).json({ error: "Sign-in is unavailable right now. Please try again." });
    return;
  }
  if (check === "invalid") {
    response.status(401).json({ error: "Email or password is incorrect." });
    return;
  }

  if (!user.emailVerifiedAt && isEmailVerificationBypassed()) {
    const verifiedUser = await confirmWithoutEmail(user);
    if (!verifiedUser) {
      response.status(503).json({ error: "This account could not be activated. Please try again." });
      return;
    }
    user = verifiedUser;
  } else if (!user.emailVerifiedAt || check === "unconfirmed") {
    response.status(403).json({ error: "Please verify your email before signing in. You can request a new link below." });
    return;
  }
  if (user.deactivatedAt) {
    response.status(403).json({ error: "This account is inactive. Contact the course administrator." });
    return;
  }

  if (isAdminEmail(user.email) && user.role !== "admin") {
    const [promotedUser] = await db
      .update(authUsersTable)
      .set({ role: "admin" })
      .where(eq(authUsersTable.id, user.id))
      .returning();
    user = promotedUser ?? user;
  }

  await createSession(user.id, response, request);
  response.setHeader("Cache-Control", "no-store");
  response.json(SignInResponse.parse(publicUser(user)));
});

router.post("/auth/sign-out", async (request, response): Promise<void> => {
  await revokeSession(request, response);
  response.status(204).end();
});

router.post("/auth/verify-email", authRateLimit, async (request, response): Promise<void> => {
  const parsed = VerifyEmailBody.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: "This verification link is invalid or has expired." });
    return;
  }

  let userId: string | null = null;
  try {
    userId = await consumeEmailToken(parsed.data.token, "verify");
  } catch (error) {
    request.log.warn({ err: error }, "Could not check a verification link");
  }
  const [candidate] = userId
    ? await db.select().from(authUsersTable).where(eq(authUsersTable.id, userId)).limit(1)
    : [];
  if (!candidate || candidate.deactivatedAt) {
    response.status(400).json({ error: "This verification link is invalid or has expired." });
    return;
  }

  const [user] = await db
    .update(authUsersTable)
    .set({
      emailVerifiedAt: candidate.emailVerifiedAt ?? new Date(),
      role: roleForAccount(candidate.email, false, candidate.role),
    })
    .where(eq(authUsersTable.id, candidate.id))
    .returning();
  if (!user) {
    response.status(400).json({ error: "This verification link is invalid or has expired." });
    return;
  }

  await createSession(user.id, response, request);
  response.setHeader("Cache-Control", "no-store");
  response.json(VerifyEmailResponse.parse(publicUser(user)));
});

router.post("/auth/resend-verification", authRateLimit, async (request, response): Promise<void> => {
  const parsed = ResendVerificationBody.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: "Enter a valid email address." });
    return;
  }

  const email = normalizeEmail(parsed.data.email);
  const [user] = await db
    .select()
    .from(authUsersTable)
    .where(eq(authUsersTable.email, email))
    .limit(1);

  if (user && !user.deactivatedAt && !user.emailVerifiedAt) {
    if (isEmailVerificationBypassed()) {
      await confirmWithoutEmail(user);
      response.status(202).json(ResendVerificationResponse.parse({
        message: "Email verification is disabled in development. You can sign in now.",
      }));
      return;
    }
    try {
      await sendVerificationLink(request, user);
    } catch (error) {
      request.log.warn({ err: error }, "Could not resend course email verification");
      response.status(503).json({ error: "Email could not be sent right now. Please try again." });
      return;
    }
  }

  response.status(202).json(ResendVerificationResponse.parse({ message: GENERIC_EMAIL_NOTICE }));
});

router.post("/auth/forgot-password", authRateLimit, async (request, response): Promise<void> => {
  const parsed = RequestPasswordResetBody.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: "Enter a valid email address." });
    return;
  }

  const email = normalizeEmail(parsed.data.email);
  const [user] = await db
    .select()
    .from(authUsersTable)
    .where(eq(authUsersTable.email, email))
    .limit(1);

  if (user?.emailVerifiedAt && !user.deactivatedAt) {
    try {
      if (user.passwordHash) await migrateLegacyIdentity(user);
      const token = await createEmailToken(email, "reset");
      const link = emailLink(getAppOrigin(request), "/auth/reset-password", token);
      await sendCourseEmail(passwordResetEmail(email, link));
    } catch (error) {
      request.log.warn({ err: error }, "Could not send course password reset email");
      response.status(503).json({ error: "Email could not be sent right now. Please try again." });
      return;
    }
  }

  response.status(202).json(RequestPasswordResetResponse.parse({ message: GENERIC_EMAIL_NOTICE }));
});

router.post("/auth/reset-password", authRateLimit, async (request, response): Promise<void> => {
  const parsed = ResetPasswordBody.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: "Choose a password with at least 10 characters." });
    return;
  }

  let userId: string | null = null;
  try {
    userId = await consumeEmailToken(parsed.data.token, "reset");
    if (userId) {
      await setIdentityPassword(userId, parsed.data.password);
      await db.delete(authSessionsTable).where(eq(authSessionsTable.userId, userId));
    }
  } catch (error) {
    request.log.warn({ err: error }, "Could not reset a password");
    response.status(503).json({ error: "Your password could not be changed right now. Please try again." });
    return;
  }

  if (!userId) {
    response.status(400).json({ error: "This password reset link is invalid or has expired." });
    return;
  }
  response.json(ResetPasswordResponse.parse({
    message: "Your password has been changed. Sign in with your new password.",
  }));
});

export default router;
