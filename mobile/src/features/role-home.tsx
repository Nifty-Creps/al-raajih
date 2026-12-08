import { useAuth } from "@/providers/auth";
import { AdminHome } from "./admin-home";
import { StudentHome } from "./student-home";
import { TeacherHome } from "./teacher-home";

/** Signed-in home tab: each role lands on its own dashboard. */
export function RoleHome() {
  const { user } = useAuth();
  if (user?.role === "admin") return <AdminHome />;
  if (user?.role === "teacher") return <TeacherHome />;
  return <StudentHome />;
}
