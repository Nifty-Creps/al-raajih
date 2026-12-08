import { Router, type IRouter } from "express";
import { asc, desc, eq, inArray } from "drizzle-orm";
import {
  CreateCommunityPostBody,
  CreateCommunityPostResponse,
  CreateCommunityReplyBody,
  CreateCommunityReplyParams,
  CreateCommunityReplyResponse,
  ListCommunityPostsResponse,
} from "@workspace/api-zod";
import {
  authUsersTable,
  communityPostsTable,
  communityRepliesTable,
  db,
} from "@workspace/db";
import { getAuthenticatedUser } from "../lib/auth";

const router: IRouter = Router();

router.get("/community/posts", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in to access the course community." });
    return;
  }

  const postRows = await db
    .select({
      id: communityPostsTable.id,
      kind: communityPostsTable.kind,
      title: communityPostsTable.title,
      body: communityPostsTable.body,
      createdAt: communityPostsTable.createdAt,
      authorId: authUsersTable.id,
      authorFullName: authUsersTable.fullName,
      authorRole: authUsersTable.role,
    })
    .from(communityPostsTable)
    .innerJoin(authUsersTable, eq(communityPostsTable.authorId, authUsersTable.id))
    .orderBy(desc(communityPostsTable.createdAt), desc(communityPostsTable.id));

  const repliesByPost = new Map<number, Array<{
    id: number;
    postId: number;
    body: string;
    createdAt: Date;
    author: { id: string; fullName: string; role: "student" | "teacher" | "admin" };
  }>>();

  if (postRows.length > 0) {
    const replyRows = await db
      .select({
        id: communityRepliesTable.id,
        postId: communityRepliesTable.postId,
        body: communityRepliesTable.body,
        createdAt: communityRepliesTable.createdAt,
        authorId: authUsersTable.id,
        authorFullName: authUsersTable.fullName,
        authorRole: authUsersTable.role,
      })
      .from(communityRepliesTable)
      .innerJoin(authUsersTable, eq(communityRepliesTable.authorId, authUsersTable.id))
      .where(inArray(communityRepliesTable.postId, postRows.map((post) => post.id)))
      .orderBy(asc(communityRepliesTable.createdAt), asc(communityRepliesTable.id));

    for (const reply of replyRows) {
      const postReplies = repliesByPost.get(reply.postId) ?? [];
      postReplies.push({
        id: reply.id,
        postId: reply.postId,
        body: reply.body,
        createdAt: reply.createdAt,
        author: {
          id: reply.authorId,
          fullName: reply.authorFullName,
          role: reply.authorRole,
        },
      });
      repliesByPost.set(reply.postId, postReplies);
    }
  }

  res.json(ListCommunityPostsResponse.parse(postRows.map((post) => ({
    id: post.id,
    kind: post.kind,
    title: post.title,
    body: post.body,
    createdAt: post.createdAt,
    author: {
      id: post.authorId,
      fullName: post.authorFullName,
      role: post.authorRole,
    },
    replies: repliesByPost.get(post.id) ?? [],
  }))));
});

router.post("/teacher/community/posts", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in to access the course." });
    return;
  }
  if (user.role !== "teacher" && user.role !== "admin") {
    res.status(403).json({ error: "Teacher or administrator access is required to start a post." });
    return;
  }

  const parsed = CreateCommunityPostBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid course community post");
    res.status(400).json({ error: "Enter a title and post text within the stated limits." });
    return;
  }

  const title = parsed.data.title.trim();
  const body = parsed.data.body.trim();
  if (!title || !body) {
    res.status(400).json({ error: "A title and post text are required." });
    return;
  }

  const [post] = await db
    .insert(communityPostsTable)
    .values({
      kind: parsed.data.kind,
      title,
      body,
      authorId: user.id,
    })
    .returning();

  res.status(201).json(CreateCommunityPostResponse.parse({
    id: post.id,
    kind: post.kind,
    title: post.title,
    body: post.body,
    createdAt: post.createdAt,
    author: { id: user.id, fullName: user.fullName, role: user.role },
    replies: [],
  }));
});

router.post("/community/posts/:id/replies", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in to access the course community." });
    return;
  }

  const params = CreateCommunityReplyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid course community post." });
    return;
  }

  const parsed = CreateCommunityReplyBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid course community reply");
    res.status(400).json({ error: "Enter a reply within the stated limit." });
    return;
  }

  const body = parsed.data.body.trim();
  if (!body) {
    res.status(400).json({ error: "A reply is required." });
    return;
  }

  const [post] = await db
    .select({ id: communityPostsTable.id })
    .from(communityPostsTable)
    .where(eq(communityPostsTable.id, params.data.id))
    .limit(1);
  if (!post) {
    res.status(404).json({ error: "Course community post not found." });
    return;
  }

  const [reply] = await db
    .insert(communityRepliesTable)
    .values({
      postId: post.id,
      body,
      authorId: user.id,
    })
    .returning();

  res.status(201).json(CreateCommunityReplyResponse.parse({
    id: reply.id,
    postId: reply.postId,
    body: reply.body,
    createdAt: reply.createdAt,
    author: { id: user.id, fullName: user.fullName, role: user.role },
  }));
});

export default router;
