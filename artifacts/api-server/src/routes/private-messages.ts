import { Router, type IRouter, type Request, type Response } from "express";
import { and, asc, count, desc, eq, gt, inArray, isNull, ne, or } from "drizzle-orm";
import {
  CreatePrivateLessonConversationBody,
  CreatePrivateLessonConversationResponse,
  ListPrivateLessonConversationMessagesParams,
  ListPrivateLessonConversationMessagesResponse,
  ListPrivateLessonConversationsResponse,
  ListPrivateLessonMessageParticipantsResponse,
  MarkPrivateLessonConversationReadParams,
  MarkPrivateLessonConversationReadResponse,
  SendPrivateLessonMessageBody,
  SendPrivateLessonMessageParams,
  SendPrivateLessonMessageResponse,
} from "@workspace/api-zod";
import {
  authUsersTable,
  db,
  privateLessonConversationsTable,
  privateLessonMessagesTable,
  privateStudentAssignmentsTable,
} from "@workspace/db";
import { getAuthenticatedUser } from "../lib/auth";

const router: IRouter = Router();

router.use((_request, response, next): void => {
  response.setHeader("Cache-Control", "no-store");
  next();
});

type AuthenticatedUser = NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>>;
type PrivateRole = "student" | "teacher";
type Participant = { id: string; fullName: string; role: PrivateRole };

function roleAllowed(user: AuthenticatedUser): user is AuthenticatedUser & { role: PrivateRole } {
  return user.role === "student" || user.role === "teacher";
}

