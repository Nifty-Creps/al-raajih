import { Router, type IRouter } from "express";
import { and, count, desc, eq, gt, inArray, isNull, ne, or } from "drizzle-orm";
import {
  CreateClassMessageConversationBody,
  CreateClassMessageConversationResponse,
  ListClassConversationMessagesParams,
  ListClassConversationMessagesResponse,
  ListClassMessageConversationsQueryParams,
  ListClassMessageConversationsResponse,
  ListClassMessageParticipantsQueryParams,
  ListClassMessageParticipantsResponse,
  MarkClassConversationReadParams,
  MarkClassConversationReadResponse,
  SendClassMessageBody,
  SendClassMessageParams,
  SendClassMessageResponse,
} from "@workspace/api-zod";
import {
  authUsersTable,
  classConversationsTable,
  classMessagesTable,
  db,
  studentTeacherAssignmentsTable,
} from "@workspace/db";
import type { CourseId } from "@workspace/api-zod";
import { getAuthenticatedUser } from "../lib/auth";
import { hasCourseAccess } from "../lib/course-access";

const router: IRouter = Router();

router.use((_request, response, next): void => {
  response.setHeader("Cache-Control", "no-store");
  next();
});

type AccessKind = "student" | "teacher";
type AuthenticatedUser = NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>>;

async function getEligibleParticipants(user: AuthenticatedUser, courseId: CourseId) {
  const accessKind: AccessKind = user.role === "student" ? "student" : "teacher";
  if (user.role === "student" || user.role === "teacher" || user.role === "admin") {
    if (!(await hasCourseAccess(user, courseId, accessKind))) return null;
  } else {
    return null;
  }

  if (user.role === "student") {
    const [assignment] = await db
      .select({
        id: authUsersTable.id,
        fullName: authUsersTable.fullName,
        role: authUsersTable.role,
        courseAccessConfiguredAt: authUsersTable.courseAccessConfiguredAt,
        deactivatedAt: authUsersTable.deactivatedAt,
      })
      .from(studentTeacherAssignmentsTable)
      .innerJoin(authUsersTable, eq(authUsersTable.id, studentTeacherAssignmentsTable.teacherId))
      .where(and(
        eq(studentTeacherAssignmentsTable.studentId, user.id),
        eq(studentTeacherAssignmentsTable.courseId, courseId),
        eq(authUsersTable.role, "teacher"),
        isNull(authUsersTable.deactivatedAt),
      ))
      .limit(1);
    if (!assignment || !(await hasCourseAccess(assignment, courseId, "teacher"))) return [];
    return [{ id: assignment.id, fullName: assignment.fullName, role: assignment.role }];
  }

  const assignments = await db
    .select({
      id: authUsersTable.id,
      fullName: authUsersTable.fullName,
      role: authUsersTable.role,
      courseAccessConfiguredAt: authUsersTable.courseAccessConfiguredAt,
      deactivatedAt: authUsersTable.deactivatedAt,
    })
    .from(studentTeacherAssignmentsTable)
    .innerJoin(authUsersTable, eq(authUsersTable.id, studentTeacherAssignmentsTable.studentId))
    .where(and(
      eq(studentTeacherAssignmentsTable.teacherId, user.id),
      eq(studentTeacherAssignmentsTable.courseId, courseId),
      eq(authUsersTable.role, "student"),
      isNull(authUsersTable.deactivatedAt),
    ))
    .orderBy(authUsersTable.fullName);
  const eligible = await Promise.all(assignments.map(async (student) =>
    (await hasCourseAccess(student, courseId, "student"))
      ? { id: student.id, fullName: student.fullName, role: student.role }
      : null,
  ));
  return eligible.filter((participant): participant is NonNullable<typeof participant> => participant !== null);
}

