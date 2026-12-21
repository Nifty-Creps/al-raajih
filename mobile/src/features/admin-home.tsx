import { Feather } from "@/components/icon";
import * as Clipboard from "expo-clipboard";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import {
  getListAdminUsersQueryKey,
  getListCoursesQueryKey,
  useCreateAccountInvitation,
  useCreateAdminStudent,
  useCreateAdminTeacher,
  useUpdateAdminUserPrivateTeacher,
  listAdminUsers,
  useListAdminUsers,
  useListCourses,
  type AdminUser,
  type CourseId,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Avatar, Button, CheckRow, Chip, EmptyState, ErrorState, Field, Gap, Loading, Notice, OptionList, Screen, Segmented, Sheet, Txt, tap } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { radius, space } from "@/theme";
import { HomeGreeting } from "./space-header";
import { GlancePanel } from "./glance";
import { Headline } from "@/components/ui";
import { t, tr } from "@/lib/i18n";

type Filter = "all" | "student" | "private" | "teacher" | "admin" | "inactive";

function UserRow({ user, first }: { user: AdminUser; first: boolean }) {
  const c = useColors();
  const inactive = !!user.deactivatedAt;
  const courses = user.role === "teacher" ? user.teachingCourseIds : user.courseIds;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Manage ${user.fullName || user.email}`}
      onPress={() => {
        tap();
        router.push({ pathname: "/admin/[id]", params: { id: user.id } });
      }}
      style={({ pressed }) => [{ flexDirection: "row", gap: space.md, alignItems: "center", padding: space.lg, backgroundColor: pressed ? c.raised : c.surface, borderTopWidth: first ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.line, opacity: inactive ? 0.55 : 1 }]}
    >
      <Avatar name={user.fullName || user.email} size={40} />
      <View style={{ flex: 1, gap: 3 }}>
        <Txt variant="bodyStrong" numberOfLines={1}>{user.fullName || "Unnamed account"}</Txt>
        <Txt variant="small" faint numberOfLines={1}>{user.email}</Txt>
        <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", marginTop: 2 }}>
          <Chip label={tr(user.role)} tone={user.role === "admin" ? "accent" : "neutral"} />
          {inactive ? <Chip label="Inactive" tone="danger" /> : !user.emailVerifiedAt ? <Chip label="Unverified" /> : null}
          {courses.length ? <Chip label={`${courses.length} course${courses.length === 1 ? "" : "s"}`} tone="success" /> : null}
          {user.role === "student" && user.courseIds.length && !user.teacherAssignments.length && !user.privateTeacher ? <Chip label="No teacher" icon="alert-circle" /> : null}
          {user.privateTeacher ? <Chip label="Private" icon="user-check" /> : null}
        </View>
      </View>
      <Feather name="chevron-right" size={16} color={c.faint} />
    </Pressable>
  );
}

function CreateSheet({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const courses = useListCourses({ query: { queryKey: getListCoursesQueryKey() } });
  const invite = useCreateAccountInvitation();
  const createStudent = useCreateAdminStudent();
  const createTeacher = useCreateAdminTeacher();
  const [mode, setMode] = useState<"invite" | "student" | "teacher">("invite");
  const [inviteRole, setInviteRole] = useState<"student" | "teacher">("student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [courseIds, setCourseIds] = useState<CourseId[]>([]);
  const [privateTeacher, setPrivateTeacher] = useState<string>("none");
  const setPrivate = useUpdateAdminUserPrivateTeacher();
  const users = useListAdminUsers({ query: { queryKey: getListAdminUsersQueryKey() } });
  const teachers = (users.data ?? []).filter((u) => u.role === "teacher" && !u.deactivatedAt);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [shareable, setShareable] = useState("");
  const busy = invite.isPending || createStudent.isPending || createTeacher.isPending || setPrivate.isPending;

  const toggleCourse = (id: CourseId) => setCourseIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const submit = async () => {
    setError("");
    setSuccess("");
    setShareable("");
    if (!email.trim()) return setError("Enter an email address.");
    try {
      if (mode === "invite") {
        const r = await invite.mutateAsync({ data: { email: email.trim(), role: inviteRole, courseIds } });
        setSuccess(r.message);
      } else {
        if (!fullName.trim()) return setError("Enter the person’s full name.");
        if (!password) return setError("Set a password for the account.");
        const data = { email: email.trim(), fullName: fullName.trim(), password, courseIds };
        if (mode === "student") {
          await createStudent.mutateAsync({ data });
          if (privateTeacher !== "none") {
            const created = (await listAdminUsers()).find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
            if (created) await setPrivate.mutateAsync({ id: created.id, data: { teacherId: privateTeacher } });
          }
        } else await createTeacher.mutateAsync({ data });
        setSuccess(`${mode === "student" ? "Student" : "Teacher"} account created for ${fullName.trim()}.`);
        setShareable(`Al-Raajih Institute sign-in\nEmail: ${email.trim()}\nPassword: ${password}`);
      }
      await queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey() });
      setEmail("");
      setFullName("");
      setPassword("");
      setPrivateTeacher("none");
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <Sheet visible onClose={onClose} kicker="Accounts" title="Add people" footer={<Button label={mode === "invite" ? "Send invitation" : "Create account"} loading={busy} onPress={() => void submit()} />}>
      <Segmented scroll={false} value={mode} onChange={(v) => { setMode(v); setError(""); setSuccess(""); setShareable(""); }} options={[{ value: "invite", label: "Invite" }, { value: "student", label: "Student" }, { value: "teacher", label: "Teacher" }]} />
      <Txt variant="small" muted>
        {mode === "invite" ? "Send an email invitation. They choose their own password." : t("Create a {mode} account directly with a password you share with them.", { mode: tr(mode) })}
      </Txt>
      {mode === "invite" ? <Segmented scroll={false} value={inviteRole} onChange={setInviteRole} options={[{ value: "student", label: "As student" }, { value: "teacher", label: "As teacher" }]} /> : <Field label="Full name" value={fullName} onChangeText={setFullName} />}
      <Field label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      {mode !== "invite" ? <Field label="Password" value={password} onChangeText={setPassword} secure autoComplete="off" /> : null}
      <Txt variant="kicker" muted>{(mode === "invite" ? inviteRole : mode) === "teacher" ? "Teaching courses" : "Course access"}</Txt>
      {(courses.data ?? []).map((course) => (
        <CheckRow key={course.id} checked={courseIds.includes(course.id)} onToggle={() => toggleCourse(course.id)} label={course.title} description={course.instructorName} />
      ))}
      {mode === "student" ? (
        <>
          <Txt variant="small" faint>For a 1-to-1-only student, leave the courses unticked and choose their private teacher below.</Txt>
          <Txt variant="kicker" muted>1-to-1 teacher</Txt>
          <OptionList options={[{ value: "none", label: "No private teacher" }, ...teachers.map((t) => ({ value: t.id, label: t.fullName || t.email }))]} value={privateTeacher} onChange={setPrivateTeacher} />
        </>
      ) : null}
      {error ? <Notice tone="danger">{error}</Notice> : null}
      {success ? <Notice tone="success">{success}</Notice> : null}
      {shareable ? <Button label="Copy sign-in details" icon="copy" kind="secondary" onPress={() => void Clipboard.setStringAsync(shareable)} /> : null}
    </Sheet>
  );
}

export function AdminHome() {
  const c = useColors();
  const users = useListAdminUsers({ query: { queryKey: getListAdminUsersQueryKey() } });
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const all = users.data ?? [];
  const counts = useMemo(
    () => ({
      student: all.filter((u) => u.role === "student" && !u.deactivatedAt).length,
      teacher: all.filter((u) => u.role === "teacher" && !u.deactivatedAt).length,
      inactive: all.filter((u) => u.deactivatedAt).length,
      unverified: all.filter((u) => !u.deactivatedAt && !u.emailVerifiedAt).length,
      unassigned: all.filter((u) => u.role === "student" && !u.deactivatedAt && !u.courseIds.length && !u.privateTeacher).length,
      noTeacher: all.filter((u) => u.role === "student" && !u.deactivatedAt && u.courseIds.length && !u.teacherAssignments.length && !u.privateTeacher).length,
    }),
    [all],
  );
  const list = all.filter((u) => {
    if (filter === "inactive" ? !u.deactivatedAt : filter === "private" ? !u.privateTeacher : filter !== "all" && u.role !== filter) return false;
    const q = search.trim().toLowerCase();
    return !q || `${u.fullName} ${u.email}`.toLowerCase().includes(q);
  });

  return (
    <Screen tabs glow refreshing={users.isRefetching} onRefresh={() => void users.refetch()}>
      <HomeGreeting subtitle="Administration" inbox={false} />
      <Gap size={space.xl} />
      <Headline lead="Institute" em="accounts." variant="display" />
      <Txt muted>Add and remove people, set roles, and put students with their teachers. Tap anyone to manage them.</Txt>
      <Gap size={space.xl} />
      <GlancePanel
        title="Institute at a glance"
        stats={[
          { icon: "book-open", color: c.accent, value: counts.student, label: "Students", hint: "Active learners", active: filter === "student", onPress: () => setFilter(filter === "student" ? "all" : "student") },
          { icon: "award", color: c.success, value: counts.teacher, label: "Teachers", hint: "Teaching team", active: filter === "teacher", onPress: () => setFilter(filter === "teacher" ? "all" : "teacher") },
          { icon: "user-x", color: "#F28B7D", value: counts.inactive, label: "Inactive", hint: counts.inactive ? "Deactivated" : "None", active: filter === "inactive", onPress: () => setFilter(filter === "inactive" ? "all" : "inactive") },
        ]}
        focus={
          counts.unverified
            ? { text: `${counts.unverified} ${counts.unverified === 1 ? "account hasn’t" : "accounts haven’t"} verified their email yet`, icon: "mail" }
            : counts.unassigned
              ? { text: `${counts.unassigned} ${counts.unassigned === 1 ? "student has" : "students have"} no course or 1-to-1 teacher yet`, icon: "alert-circle", onPress: () => setFilter("student") }
              : counts.noTeacher
                ? { text: `${counts.noTeacher} ${counts.noTeacher === 1 ? "student has" : "students have"} a course but no teacher yet`, icon: "user-plus", onPress: () => setFilter("student") }
                : { text: "Every account is verified and assigned", icon: "check-circle" }
        }
      />
      <Gap size={space.lg} />
      <View style={{ flexDirection: "row", gap: space.md }}>
        <Button label="Add people" icon="user-plus" onPress={() => setCreating(true)} style={{ flex: 1 }} />
        <Button label="Studio" icon="book-open" kind="secondary" onPress={() => router.push("/teacher")} />
      </View>
      <Gap size={space.xl} />
      <Field label="Search" value={search} onChangeText={setSearch} placeholder="Name or email" autoCapitalize="none" />
      <Gap size={space.md} />
      <Segmented value={filter} onChange={setFilter} options={[{ value: "all", label: "Everyone" }, { value: "student", label: "Students" }, { value: "private", label: "1-to-1" }, { value: "teacher", label: "Teachers" }, { value: "admin", label: "Admins" }, { value: "inactive", label: "Inactive" }]} />
      <Gap size={space.lg} />
      {users.isLoading ? (
        <Loading label="Loading accounts…" />
      ) : users.error ? (
        <ErrorState message={errorMessage(users.error)} onRetry={() => void users.refetch()} />
      ) : !list.length ? (
        <EmptyState icon="users" title="No accounts match" copy="Try another filter or search." />
      ) : (
        <View style={{ borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, overflow: "hidden" }}>
          {list.map((user, index) => <UserRow key={user.id} user={user} first={index === 0} />)}
        </View>
      )}
      <Txt variant="small" faint style={{ marginTop: space.md }}>{list.length} of {all.length} accounts</Txt>
      {creating ? <CreateSheet onClose={() => setCreating(false)} /> : null}
    </Screen>
  );
}
