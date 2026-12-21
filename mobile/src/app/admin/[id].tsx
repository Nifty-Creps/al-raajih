import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Platform, StyleSheet, View } from "react-native";
import {
  getListAdminUsersQueryKey,
  getListCoursesQueryKey,
  useCreateAdminAssignment,
  useDeleteAdminAssignment,
  useDeleteAdminUser,
  useListAdminUsers,
  useListCourses,
  useUpdateAdminUser,
  useUpdateAdminUserCourseAccess,
  useUpdateAdminUserPrivateTeacher,
  useUpdateAdminUserTeacherAssignments,
  type AdminUser,
  type CourseId,
} from "@workspace/api-client-react";
import { router } from "expo-router";
import { useColors } from "@/components/theme";
import { AdminProfileEditor } from "@/features/account-edit";
import { Avatar, Button, Card, CheckRow, Chip, EmptyState, Field, Gap, Loading, Notice, OptionList, Screen, Segmented, TopBar, Txt } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { COURSE_TITLES } from "@/lib/content";
import { space } from "@/theme";
import { locale, t, tr } from "@/lib/i18n";

function Section({ title, copy, children }: { title: string; copy?: string; children: React.ReactNode }) {
  return (
    <Card style={{ gap: space.md }}>
      <Txt variant="heading">{title}</Txt>
      {copy ? <Txt variant="small" muted>{copy}</Txt> : null}
      {children}
    </Card>
  );
}