async function authorizeConversation(user: AuthenticatedUser, conversationId: string) {
  const [conversation] = await db
    .select()
    .from(classConversationsTable)
    .where(eq(classConversationsTable.id, conversationId))
    .limit(1);
  if (!conversation) return { status: "not-found" as const };

  const isStudent = user.role === "student" && conversation.studentId === user.id;
  const isTeacher =
    (user.role === "teacher" || user.role === "admin") &&
    conversation.teacherId === user.id;
  if (!isStudent && !isTeacher) return { status: "forbidden" as const };

  const ownAccessKind: AccessKind = isStudent ? "student" : "teacher";
  const peerId = isStudent ? conversation.teacherId : conversation.studentId;
  const peerRole = isStudent ? "teacher" : "student";
  if (!(await hasCourseAccess(user, conversation.courseId as CourseId, ownAccessKind))) {
    return { status: "forbidden" as const };
  }

  const [peer] = await db
    .select({
      id: authUsersTable.id,
      fullName: authUsersTable.fullName,
      role: authUsersTable.role,
      courseAccessConfiguredAt: authUsersTable.courseAccessConfiguredAt,
      deactivatedAt: authUsersTable.deactivatedAt,
    })
    .from(authUsersTable)
    .where(and(eq(authUsersTable.id, peerId), isNull(authUsersTable.deactivatedAt)))
    .limit(1);
  if (!peer || (peerRole === "teacher" ? peer.role !== "teacher" : peer.role !== "student")) {
    return { status: "forbidden" as const };
  }

  const peerAccessKind: AccessKind = peerRole;
  if (!(await hasCourseAccess(peer, conversation.courseId as CourseId, peerAccessKind))) {
    return { status: "forbidden" as const };
  }
  const [assignment] = await db
    .select({ studentId: studentTeacherAssignmentsTable.studentId })
    .from(studentTeacherAssignmentsTable)
    .where(and(
      eq(studentTeacherAssignmentsTable.studentId, conversation.studentId),
      eq(studentTeacherAssignmentsTable.teacherId, conversation.teacherId),
      eq(studentTeacherAssignmentsTable.courseId, conversation.courseId),
    ))
    .limit(1);
  if (!assignment) return { status: "forbidden" as const };

  return { status: "ok" as const, conversation, peer, isStudent };
}

router.get("/class-messages/participants", async (request, response): Promise<void> => {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access private class messages." });
    return;
  }

  const query = ListClassMessageParticipantsQueryParams.safeParse(request.query);
  if (!query.success) {
    response.status(400).json({ error: "Choose a valid course." });
    return;
  }

  const participants = await getEligibleParticipants(user, query.data.courseId);
  if (!participants) {
    response.status(403).json({ error: "Course access is required to view private class messages." });
    return;
  }

  response.json(ListClassMessageParticipantsResponse.parse(participants));
});

