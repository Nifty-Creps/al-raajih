import { desc, eq } from "drizzle-orm";
import {
  CreateCourseResourceBody,
  CreateCourseResourceResponse,
  DeleteCourseResourceParams,
  GetCourseResourceFileParams,
  ListCourseResourcesQueryParams,
  ListCourseResourcesResponse,
  RequestCourseResourceUploadUrlBody,
  RequestCourseResourceUploadUrlResponse,
} from "@workspace/api-zod";
import {
  authUsersTable,
  courseResourcesTable,
  db,
} from "@workspace/db";
import { Router, type IRouter } from "express";
import { getAuthenticatedUser } from "../lib/auth";
import { ObjectNotFoundError, ObjectStorageService } from "../lib/objectStorage";

const router: IRouter = Router();
const objectStorage = new ObjectStorageService();
const MAX_RESOURCE_SIZE = 50 * 1024 * 1024;
const MAX_RECORDING_SIZE = 1024 * 1024 * 1024;

const mimeTypesByExtension: Record<string, string> = {
  ".pdf": "application/pdf",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function isTeacherOrAdmin(role: string): boolean {
  return role === "teacher" || role === "admin";
}

function safeFileName(fileName: string): string {
  return fileName
    .split(/[\\/]/)
    .pop()
    ?.replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, 255) ?? "";
}

function fileContentType(fileName: string): string | null {
  const extension = fileName.toLowerCase().match(/\.[^.]+$/)?.[0] ?? "";
  return mimeTypesByExtension[extension] ?? null;
}

function maxFileSize(kind: "resource" | "recording"): number {
  return kind === "recording" ? MAX_RECORDING_SIZE : MAX_RESOURCE_SIZE;
}

function resourceOutput(row: {
  id: number;
  courseId: string;
  kind: "resource" | "recording";
  title: string;
  description: string;
  fileName: string;
  contentType: string;
  size: number;
  createdAt: Date;
  uploaderName: string;
}) {
  return {
    id: row.id,
    courseId: row.courseId,
    kind: row.kind,
    title: row.title,
    description: row.description,
    fileName: row.fileName,
    contentType: row.contentType,
    size: row.size,
    createdAt: row.createdAt.toISOString(),
    uploaderName: row.uploaderName,
  };
}

router.post("/resources/upload-url", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in to upload course resources." });
    return;
  }
  if (!isTeacherOrAdmin(user.role)) {
    res.status(403).json({ error: "Teacher or administrator access is required to upload resources." });
    return;
  }

  const parsed = RequestCourseResourceUploadUrlBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Choose a supported file and upload category." });
    return;
  }

  const fileName = safeFileName(parsed.data.fileName);
  const contentType = fileContentType(fileName);
  const isRecording = parsed.data.kind === "recording";
  if (!fileName || !contentType || contentType.startsWith("video/") !== isRecording) {
    res.status(400).json({ error: isRecording ? "Use an MP4 or WebM video for a recording." : "Use a PDF, Office document, spreadsheet, PNG, JPG, or WebP file." });
    return;
  }
  if (parsed.data.size > maxFileSize(parsed.data.kind)) {
    res.status(413).json({ error: isRecording ? "Recordings must be 1 GB or smaller." : "Resources must be 50 MB or smaller." });
    return;
  }

  try {
    const { uploadURL, objectPath } = await objectStorage.createUpload();
    res.json(RequestCourseResourceUploadUrlResponse.parse({
      uploadURL,
      courseId: parsed.data.courseId,
      objectPath,
      kind: parsed.data.kind,
      fileName,
      size: parsed.data.size,
      contentType,
    }));
  } catch (error) {
    req.log.error({ err: error }, "Could not prepare course resource upload");
    res.status(500).json({ error: "Could not prepare the upload. Please try again." });
  }
});

router.get("/resources", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in to access course resources." });
    return;
  }

  const parsed = ListCourseResourcesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Choose a course to view resources." });
    return;
  }

  const rows = await db
    .select({
      id: courseResourcesTable.id,
      courseId: courseResourcesTable.courseId,
      kind: courseResourcesTable.kind,
      title: courseResourcesTable.title,
      description: courseResourcesTable.description,
      fileName: courseResourcesTable.fileName,
      contentType: courseResourcesTable.contentType,
      size: courseResourcesTable.size,
      createdAt: courseResourcesTable.createdAt,
      uploaderName: authUsersTable.fullName,
    })
    .from(courseResourcesTable)
    .innerJoin(authUsersTable, eq(courseResourcesTable.uploadedBy, authUsersTable.id))
    .where(eq(courseResourcesTable.courseId, parsed.data.courseId))
    .orderBy(desc(courseResourcesTable.createdAt), desc(courseResourcesTable.id));

  res.json(ListCourseResourcesResponse.parse(rows.map(resourceOutput)));
});