async function getCurrentAssignment(studentId: string) {
  const [assignment] = await db
    .select({
      studentId: privateStudentAssignmentsTable.studentId,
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
  return assignment ?? null;
}

async function getEligibleParticipants(user: AuthenticatedUser): Promise<Participant[] | null> {
  if (user.role === "student") {
    const assignment = await getCurrentAssignment(user.id);
    return assignment
      ? [{ id: assignment.teacherId, fullName: assignment.teacherName, role: "teacher" }]
      : [];
  }
  if (user.role !== "teacher") return null;

  const rows = await db
    .select({
      id: authUsersTable.id,
      fullName: authUsersTable.fullName,
    })
    .from(privateStudentAssignmentsTable)
    .innerJoin(authUsersTable, eq(authUsersTable.id, privateStudentAssignmentsTable.studentId))
    .where(and(
      eq(privateStudentAssignmentsTable.teacherId, user.id),
      eq(authUsersTable.role, "student"),
      isNull(authUsersTable.deactivatedAt),
    ))
    .orderBy(asc(authUsersTable.fullName));
  return rows.map((row) => ({ ...row, role: "student" }));
}

async function currentConversationAssignments(user: AuthenticatedUser) {
  if (user.role === "student") {
    const assignment = await getCurrentAssignment(user.id);
    return assignment ? [{ studentId: user.id, teacherId: assignment.teacherId }] : [];
  }
  if (user.role !== "teacher") return [];
  return db
    .select({
      studentId: privateStudentAssignmentsTable.studentId,
      teacherId: privateStudentAssignmentsTable.teacherId,
    })
    .from(privateStudentAssignmentsTable)
    .innerJoin(authUsersTable, eq(authUsersTable.id, privateStudentAssignmentsTable.studentId))
    .where(and(
      eq(privateStudentAssignmentsTable.teacherId, user.id),
      eq(authUsersTable.role, "student"),
      isNull(authUsersTable.deactivatedAt),
    ));
}

async function authorizeConversation(user: AuthenticatedUser, conversationId: string) {
  const [conversation] = await db
    .select()
    .from(privateLessonConversationsTable)
    .where(eq(privateLessonConversationsTable.id, conversationId))
    .limit(1);
  if (!conversation) return { status: "not-found" as const };
  if (!roleAllowed(user)) return { status: "forbidden" as const };

  const isStudent = user.role === "student" && conversation.studentId === user.id;
  const isTeacher = user.role === "teacher" && conversation.teacherId === user.id;
  if (!isStudent && !isTeacher) return { status: "forbidden" as const };
  const [assignment] = await db
    .select({ studentId: privateStudentAssignmentsTable.studentId })
    .from(privateStudentAssignmentsTable)
    .innerJoin(authUsersTable, eq(authUsersTable.id, privateStudentAssignmentsTable.studentId))
    .where(and(
      eq(privateStudentAssignmentsTable.studentId, conversation.studentId),
      eq(privateStudentAssignmentsTable.teacherId, conversation.teacherId),
      eq(authUsersTable.role, "student"),
      isNull(authUsersTable.deactivatedAt),
    ))
    .limit(1);
  if (!assignment) return { status: "forbidden" as const };
  return { status: "ok" as const, conversation, isStudent };
}

function parseConversationId(raw: string | string[] | undefined): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
    ? value
    : null;
}

function reportAuthorizationError(
  response: Response,
  status: "not-found" | "forbidden",
): void {
  if (status === "not-found") response.status(404).json({ error: "Private conversation not found." });
  else response.status(403).json({ error: "This private conversation is not available to your account." });
}

async function getConversationOutput(conversationId: string, user: AuthenticatedUser) {
  const [conversation] = await db
    .select()
    .from(privateLessonConversationsTable)
    .where(eq(privateLessonConversationsTable.id, conversationId))
    .limit(1);
  if (!conversation) return null;
  const isStudent = user.id === conversation.studentId;
  const peerId = isStudent ? conversation.teacherId : conversation.studentId;
  const [participant] = await db
    .select({ id: authUsersTable.id, fullName: authUsersTable.fullName, role: authUsersTable.role })
    .from(authUsersTable)
    .where(and(eq(authUsersTable.id, peerId), isNull(authUsersTable.deactivatedAt)))
    .limit(1);
  if (!participant || (participant.role !== "student" && participant.role !== "teacher")) return null;

  const [latest] = await db
    .select({
      id: privateLessonMessagesTable.id,
      senderId: privateLessonMessagesTable.senderId,
      body: privateLessonMessagesTable.body,
      createdAt: privateLessonMessagesTable.createdAt,
    })
    .from(privateLessonMessagesTable)
    .where(eq(privateLessonMessagesTable.conversationId, conversationId))
    .orderBy(desc(privateLessonMessagesTable.createdAt), desc(privateLessonMessagesTable.id))
    .limit(1);
  const readAt = isStudent ? conversation.studentReadAt : conversation.teacherReadAt;
  const unreadWhere = and(
    eq(privateLessonMessagesTable.conversationId, conversationId),
    ne(privateLessonMessagesTable.senderId, user.id),
    ...(readAt ? [gt(privateLessonMessagesTable.createdAt, readAt)] : []),
  );
  const [unread] = await db
    .select({ value: count() })
    .from(privateLessonMessagesTable)
    .where(unreadWhere);

  return {
    id: conversation.id,
    participant: { id: participant.id, fullName: participant.fullName, role: participant.role },
    latestMessage: latest
      ? { id: latest.id, senderId: latest.senderId, body: latest.body, createdAt: latest.createdAt.toISOString() }
      : null,
    unreadCount: Number(unread?.value ?? 0),
  };
}

async function listConversationOutputs(user: AuthenticatedUser) {
  if (!roleAllowed(user)) return null;
  const assignments = await currentConversationAssignments(user);
  if (!assignments.length) return [];

  const conversationRows = user.role === "student"
    ? await db
      .select()
      .from(privateLessonConversationsTable)
      .where(and(
        eq(privateLessonConversationsTable.studentId, user.id),
        eq(privateLessonConversationsTable.teacherId, assignments[0].teacherId),
      ))
    : await db
      .select()
      .from(privateLessonConversationsTable)
      .where(and(
        eq(privateLessonConversationsTable.teacherId, user.id),
        inArray(privateLessonConversationsTable.studentId, assignments.map((item) => item.studentId)),
      ));

  const outputs = await Promise.all(conversationRows.map((conversation) => getConversationOutput(conversation.id, user)));
  return outputs.filter((conversation): conversation is NonNullable<typeof conversation> => conversation !== null);
}

router.get("/private-lessons/participants", async (request, response): Promise<void> => {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access private-lesson messages." });
    return;
  }
  const participants = await getEligibleParticipants(user);
  if (!participants) {
    response.status(403).json({ error: "A private-lesson assignment is required." });
    return;
  }
  response.json(ListPrivateLessonMessageParticipantsResponse.parse(participants));
});

