import { Router, type IRouter, type Request } from "express";
import { and, eq, gt, ne } from "drizzle-orm";
import {
  GetAccountInvitationQueryParams,
  GetAccountInvitationResponse,
  GetCurrentUserResponse,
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
  authTokensTable,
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
  hashPassword,
  isAdminEmail,
  isEmailVerificationBypassed,
  isTeacherEmail,
  makeOpaqueToken,
  normalizeEmail,
  revokeSession,
  verifyPassword,
} from "../lib/auth";
import { escapeHtml, getAppOrigin, sendCourseEmail } from "../lib/course-email";
import { isCourseId } from "../lib/course-catalog";

const router: IRouter = Router();
const VERIFY_TOKEN_LIFETIME_MS = 24 * 60 * 60 * 1000;
const RESET_TOKEN_LIFETIME_MS = 60 * 60 * 1000;
const INVITATION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const GENERIC_SIGNUP_NOTICE = "If this address is available, we’ll send the next step by email.";
const GENERIC_EMAIL_NOTICE = "If an account matches this address, the requested email is on its way.";

function publicUser(user: typeof authUsersTable.$inferSelect) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  };
}

function roleForAccount(email: string, invited = false, currentRole?: "student" | "teacher" | "admin") {
  if (isAdminEmail(email)) return "admin";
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
    text: `Assalāmu ʿalaykum ${fullName},\n\nConfirm your email address to open your Al-Raajih Institute course space:\n${url}\n\nThis link expires in 24 hours. If you did not create this account, you can ignore this message.`,
    html: `<p>Assalāmu ʿalaykum ${safeName},</p><p>Confirm your email address to open your Al-Raajih Institute course space.</p><p><a href="${safeUrl}">Confirm email address</a></p><p>This link expires in 24 hours. If you did not create this account, you can ignore this message.</p>`,
  };
}

function passwordResetEmail(to: string, url: string) {
  const safeUrl = escapeHtml(url);
  return {
    to,
    subject: "Reset your Al-Raajih course password",
    text: `Use this link to choose a new password for your Tuhfatul Atfaal study space:\n${url}\n\nThis link expires in one hour. If you did not request a password reset, you can ignore this message.`,
    html: `<p>Use this link to choose a new password for your Tuhfatul Atfaal study space.</p><p><a href="${safeUrl}">Choose a new password</a></p><p>This link expires in one hour. If you did not request a password reset, you can ignore this message.</p>`,
  };
}

