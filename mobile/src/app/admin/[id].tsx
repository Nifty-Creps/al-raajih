import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Platform, StyleSheet, View } from "react-native";
import {
  getListAdminUsersQueryKey,
  getListCoursesQueryKey,
  useListAdminUsers,
  useListCourses,
  useUpdateAdminUser,
  useUpdateAdminUserCourseAccess,
  useUpdateAdminUserPrivateTeacher,
  useUpdateAdminUserTeacherAssignments,
  type AdminUser,
  type CourseId,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Avatar, Button, Card, CheckRow, Chip, EmptyState, Gap, Loading, Notice, OptionList, Screen, Segmented, TopBar, Txt } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { COURSE_TITLES } from "@/lib/content";
import { space } from "@/theme";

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
  const user = users.data?.find((u) => u.id === id);
  const teachers = (users.data ?? []).filter((u) => u.role === "teacher" && !u.deactivatedAt);

  const [access, setAccess] = useState<CourseId[]>([]);
  const [assignments, setAssignments] = useState<Partial<Record<CourseId, string>>>({});
  const [privateTeacher, setPrivateTeacher] = useState<string>("none");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (!user) return;
    setAccess(user.role === "teacher" ? user.teachingCourseIds : user.courseIds);
    setAssignments(Object.fromEntries(user.teacherAssignments.map((a) => [a.courseId, a.teacherId])));
    setPrivateTeacher(user.privateTeacher?.teacherId ?? "none");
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
    if (Platform.OS === "web") return onYes();
    Alert.alert(title, message, [{ text: "Cancel", style: "cancel" }, { text: "Continue", style: "destructive", onPress: onYes }]);
  };

  if (users.isLoading) return <Screen tone="night" header={<TopBar title="Account" />}><Loading /></Screen>;
  if (!user) return <Screen tone="night" header={<TopBar title="Account" />}><Gap /><EmptyState icon="user-x" title="Account not found" /></Screen>;

  const isAdmin = user.role === "admin";
  const inactive = !!user.deactivatedAt;
  const teachersFor = (courseId: CourseId) => teachers.filter((t) => t.teachingCourseIds.includes(courseId));

  return (
    <Screen tone="night" header={<TopBar title="Manage account" />}>
      <View style={{ alignItems: "center", gap: space.sm, paddingVertical: space.xl }}>
        <Avatar name={user.fullName || user.email} size={72} />
        <Txt variant="title" center>{user.fullName || "Unnamed account"}</Txt>
        <Txt muted selectable>{user.email}</Txt>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <Chip label={user.role} tone="accent" />
          <Chip label={user.emailVerifiedAt ? "Verified" : "Unverified"} tone={user.emailVerifiedAt ? "success" : "neutral"} />
          {inactive ? <Chip label="Inactive" tone="danger" /> : null}
        </View>
        <Txt variant="small" faint>Joined {new Date(user.createdAt).toLocaleDateString()}</Txt>
      </View>
      {error ? <Notice tone="danger">{error}</Notice> : null}
      {saved ? <Notice tone="success">{saved}</Notice> : null}
      <Gap />
      {isAdmin ? (
        <Notice>Administrator accounts are managed through the server’s admin allowlist and can’t be edited here.</Notice>
      ) : (
        <View style={{ gap: space.lg }}>
          <Section title="Role" copy="Teachers can manage lessons, live classes and resources for their courses.">
            <Segmented
              scroll={false}
              value={user.role as "student" | "teacher"}
              onChange={(role) => confirm("Change role?", `${user.fullName || user.email} will become a ${role}.`, () => void run("Role updated.", () => updateUser.mutateAsync({ id: user.id, data: { role } })))}
              options={[{ value: "student", label: "Student" }, { value: "teacher", label: "Teacher" }]}
            />
          </Section>

          <Section title={user.role === "teacher" ? "Teaching courses" : "Course access"} copy={user.role === "student" ? "Grant access once the institute has verified payment." : undefined}>
            {(courses.data ?? []).map((course) => (
              <CheckRow key={course.id} checked={access.includes(course.id)} onToggle={() => setAccess((a) => (a.includes(course.id) ? a.filter((x) => x !== course.id) : [...a, course.id]))} label={course.title} description={course.instructorName} />
            ))}
            <Button compact kind="secondary" label="Save course access" loading={updateAccess.isPending} onPress={() => void run("Course access saved.", () => updateAccess.mutateAsync({ id: user.id, data: { courseIds: access } }))} />
          </Section>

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

          {user.role === "student" ? (
            <Section title="Private teacher" copy="Private learners see one-to-one sessions and can message this teacher.">
              <OptionList options={[{ value: "none", label: "No private teacher" }, ...teachers.map((t) => ({ value: t.id, label: t.fullName || t.email }))]} value={privateTeacher} onChange={setPrivateTeacher} />
              <Button compact kind="secondary" label="Save private teacher" loading={updatePrivate.isPending} onPress={() => void run("Private teacher saved.", () => updatePrivate.mutateAsync({ id: user.id, data: { teacherId: privateTeacher === "none" ? null : privateTeacher } }))} />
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
        </View>
      )}
    </Screen>
  );
}

