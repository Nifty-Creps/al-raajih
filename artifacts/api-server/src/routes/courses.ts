import { Router, type IRouter } from "express";
import {
  ListCoursesResponse,
  ListStudentCoursesResponse,
  ListTeacherCoursesResponse,
} from "@workspace/api-zod";
import { getAuthenticatedUser } from "../lib/auth";
import { COURSE_CATALOG } from "../lib/course-catalog";
import { getAssignedCourseIds } from "../lib/course-access";

const router: IRouter = Router();

router.get("/courses", (_request, response): void => {
  response.json(ListCoursesResponse.parse(COURSE_CATALOG));
});

router.get("/student/courses", async (request, response): Promise<void> => {
  response.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access your courses." });
    return;
  }
  if (user.role !== "student") {
    response.status(403).json({ error: "Learner access is required." });
    return;
  }

  const assigned = new Set(await getAssignedCourseIds(user, "student"));
  response.json(ListStudentCoursesResponse.parse(COURSE_CATALOG.filter((course) => assigned.has(course.id))));
});

router.get("/teacher/courses", async (request, response): Promise<void> => {
  response.setHeader("Cache-Control", "no-store");
  const user = await getAuthenticatedUser(request);
  if (!user) {
    response.status(401).json({ error: "Sign in to access your courses." });
    return;
  }
  if (user.role !== "teacher" && user.role !== "admin") {
    response.status(403).json({ error: "Teacher access is required." });
    return;
  }

  const assigned = new Set(await getAssignedCourseIds(user, "teacher"));
  response.json(ListTeacherCoursesResponse.parse(COURSE_CATALOG.filter((course) => assigned.has(course.id))));
});

export default router;