export default function AdminUserScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useColors();
  const queryClient = useQueryClient();
  const usersKey = getListAdminUsersQueryKey();
  const users = useListAdminUsers({ query: { queryKey: usersKey } });
  const courses = useListCourses({ query: { queryKey: getListCoursesQueryKey() } });
  const updateUser = useUpdateAdminUser();
  const updateAccess = useUpdateAdminUserCourseAccess();
  const updateAssignments = useUpdateAdminUserTeacherAssignments();
  const updatePrivate = useUpdateAdminUserPrivateTeacher();
  const assign = useCreateAdminAssignment();
  const unassign = useDeleteAdminAssignment();
  const removeUser = useDeleteAdminUser();
  const user = users.data?.find((u) => u.id === id);
  const teachers = (users.data ?? []).filter((u) => u.role === "teacher" && !u.deactivatedAt);

  const [access, setAccess] = useState<CourseId[]>([]);
  const [assignments, setAssignments] = useState<Partial<Record<CourseId, string>>>({});
  const [privateTeacher, setPrivateTeacher] = useState<string>("none");
  const [assignCourse, setAssignCourse] = useState<CourseId | "private" | null>(null);
  const [assignStudent, setAssignStudent] = useState<string | null>(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (!user) return;
    setAccess(user.role === "teacher" ? user.teachingCourseIds : user.courseIds);
    setAssignments(Object.fromEntries(user.teacherAssignments.map((a) => [a.courseId, a.teacherId])));
    setPrivateTeacher(user.privateTeacher?.teacherId ?? "none");
    setAssignCourse((current) => current ?? "private");
  }, [user]);

  const run = async (label: string, action: () => Promise<unknown>) => {
    setError("");
    setSaved("");
    try {
      await action();
      await queryClient.invalidateQueries({ queryKey: usersKey });
      setSaved(label);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const confirm = (title: string, message: string, onYes: () => void) => {
    if (Platform.OS === "web") {
      if (typeof window === "undefined" || window.confirm(`${title}\n\n${message}`)) onYes();
      return;
    }
    Alert.alert(title, message, [{ text: "Cancel", style: "cancel" }, { text: "Continue", style: "destructive", onPress: onYes }]);
  };

  if (users.isLoading) return <Screen tone="night" header={<TopBar title="Account" />}><Loading /></Screen>;
  if (!user) return <Screen tone="night" header={<TopBar title="Account" />}><Gap /><EmptyState icon="user-x" title="Account not found" /></Screen>;

  const isProtected = user.isProtected;
  const name = user.fullName || user.email;
  const students = (users.data ?? []).filter((u) => u.role === "student" && !u.deactivatedAt);
  const myStudents: { student: AdminUser; courseId: CourseId | "private" }[] = [
    ...students.filter((s) => s.privateTeacher?.teacherId === user.id).map((s) => ({ student: s, courseId: "private" as const })),
    ...students.flatMap((s) => s.teacherAssignments.filter((a) => a.teacherId === user.id).map((a) => ({ student: s, courseId: a.courseId }))),
  ];
  const lessonLabel = (courseId: CourseId | "private") => (courseId === "private" ? "1-to-1 lessons" : COURSE_TITLES[courseId]);
  const currentTeacher = (s: AdminUser) =>
    assignCourse === "private" ? s.privateTeacher?.teacherName : s.teacherAssignments.find((a) => a.courseId === assignCourse)?.teacherName;
  const studentMatches = students
    .filter((s) => !assignCourse || (assignCourse === "private" ? s.privateTeacher?.teacherId !== user.id : !s.teacherAssignments.some((a) => a.teacherId === user.id && a.courseId === assignCourse)))
    .filter((s) => {
      const q = studentSearch.trim().toLowerCase();
      return !q || `${s.fullName} ${s.email}`.toLowerCase().includes(q);
    })
    .slice(0, 8);
  const inactive = !!user.deactivatedAt;
  const teachersFor = (courseId: CourseId) => teachers.filter((t) => t.teachingCourseIds.includes(courseId));

  return (
    <Screen tone="night" header={<TopBar title="Manage account" />}>
      <View style={{ alignItems: "center", gap: space.sm, paddingVertical: space.xl }}>
        <Avatar name={user.fullName || user.email} size={72} />
        <Txt variant="title" center>{user.fullName || "Unnamed account"}</Txt>
        <Txt muted selectable>{user.email}</Txt>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <Chip label={tr(user.role)} tone="accent" />
          <Chip label={user.emailVerifiedAt ? "Verified" : "Unverified"} tone={user.emailVerifiedAt ? "success" : "neutral"} />
          {inactive ? <Chip label="Inactive" tone="danger" /> : null}
        </View>
        <Txt variant="small" faint>{t("Joined {date}", { date: new Date(user.createdAt).toLocaleDateString(locale()) })}</Txt>
      </View>
      {error ? <Notice tone="danger">{error}</Notice> : null}
      {saved ? <Notice tone="success">{saved}</Notice> : null}
      <Gap />
      {isProtected ? (
        <Notice>This is your own account or an address on the server’s admin list, so it can’t be changed or removed here.</Notice>
      ) : (
        <View style={{ gap: space.lg }}>
          <Section title="Name & password" copy="Fix their name, or give them a new password if they’ve forgotten it.">
            <AdminProfileEditor
              key={user.id}
              user={user}
              onSaved={async (message) => {
                setError("");
                await queryClient.invalidateQueries({ queryKey: usersKey });
                setSaved(message);
              }}
            />
          </Section>
          <Section title="Role" copy="Students learn. Teachers run lessons, live classes and resources for their courses. Admins get this dashboard and full control.">
            <Segmented
              scroll={false}
              value={user.role}
              onChange={(role) => {
                if (role === user.role) return;
                const note = role === "admin" ? " They will be able to add, change and remove every account." : " Their current course access and teacher links will be cleared.";
                confirm("Change role?", `${name} will become ${role === "admin" ? "an admin" : `a ${role}`}.${note}`, () => void run("Role updated.", () => updateUser.mutateAsync({ id: user.id, data: { role } })));
              }}
              options={[{ value: "student", label: "Student" }, { value: "teacher", label: "Teacher" }, { value: "admin", label: "Admin" }]}
            />
          </Section>

          {user.role === "student" ? (
            <Section title="Private teacher" copy="For 1-to-1 lessons. A student can have a private teacher with no courses at all. They see their sessions and can message this teacher.">
              <OptionList options={[{ value: "none", label: "No private teacher" }, ...teachers.map((t) => ({ value: t.id, label: t.fullName || t.email }))]} value={privateTeacher} onChange={setPrivateTeacher} />
              <Button compact kind="secondary" label="Save private teacher" loading={updatePrivate.isPending} onPress={() => void run("Private teacher saved.", () => updatePrivate.mutateAsync({ id: user.id, data: { teacherId: privateTeacher === "none" ? null : privateTeacher } }))} />
            </Section>
          ) : null}

          {user.role === "teacher" ? (
            <Section title="Students" copy="Students this teacher looks after: private 1-to-1 learners and students on each course. Assigning a course student here also gives them the course if they don’t have it.">
              {myStudents.length ? (
                myStudents.map(({ student, courseId }) => (
                  <View key={`${student.id}-${courseId}`} style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.xs }}>
                    <Avatar name={student.fullName || student.email} size={32} />
                    <View style={{ flex: 1 }}>
                      <Txt variant="bodyStrong" numberOfLines={1} onPress={() => router.push({ pathname: "/admin/[id]", params: { id: student.id } })}>{student.fullName || student.email}</Txt>
                      <Txt variant="small" faint>{lessonLabel(courseId)}</Txt>
                    </View>
                    <Button
                      compact
                      kind="ghost"
                      icon="x"
                      label="Remove"
                      onPress={() =>
                        confirm(
                          "Remove this student?",
                          courseId === "private"
                            ? `${student.fullName || student.email} will no longer have 1-to-1 lessons with ${name}.`
                            : `${student.fullName || student.email} will no longer be with ${name} for ${COURSE_TITLES[courseId]}. They keep the course.`,
                          () =>
                            void run("Student removed from this teacher.", () =>
                              courseId === "private"
                                ? updatePrivate.mutateAsync({ id: student.id, data: { teacherId: null } })
                                : unassign.mutateAsync({ data: { studentId: student.id, courseId } }),
                            ),
                        )
                      }
                    />
                  </View>
                ))
              ) : (
                <Txt variant="small" faint>No students assigned yet.</Txt>
              )}
              <View style={{ gap: space.sm, paddingTop: space.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }}>
                <Txt variant="kicker" accent>Assign a student</Txt>
                <Txt variant="small" muted>1. Choose 1-to-1 lessons or a course</Txt>
                <Segmented<CourseId | "private"> value={assignCourse ?? "private"} onChange={setAssignCourse} options={[{ value: "private", label: "1-to-1 lessons" }, ...(courses.data ?? []).map((course) => ({ value: course.id, label: course.title }))]} />
                <Txt variant="small" muted>2. Choose the student</Txt>
                <Field label="Find a student" value={studentSearch} onChangeText={setStudentSearch} placeholder="Name or email" autoCapitalize="none" />
                {studentMatches.length ? (
                  <OptionList options={studentMatches.map((s) => ({ value: s.id, label: s.fullName || s.email, description: currentTeacher(s) ? `Currently with ${currentTeacher(s)}` : s.email }))} value={assignStudent} onChange={setAssignStudent} />
                ) : (
                  <Txt variant="small" faint>No matching students.</Txt>
                )}
                <Button
                  compact
                  label="Assign student"
                  icon="user-plus"
                  disabled={!assignCourse || !assignStudent}
                  loading={assign.isPending || updatePrivate.isPending}
                  onPress={() => {
                    if (!assignCourse || !assignStudent) return;
                    void run("Student assigned.", async () => {
                      const r =
                        assignCourse === "private"
                          ? await updatePrivate.mutateAsync({ id: assignStudent, data: { teacherId: user.id } })
                          : await assign.mutateAsync({ data: { studentId: assignStudent, teacherId: user.id, courseId: assignCourse } });
                      setAssignStudent(null);
                      setStudentSearch("");
                      return r;
                    });
                  }}
                />
              </View>
            </Section>
          ) : null}

          {user.role !== "admin" ? <Section title={user.role === "teacher" ? "Teaching courses" : "Course access"} copy={user.role === "student" ? "Grant access once the institute has verified payment. Leave everything unticked for 1-to-1-only students." : undefined}>
            {(courses.data ?? []).map((course) => (
              <CheckRow key={course.id} checked={access.includes(course.id)} onToggle={() => setAccess((a) => (a.includes(course.id) ? a.filter((x) => x !== course.id) : [...a, course.id]))} label={course.title} description={course.instructorName} />
            ))}
            <Button compact kind="secondary" label="Save course access" loading={updateAccess.isPending} onPress={() => void run("Course access saved.", () => updateAccess.mutateAsync({ id: user.id, data: { courseIds: access } }))} />
          </Section> : null}

          {user.role === "student" && user.courseIds.length ? (
            <Section title="Course teachers" copy="One teacher per course. Each teacher may support many students.">
              {user.courseIds.map((courseId) => {
                const options = teachersFor(courseId);
                return (
                  <View key={courseId} style={{ gap: space.sm, paddingBottom: space.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line }}>
                    <Txt variant="kicker" accent>{COURSE_TITLES[courseId]}</Txt>
                    {options.length ? (
                      <OptionList
                        options={[{ value: "none", label: "No teacher assigned" }, ...options.map((t) => ({ value: t.id, label: t.fullName || t.email }))]}
                        value={assignments[courseId] ?? "none"}
                        onChange={(teacherId) => setAssignments((a) => ({ ...a, [courseId]: teacherId === "none" ? undefined : teacherId }))}
                      />
                    ) : (
                      <Txt variant="small" faint>No active teachers teach this course yet.</Txt>
                    )}
                  </View>
                );
              })}
              <Button
                compact
                kind="secondary"
                label="Save teachers"
                loading={updateAssignments.isPending}
                onPress={() =>
                  void run("Teacher assignments saved.", () =>
                    updateAssignments.mutateAsync({
                      id: user.id,
                      data: { assignments: (Object.entries(assignments) as [CourseId, string | undefined][]).filter((e): e is [CourseId, string] => !!e[1] && user.courseIds.includes(e[0])).map(([courseId, teacherId]) => ({ courseId, teacherId })) },
                    }),
                  )
                }
              />
            </Section>
          ) : null}

          <Section title={inactive ? "Restore account" : "Deactivate account"} copy={inactive ? "Restoring lets this person sign in again." : "Deactivated accounts can’t sign in. You can restore them later."}>
            <Button
              kind={inactive ? "secondary" : "danger"}
              icon={inactive ? "rotate-ccw" : "slash"}
              label={inactive ? "Restore account" : "Deactivate account"}
              loading={updateUser.isPending}
              onPress={() =>
                inactive
                  ? void run("Account restored.", () => updateUser.mutateAsync({ id: user.id, data: { isActive: true } }))
                  : confirm("Deactivate this account?", "They will be signed out and unable to sign in.", () => void run("Account deactivated.", () => updateUser.mutateAsync({ id: user.id, data: { isActive: false } })))
              }
            />
          </Section>

          <Section title="Remove permanently" copy="Deletes the account, their messages and progress. This can’t be undone. To pause someone instead, deactivate them above.">
            <Button
              kind="danger"
              icon="trash-2"
              label="Remove this person"
              loading={removeUser.isPending}
              onPress={() =>
                confirm("Remove permanently?", `${name} and everything in their account will be deleted. This can’t be undone.`, () =>
                  void (async () => {
                    setError("");
                    try {
                      await removeUser.mutateAsync({ id: user.id });
                      await queryClient.invalidateQueries({ queryKey: usersKey });
                      if (router.canGoBack()) router.back();
                      else router.replace("/");
                    } catch (e) {
                      setError(errorMessage(e));
                    }
                  })(),
                )
              }
            />
          </Section>
        </View>
      )}
    </Screen>
  );
}

