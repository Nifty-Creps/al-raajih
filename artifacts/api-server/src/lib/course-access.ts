import { eq } from "drizzle-orm";
import {
  courseEnrollmentsTable,
  courseTeachersTable,
  db,
  type authUsersTable,
} from "@workspace/db";
import type { CourseId } from "@workspace/api-zod";
import { COURSE_CATALOG, isCourseId } from "./course-catalog";

type CourseUser = Pick<typeof authUsersTable.$inferSelect, "id" | "role" | "courseAccessConfiguredAt">;
type AccessKind = "student" | "teacher";

export async function getAssignedCourseIds(user: CourseUser, accessKind: AccessKind): Promise<CourseId[]> {
  if (user.role === "admin") return COURSE_CATALOG.map((course) => course.id);

  const table = accessKind === "student" ? courseEnrollmentsTable : courseTeachersTable;
  const rows = await db
    .select({ courseId: table.courseId })
    .from(table)
    .where(eq(table.userId, user.id));
  const assigned = rows.map((row) => row.courseId).filter(isCourseId);

  if (assigned.length || user.courseAccessConfiguredAt) return assigned;
  return ["tuhfatul-atfaal"];
}

export async function hasCourseAccess(
  user: CourseUser,
  courseId: CourseId,
  accessKind: AccessKind,
): Promise<boolean> {
  const assignedCourseIds = await getAssignedCourseIds(user, accessKind);
  return assignedCourseIds.includes(courseId);
}