async function sendVerificationLink(
  request: Request,
  user: typeof authUsersTable.$inferSelect,
): Promise<void> {
  const rawToken = makeOpaqueToken();
  const tokenHash = hashOpaqueToken(rawToken);
  await db.insert(authTokensTable).values({
    tokenHash,
    userId: user.id,
    purpose: "verify_email",
    expiresAt: new Date(Date.now() + VERIFY_TOKEN_LIFETIME_MS),
  });

  try {
    const link = emailLink(getAppOrigin(request), "/verify-email", rawToken);
    await sendCourseEmail(verificationEmail(user.email, user.fullName, link));
  } catch (error) {
    try {
      await db.delete(authTokensTable).where(and(
        eq(authTokensTable.tokenHash, tokenHash),
        eq(authTokensTable.userId, user.id),
        eq(authTokensTable.purpose, "verify_email"),
      ));
    } catch (cleanupError) {
      request.log.warn({ err: cleanupError }, "Could not discard an unsent verification token");
    }
    throw error;
  }

  try {
    await db.delete(authTokensTable).where(and(
      eq(authTokensTable.userId, user.id),
      eq(authTokensTable.purpose, "verify_email"),
      ne(authTokensTable.tokenHash, tokenHash),
    ));
  } catch (error) {
    request.log.warn({ err: error }, "Could not expire previous verification links");
  }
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
  const invitationToken = parsed.data.invitationToken;
  const now = new Date();
  const invited = Boolean(invitationToken);
  const emailBypass = isEmailVerificationBypassed();
  const passwordHash = await hashPassword(parsed.data.password);

  try {
    if (!invited) {
      const [existingUser] = await db
        .select()
        .from(authUsersTable)
        .where(eq(authUsersTable.email, email))
        .limit(1);

      if (existingUser) {
        const passwordMatches = await verifyPassword(parsed.data.password, existingUser.passwordHash);
        if (emailBypass && !existingUser.deactivatedAt && passwordMatches) {
          const [verifiedUser] = await db
            .update(authUsersTable)
            .set({
              emailVerifiedAt: existingUser.emailVerifiedAt ?? now,
              role: roleForAccount(existingUser.email, false, existingUser.role),
            })
            .where(eq(authUsersTable.id, existingUser.id))
            .returning();
          if (verifiedUser) {
            await db.delete(authTokensTable).where(and(
              eq(authTokensTable.userId, existingUser.id),
              eq(authTokensTable.purpose, "verify_email"),
            ));
            response.status(201).json(SignUpResponse.parse({
              message: "Your account is ready. You can sign in now.",
            }));
            return;
          }
        }
        if (!emailBypass && !existingUser.deactivatedAt && !existingUser.emailVerifiedAt && passwordMatches) {
          await sendVerificationLink(request, existingUser);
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

      const [user] = await transaction
        .insert(authUsersTable)
        .values({
          email,
          fullName,
          passwordHash,
          role: assignedRole,
          emailVerifiedAt: invitationType === "legacy_teacher" || emailBypass ? now : null,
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

    if (invitationType === "legacy_teacher") {
      response.status(201).json(SignUpResponse.parse({
        message: "Your teacher account is ready. Sign in with this email and your new password.",
      }));
      return;
    }

    if (invitationType === "account" && !emailBypass) {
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

    if (emailBypass) {
      response.status(201).json(SignUpResponse.parse({
        message: "Your account is ready. You can sign in now.",
      }));
      return;
    }

    await sendVerificationLink(request, createdUser);
    response.status(201).json(SignUpResponse.parse({ message: GENERIC_SIGNUP_NOTICE }));
  } catch (error) {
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
  let user = candidate;
  const passwordMatches = await verifyPassword(parsed.data.password, user?.passwordHash);
  if (!user || !passwordMatches) {
    response.status(401).json({ error: "Email or password is incorrect." });
    return;
  }
  if (!user.emailVerifiedAt && isEmailVerificationBypassed()) {
    const [verifiedUser] = await db
      .update(authUsersTable)
      .set({
        emailVerifiedAt: new Date(),
        role: roleForAccount(user.email, false, user.role),
      })
      .where(eq(authUsersTable.id, user.id))
      .returning();
    if (!verifiedUser) {
      response.status(503).json({ error: "This account could not be activated. Please try again." });
      return;
    }
    await db.delete(authTokensTable).where(and(
      eq(authTokensTable.userId, user.id),
      eq(authTokensTable.purpose, "verify_email"),
    ));
    user = verifiedUser;
  } else if (!user.emailVerifiedAt) {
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

  const tokenHash = hashOpaqueToken(parsed.data.token);
  const now = new Date();
  const user = await db.transaction(async (transaction) => {
    const [token] = await transaction
      .delete(authTokensTable)
      .where(and(
        eq(authTokensTable.tokenHash, tokenHash),
        eq(authTokensTable.purpose, "verify_email"),
        gt(authTokensTable.expiresAt, now),
      ))
      .returning({ userId: authTokensTable.userId });
    if (!token) return null;

    const [candidate] = await transaction
      .select({ email: authUsersTable.email })
      .from(authUsersTable)
      .where(eq(authUsersTable.id, token.userId))
      .limit(1);
    const [updatedUser] = await transaction
      .update(authUsersTable)
      .set({
        emailVerifiedAt: now,
        role: candidate && isAdminEmail(candidate.email)
          ? "admin"
          : candidate && isTeacherEmail(candidate.email)
            ? "teacher"
            : "student",
      })
      .where(eq(authUsersTable.id, token.userId))
      .returning();
    return updatedUser ?? null;
  });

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
      const [verifiedUser] = await db
        .update(authUsersTable)
        .set({
          emailVerifiedAt: new Date(),
          role: roleForAccount(user.email, false, user.role),
        })
        .where(eq(authUsersTable.id, user.id))
        .returning();
      if (verifiedUser) {
        await db.delete(authTokensTable).where(and(
          eq(authTokensTable.userId, user.id),
          eq(authTokensTable.purpose, "verify_email"),
        ));
      }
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
    const rawToken = makeOpaqueToken();
    const now = new Date();
    await db.transaction(async (transaction) => {
      await transaction.delete(authTokensTable).where(and(
        eq(authTokensTable.userId, user.id),
        eq(authTokensTable.purpose, "reset_password"),
      ));
      await transaction.insert(authTokensTable).values({
        tokenHash: hashOpaqueToken(rawToken),
        userId: user.id,
        purpose: "reset_password",
        expiresAt: new Date(now.getTime() + RESET_TOKEN_LIFETIME_MS),
      });
    });
    try {
      const link = emailLink(getAppOrigin(request), "/reset-password", rawToken);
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

  const passwordHash = await hashPassword(parsed.data.password);
  const now = new Date();
  const reset = await db.transaction(async (transaction) => {
    const [token] = await transaction
      .delete(authTokensTable)
      .where(and(
        eq(authTokensTable.tokenHash, hashOpaqueToken(parsed.data.token)),
        eq(authTokensTable.purpose, "reset_password"),
        gt(authTokensTable.expiresAt, now),
      ))
      .returning({ userId: authTokensTable.userId });
    if (!token) return false;

    await transaction
      .update(authUsersTable)
      .set({ passwordHash })
      .where(eq(authUsersTable.id, token.userId));
    await transaction.delete(authSessionsTable).where(eq(authSessionsTable.userId, token.userId));
    return true;
  });

  if (!reset) {
    response.status(400).json({ error: "This password reset link is invalid or has expired." });
    return;
  }
  response.json(ResetPasswordResponse.parse({
    message: "Your password has been changed. Sign in with your new password.",
  }));
});

export default router;