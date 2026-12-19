import type { Course, CourseId } from "@workspace/api-zod";

export const COURSE_CATALOG: Course[] = [
  {
    id: "tuhfatul-atfaal",
    slug: "tuhfatul-atfaal",
    title: "Tuhfatul Atfaal",
    description: "A guided reading of the foundational tajweed poem.",
    instructorName: "Ustadh Ibrahim",
  },
  {
    id: "jazariyyah",
    slug: "jazariyyah",
    title: "Jazariyyah",
    description: "A structured study of the renowned tajweed text.",
    instructorName: "Ustadh Abdul-Rahman",
  },
  {
    id: "shatibiyya-durrah",
    slug: "shatibiyya-durrah",
    title: "Shatibiyya + Durrah",
    description: "A guided study of the qira'at poems.",
    instructorName: "Shaykh Yusuf",
  },
  {
    id: "bayna-yadayk",
    slug: "bayna-yadayk",
    title: "Al-Arabiyyah Bayna Yadayk",
    description: "Arabic from the first word, with the well-loved Bayna Yadayk series.",
    instructorName: "Al-Raajih Institute",
  },
];

export function isCourseId(value: unknown): value is CourseId {
  return typeof value === "string" && COURSE_CATALOG.some((course) => course.id === value);
}

export function getCourse(courseId: CourseId): Course {
  return COURSE_CATALOG.find((course) => course.id === courseId)!;
}