router.get("/class-messages/conversations", async (request, response): Promise<void> => {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access private class messages." });
    return;
  }

  const query = ListClassMessageConversationsQueryParams.safeParse(request.query);
  if (!query.success) {
    response.status(400).json({ error: "Choose a valid course." });
    return;
  }

  const courseId = query.data.courseId;
  const participants = await getEligibleParticipants(user, courseId);
  if (!participants) {
    response.status(403).json({ error: "Course access is required to view private class messages." });
    return;
  }

  const isStudent = user.role === "student";
  const conversations = await db
    .select()
    .from(classConversationsTable)
    .where(
      and(
        eq(classConversationsTable.courseId, courseId),
        eq(isStudent ? classConversationsTable.studentId : classConversationsTable.teacherId, user.id),
      ),
    )
    .orderBy(desc(classConversationsTable.updatedAt), desc(classConversationsTable.createdAt));

  if (!conversations.length) {
    response.json(ListClassMessageConversationsResponse.parse([]));
    return;
  }

  const participantById = new Map(participants.map((participant) => [participant.id, participant]));
  const visibleConversations = conversations.filter((conversation) =>
    participantById.has(isStudent ? conversation.teacherId : conversation.studentId),
  );
  if (!visibleConversations.length) {
    response.json(ListClassMessageConversationsResponse.parse([]));
    return;
  }

  const [messages, unreadRows] = await Promise.all([
    db
      .selectDistinctOn([classMessagesTable.conversationId], {
        id: classMessagesTable.id,
        conversationId: classMessagesTable.conversationId,
        senderId: classMessagesTable.senderId,
        body: classMessagesTable.body,
        createdAt: classMessagesTable.createdAt,
      })
      .from(classMessagesTable)
      .where(inArray(classMessagesTable.conversationId, visibleConversations.map((item) => item.id)))
      .orderBy(classMessagesTable.conversationId, desc(classMessagesTable.createdAt), desc(classMessagesTable.id)),
    db
      .select({
        conversationId: classMessagesTable.conversationId,
        unreadCount: count(classMessagesTable.id),
      })
      .from(classMessagesTable)
      .where(
        or(
          ...visibleConversations.map((conversation) => {
            const readAt = isStudent ? conversation.studentReadAt : conversation.teacherReadAt;
            return and(
              eq(classMessagesTable.conversationId, conversation.id),
              ne(classMessagesTable.senderId, user.id),
              ...(readAt ? [gt(classMessagesTable.createdAt, readAt)] : []),
            );
          }),
        ),
      )
      .groupBy(classMessagesTable.conversationId),
  ]);
  const latestByConversation = new Map(messages.map((message) => [message.conversationId, message]));
  const unreadByConversation = new Map(
    unreadRows.map((row) => [row.conversationId, row.unreadCount]),
  );

  const payload = visibleConversations.flatMap((conversation) => {
    const participant = participantById.get(isStudent ? conversation.teacherId : conversation.studentId);
    if (!participant) return [];
    const latestMessage = latestByConversation.get(conversation.id);
    return [{
      id: conversation.id,
      courseId: courseId,
      participant,
      latestMessage: latestMessage
        ? {
            body: latestMessage.body,
            senderId: latestMessage.senderId,
            createdAt: latestMessage.createdAt,
          }
        : null,
      unreadCount: unreadByConversation.get(conversation.id) ?? 0,
    }];
  });

  response.json(ListClassMessageConversationsResponse.parse(payload));
});

router.post("/class-messages/conversations", async (request, response): Promise<void> => {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access private class messages." });
    return;
  }

  const body = CreateClassMessageConversationBody.safeParse(request.body);
  if (!body.success) {
    response.status(400).json({ error: "Choose a valid course and class participant." });
    return;
  }

  const { courseId, participantId } = body.data;
  const participants = await getEligibleParticipants(user, courseId);
  if (!participants) {
    response.status(403).json({ error: "Course access is required to start a private conversation." });
    return;
  }
  const participant = participants.find((item) => item.id === participantId);
  if (!participant) {
    response.status(403).json({ error: "This participant is not assigned to your course." });
    return;
  }

  const studentId = user.role === "student" ? user.id : participant.id;
  const teacherId = user.role === "student" ? participant.id : user.id;
  const [created] = await db
    .insert(classConversationsTable)
    .values({ courseId, studentId, teacherId })
    .onConflictDoNothing({
      target: [
        classConversationsTable.courseId,
        classConversationsTable.studentId,
        classConversationsTable.teacherId,
      ],
    })
    .returning();
  const [conversation] = created
    ? [created]
    : await db
        .select()
        .from(classConversationsTable)
        .where(
          and(
            eq(classConversationsTable.courseId, courseId),
            eq(classConversationsTable.studentId, studentId),
            eq(classConversationsTable.teacherId, teacherId),
          ),
        )
        .limit(1);
  if (!conversation) {
    response.status(500).json({ error: "The private conversation could not be opened." });
    return;
  }

  response.status(201).json(CreateClassMessageConversationResponse.parse({
    id: conversation.id,
    courseId: conversation.courseId,
    participant,
    latestMessage: null,
    unreadCount: 0,
  }));
});