router.get("/private-lessons/conversations", async (request, response): Promise<void> => {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access private-lesson messages." });
    return;
  }
  const conversations = await listConversationOutputs(user);
  if (!conversations) {
    response.status(403).json({ error: "A private-lesson assignment is required." });
    return;
  }
  response.json(ListPrivateLessonConversationsResponse.parse(conversations));
});

router.post("/private-lessons/conversations", async (request, response): Promise<void> => {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access private-lesson messages." });
    return;
  }
  if (!roleAllowed(user)) {
    response.status(403).json({ error: "A private-lesson assignment is required." });
    return;
  }
  const body = CreatePrivateLessonConversationBody.safeParse(request.body);
  if (!body.success) {
    response.status(400).json({ error: "Choose a valid assigned student." });
    return;
  }

  let studentId: string;
  let teacherId: string;
  if (user.role === "student") {
    const assignment = await getCurrentAssignment(user.id);
    if (!assignment) {
      response.status(403).json({ error: "A private teacher has not been assigned yet." });
      return;
    }
    studentId = user.id;
    teacherId = assignment.teacherId;
  } else {
    const student = body.data.participantId;
    if (!student || !(await studentIsAssigned(request, user, student))) {
      response.status(403).json({ error: "This student is not assigned to your private lessons." });
      return;
    }
    studentId = student;
    teacherId = user.id;
  }

  const [conversation] = await db
    .insert(privateLessonConversationsTable)
    .values({ studentId, teacherId })
    .onConflictDoUpdate({
      target: [privateLessonConversationsTable.studentId, privateLessonConversationsTable.teacherId],
      set: { updatedAt: new Date() },
    })
    .returning({ id: privateLessonConversationsTable.id });
  const result = await getConversationOutput(conversation.id, user);
  if (!result) {
    response.status(404).json({ error: "The assigned participant is not available." });
    return;
  }
  response.status(201).json(CreatePrivateLessonConversationResponse.parse(result));
});

async function studentIsAssigned(request: Request, user: AuthenticatedUser, studentId: string): Promise<boolean> {
  const [assignment] = await db
    .select({ studentId: privateStudentAssignmentsTable.studentId })
    .from(privateStudentAssignmentsTable)
    .innerJoin(authUsersTable, eq(authUsersTable.id, privateStudentAssignmentsTable.studentId))
    .where(and(
      eq(privateStudentAssignmentsTable.studentId, studentId),
      eq(privateStudentAssignmentsTable.teacherId, user.id),
      eq(authUsersTable.role, "student"),
      isNull(authUsersTable.deactivatedAt),
    ))
    .limit(1);
  return Boolean(assignment);
}

async function loadAuthorizedConversation(request: Request, response: Response, user: AuthenticatedUser, rawId: string | string[] | undefined) {
  const id = parseConversationId(rawId);
  if (!id) {
    response.status(400).json({ error: "Invalid private conversation ID." });
    return null;
  }
  const authorized = await authorizeConversation(user, id);
  if (authorized.status !== "ok") {
    reportAuthorizationError(response, authorized.status);
    return null;
  }
  return { id, ...authorized };
}