router.post("/teacher/resources", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in to manage course resources." });
    return;
  }
  if (!isTeacherOrAdmin(user.role)) {
    res.status(403).json({ error: "Teacher or administrator access is required to add resources." });
    return;
  }

  const parsed = CreateCourseResourceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Complete the resource title and upload details." });
    return;
  }

  const title = parsed.data.title.trim();
  const fileName = safeFileName(parsed.data.fileName);
  const contentType = fileContentType(fileName);
  const objectPath = parsed.data.objectPath;
  const isRecording = parsed.data.kind === "recording";
  if (!title || !fileName || !contentType || contentType.startsWith("video/") !== isRecording || !/^\/objects\/uploads\/[0-9a-f-]{36}$/i.test(objectPath)) {
    res.status(400).json({ error: "The resource details or upload path are invalid." });
    return;
  }

  try {
    const metadata = await objectStorage.getObjectInfo(objectPath);
    const actualSize = metadata.size;
    if (actualSize !== parsed.data.size || actualSize < 1 || actualSize > maxFileSize(parsed.data.kind)) {
      res.status(400).json({ error: "The uploaded file does not match the selected file." });
      return;
    }
    if (metadata.contentType && metadata.contentType !== contentType) {
      res.status(400).json({ error: "The uploaded file type could not be verified." });
      return;
    }

    const [created] = await db
      .insert(courseResourcesTable)
      .values({
        courseId: parsed.data.courseId,
        kind: parsed.data.kind,
        title,
        description: parsed.data.description.trim(),
        fileName,
        contentType,
        size: actualSize,
        objectPath,
        uploadedBy: user.id,
      })
      .returning();

    res.status(201).json(CreateCourseResourceResponse.parse(resourceOutput({
      ...created,
      uploaderName: user.fullName,
    })));
  } catch (error) {
    if (error instanceof ObjectNotFoundError) {
      res.status(400).json({ error: "The uploaded file was not found. Please try the upload again." });
      return;
    }
    req.log.error({ err: error }, "Could not save course resource");
    res.status(500).json({ error: "Could not add this resource. Please try again." });
  }
});

router.delete("/teacher/resources/:id", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in to manage course resources." });
    return;
  }
  if (!isTeacherOrAdmin(user.role)) {
    res.status(403).json({ error: "Teacher or administrator access is required to remove resources." });
    return;
  }

  const params = DeleteCourseResourceParams.safeParse(req.params);
  if (!params.success) {
    res.status(404).json({ error: "Course resource not found." });
    return;
  }

  const [resource] = await db
    .select({ id: courseResourcesTable.id, objectPath: courseResourcesTable.objectPath })
    .from(courseResourcesTable)
    .where(eq(courseResourcesTable.id, params.data.id))
    .limit(1);
  if (!resource) {
    res.status(404).json({ error: "Course resource not found." });
    return;
  }

  try {
    await objectStorage.deleteObject(resource.objectPath);
    await db.delete(courseResourcesTable).where(eq(courseResourcesTable.id, resource.id));
    res.status(204).end();
  } catch (error) {
    if (error instanceof ObjectNotFoundError) {
      try {
        await db.delete(courseResourcesTable).where(eq(courseResourcesTable.id, resource.id));
        res.status(204).end();
      } catch (databaseError) {
        req.log.error({ err: databaseError, resourceId: resource.id }, "Could not remove stale course resource record");
        res.status(500).json({ error: "Could not remove this resource. Please try again." });
      }
      return;
    }
    req.log.error({ err: error, resourceId: resource.id }, "Could not remove course resource");
    res.status(500).json({ error: "Could not remove this resource. Please try again." });
  }
});

router.get("/resources/:id/file", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "private, no-store");
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in to access course resources." });
    return;
  }

  const params = GetCourseResourceFileParams.safeParse(req.params);
  if (!params.success) {
    res.status(404).json({ error: "Course resource not found." });
    return;
  }

  const [resource] = await db
    .select({
      objectPath: courseResourcesTable.objectPath,
      fileName: courseResourcesTable.fileName,
      contentType: courseResourcesTable.contentType,
      size: courseResourcesTable.size,
    })
    .from(courseResourcesTable)
    .where(eq(courseResourcesTable.id, params.data.id))
    .limit(1);
  if (!resource) {
    res.status(404).json({ error: "Course resource not found." });
    return;
  }

  try {
    // Files are served straight from Supabase Storage through a short-lived
    // signed link, so large recordings never pass through the API.
    const url = await objectStorage.createDownloadURL(resource.objectPath);
    res.redirect(302, url);
  } catch (error) {
    if (error instanceof ObjectNotFoundError) {
      res.status(404).json({ error: "Course resource file not found." });
      return;
    }
    req.log.error({ err: error }, "Could not serve course resource file");
    res.status(500).json({ error: "Could not open this resource. Please try again." });
  }
});

export default router;