router.get(
  "/class-messages/conversations/:conversationId/messages",
  async (request, response): Promise<void> => {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      response.status(401).json({ error: "Sign in to access private class messages." });
      return;
    }

    const params = ListClassConversationMessagesParams.safeParse(request.params);
    if (!params.success) {
      response.status(400).json({ error: "This private conversation is not valid." });
      return;
    }
    const access = await authorizeConversation(user, params.data.conversationId);
    if (access.status === "not-found") {
      response.status(404).json({ error: "Private conversation not found." });
      return;
    }
    if (access.status !== "ok") {
      response.status(403).json({ error: "This conversation is not available to your account." });
      return;
    }

    const messages = await db
      .select({
        id: classMessagesTable.id,
        conversationId: classMessagesTable.conversationId,
        body: classMessagesTable.body,
        createdAt: classMessagesTable.createdAt,
        senderId: authUsersTable.id,
        senderFullName: authUsersTable.fullName,
        senderRole: authUsersTable.role,
      })
      .from(classMessagesTable)
      .innerJoin(authUsersTable, eq(classMessagesTable.senderId, authUsersTable.id))
      .where(eq(classMessagesTable.conversationId, access.conversation.id))
      .orderBy(classMessagesTable.createdAt, classMessagesTable.id);

    response.json(ListClassConversationMessagesResponse.parse(messages.map((message) => ({
      id: message.id,
      conversationId: message.conversationId,
      body: message.body,
      createdAt: message.createdAt,
      sender: {
        id: message.senderId,
        fullName: message.senderFullName,
        role: message.senderRole,
      },
    }))));
  },
);

router.post(
  "/class-messages/conversations/:conversationId/messages",
  async (request, response): Promise<void> => {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      response.status(401).json({ error: "Sign in to access private class messages." });
      return;
    }

    const params = SendClassMessageParams.safeParse(request.params);
    if (!params.success) {
      response.status(400).json({ error: "This private conversation is not valid." });
      return;
    }
    const body = SendClassMessageBody.safeParse(request.body);
    if (!body.success) {
      response.status(400).json({ error: "Enter a message of 1 to 4,000 characters." });
      return;
    }
    const messageBody = body.data.body.trim();
    if (!messageBody || messageBody.length > 4000) {
      response.status(400).json({ error: "Enter a message of 1 to 4,000 characters." });
      return;
    }

    const access = await authorizeConversation(user, params.data.conversationId);
    if (access.status === "not-found") {
      response.status(404).json({ error: "Private conversation not found." });
      return;
    }
    if (access.status !== "ok") {
      response.status(403).json({ error: "This conversation is not available to your account." });
      return;
    }

    const message = await db.transaction(async (transaction) => {
      const [createdMessage] = await transaction
        .insert(classMessagesTable)
        .values({
          conversationId: access.conversation.id,
          senderId: user.id,
          body: messageBody,
        })
        .returning();
      await transaction
        .update(classConversationsTable)
        .set({
          updatedAt: createdMessage.createdAt,
          ...(access.isStudent
            ? { studentReadAt: createdMessage.createdAt }
            : { teacherReadAt: createdMessage.createdAt }),
        })
        .where(eq(classConversationsTable.id, access.conversation.id));
      return createdMessage;
    });

    response.status(201).json(SendClassMessageResponse.parse({
      id: message.id,
      conversationId: message.conversationId,
      body: message.body,
      createdAt: message.createdAt,
      sender: { id: user.id, fullName: user.fullName, role: user.role },
    }));
  },
);

router.post(
  "/class-messages/conversations/:conversationId/read",
  async (request, response): Promise<void> => {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      response.status(401).json({ error: "Sign in to access private class messages." });
      return;
    }

    const params = MarkClassConversationReadParams.safeParse(request.params);
    if (!params.success) {
      response.status(400).json({ error: "This private conversation is not valid." });
      return;
    }
    const access = await authorizeConversation(user, params.data.conversationId);
    if (access.status === "not-found") {
      response.status(404).json({ error: "Private conversation not found." });
      return;
    }
    if (access.status !== "ok") {
      response.status(403).json({ error: "This conversation is not available to your account." });
      return;
    }

    const readAt = new Date();
    await db
      .update(classConversationsTable)
      .set(access.isStudent ? { studentReadAt: readAt } : { teacherReadAt: readAt })
      .where(eq(classConversationsTable.id, access.conversation.id));

    response.json(MarkClassConversationReadResponse.parse({
      conversationId: access.conversation.id,
      readAt,
    }));
  },
);

export default router;