router.get("/private-lessons/conversations/:conversationId/messages", async (request, response): Promise<void> => {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access private-lesson messages." });
    return;
  }
  const params = ListPrivateLessonConversationMessagesParams.safeParse(request.params);
  if (!params.success) {
    response.status(400).json({ error: "Invalid private conversation ID." });
    return;
  }
  const access = await authorizeConversation(user, params.data.conversationId);
  if (access.status !== "ok") {
    reportAuthorizationError(response, access.status);
    return;
  }
  const rows = await db
    .select({
      id: privateLessonMessagesTable.id,
      conversationId: privateLessonMessagesTable.conversationId,
      body: privateLessonMessagesTable.body,
      senderId: authUsersTable.id,
      senderName: authUsersTable.fullName,
      senderRole: authUsersTable.role,
      createdAt: privateLessonMessagesTable.createdAt,
    })
    .from(privateLessonMessagesTable)
    .innerJoin(authUsersTable, eq(authUsersTable.id, privateLessonMessagesTable.senderId))
    .where(eq(privateLessonMessagesTable.conversationId, params.data.conversationId))
    .orderBy(asc(privateLessonMessagesTable.createdAt), asc(privateLessonMessagesTable.id));
  const messages = rows.map((row) => ({
    id: row.id,
    conversationId: row.conversationId,
    body: row.body,
    sender: { id: row.senderId, fullName: row.senderName, role: row.senderRole },
    createdAt: row.createdAt.toISOString(),
  }));
  response.json(ListPrivateLessonConversationMessagesResponse.parse(messages));
});

router.post("/private-lessons/conversations/:conversationId/messages", async (request, response): Promise<void> => {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access private-lesson messages." });
    return;
  }
  const params = SendPrivateLessonMessageParams.safeParse(request.params);
  const body = SendPrivateLessonMessageBody.safeParse(request.body);
  if (!params.success || !body.success || !body.data.body.trim()) {
    response.status(400).json({ error: "Enter a message before sending." });
    return;
  }
  const access = await authorizeConversation(user, params.data.conversationId);
  if (access.status !== "ok") {
    reportAuthorizationError(response, access.status);
    return;
  }
  const now = new Date();
  const [saved] = await db.insert(privateLessonMessagesTable).values({
    conversationId: access.conversation.id,
    senderId: user.id,
    body: body.data.body.trim(),
  }).returning({ id: privateLessonMessagesTable.id });
  await db.update(privateLessonConversationsTable)
    .set(access.isStudent
      ? { updatedAt: now, studentReadAt: now }
      : { updatedAt: now, teacherReadAt: now })
    .where(eq(privateLessonConversationsTable.id, access.conversation.id));
  response.status(201).json(SendPrivateLessonMessageResponse.parse({
    id: saved.id,
    conversationId: access.conversation.id,
    body: body.data.body.trim(),
    sender: { id: user.id, fullName: user.fullName, role: user.role },
    createdAt: now.toISOString(),
  }));
});

router.post("/private-lessons/conversations/:conversationId/read", async (request, response): Promise<void> => {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access private-lesson messages." });
    return;
  }
  const params = MarkPrivateLessonConversationReadParams.safeParse(request.params);
  if (!params.success) {
    response.status(400).json({ error: "Invalid private conversation ID." });
    return;
  }
  const access = await authorizeConversation(user, params.data.conversationId);
  if (access.status !== "ok") {
    reportAuthorizationError(response, access.status);
    return;
  }
  const readAt = new Date();
  await db.update(privateLessonConversationsTable)
    .set(access.isStudent
      ? { studentReadAt: readAt }
      : { teacherReadAt: readAt })
    .where(eq(privateLessonConversationsTable.id, access.conversation.id));
  response.json(MarkPrivateLessonConversationReadResponse.parse({
    conversationId: access.conversation.id,
    readAt: readAt.toISOString(),
  }));
});

export default router;
