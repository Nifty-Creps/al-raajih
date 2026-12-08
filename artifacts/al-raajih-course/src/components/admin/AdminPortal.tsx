import { useMemo, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight, ArrowUpRight, BookOpen, Check, CheckCircle2, ChevronDown, CircleAlert,
  Clock3, Copy, GraduationCap, LogOut, Mail, Plus, Search, ShieldCheck, SlidersHorizontal, UsersRound, UserRound, X,
} from "lucide-react";
import {
  getListAdminUsersQueryKey, getListCoursesQueryKey, useCreateAccountInvitation, useCreateAdminStudent, useCreateAdminTeacher,
  useListAdminUsers, useListCourses, useUpdateAdminUser, useUpdateAdminUserCourseAccess,
  useUpdateAdminUserTeacherAssignments, useUpdateAdminUserPrivateTeacher, type AdminStudentTeacherAssignmentInput,
  type AdminUser, type Course, type CourseId,
} from "@workspace/api-client-react";
import "./AdminPortal.css";
import { useAppAuth } from "@/hooks/auth-context";

const ADMIN_LOGO_URL = `${import.meta.env.BASE_URL}images/al-raajih-logo-forest.png`;

type AccountFilter = "all" | "student" | "teacher" | "inactive";
type Page = "accounts" | "teaching";

function errorText(error: unknown, fallback: string) {
  if (error && typeof error === "object") {
    const value = error as { data?: { error?: unknown }; message?: unknown };
    if (typeof value.data?.error === "string" && value.data.error.trim()) return value.data.error;
    if (typeof value.message === "string" && value.message.trim()) return value.message;
  }
  return fallback;
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

function displayDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en", {
    month: "short", day: "numeric", year: "numeric",
  }).format(date);
}

function AccountRow({
  user, courses, updating, accessUpdating, teacherUpdating, privateTeacherUpdating, onRoleChange, onDeactivate, onRestore, onManageCourses, onManageTeachers, onManagePrivateTeacher,
}: {
  user: AdminUser;
  courses: Course[];
  updating: boolean;
  accessUpdating: boolean;
  teacherUpdating: boolean;
  privateTeacherUpdating: boolean;
  onRoleChange: (user: AdminUser, role: "student" | "teacher") => void;
  onDeactivate: (user: AdminUser) => void;
  onRestore: (user: AdminUser) => void;
  onManageCourses: (user: AdminUser) => void;
  onManageTeachers: (user: AdminUser) => void;
  onManagePrivateTeacher: (user: AdminUser) => void;
}) {
  const inactive = Boolean(user.deactivatedAt);
  const isAdmin = user.role === "admin";
  const assigned = user.role === "teacher" ? user.teachingCourseIds : user.courseIds;
  const assignedNames = courses.filter((course) => assigned.includes(course.id));
  return (
    <article className={`admin-account-row${inactive ? " is-inactive" : ""}`} role="row" data-testid={`row-account-${user.id}`}>
      <div className="admin-person" role="cell">
        <span className={`admin-avatar ${user.role}`} aria-hidden="true">{initials(user.fullName) || "?"}</span>
        <div className="admin-person-copy">
          <strong data-testid={`text-account-name-${user.id}`}>{user.fullName || "Unnamed account"}</strong>
          <span data-testid={`text-account-email-${user.id}`}>{user.email}</span>
        </div>
      </div>
      <div className="admin-role-cell" role="cell">
        {isAdmin ? <span className="admin-role admin-role-admin"><ShieldCheck size={14} /> Administrator</span> : (
          <label className="admin-role-control">
            <span className={`admin-role admin-role-${user.role}`}><span className="role-dot" />{user.role}</span>
            <span className="admin-select-wrap">
              <select aria-label={`Change ${user.fullName || user.email} role`} value={user.role} disabled={updating || inactive}
                onChange={(event) => onRoleChange(user, event.target.value as "student" | "teacher")} data-testid={`select-role-${user.id}`}>
                <option value="student">Student</option><option value="teacher">Teacher</option>
              </select><ChevronDown size={13} aria-hidden="true" />
            </span>
          </label>
        )}
      </div>
      <div className="admin-status-cell" role="cell">
        <span className={`admin-state ${inactive ? "state-inactive" : "state-active"}`} data-testid={`status-account-${user.id}`}>
          <span className="state-dot" />{inactive ? "Inactive" : "Active"}
        </span>
        <span className={`admin-verification ${user.emailVerifiedAt ? "verified" : ""}`} data-testid={`text-verification-${user.id}`}>
          {user.emailVerifiedAt ? <><Check size={13} /> Verified</> : <><Clock3 size={13} /> Pending</>}
        </span>
      </div>
      <div className="admin-course-cell" role="cell">
        <button className="course-access-button" type="button" onClick={() => onManageCourses(user)} disabled={isAdmin || accessUpdating}
          aria-label={`Manage courses for ${user.fullName || user.email}`} data-testid={`button-manage-courses-${user.id}`}>
          <BookOpen size={14} /><span>{isAdmin ? "Protected" : assignedNames.length ? `${assignedNames.length} ${assignedNames.length === 1 ? "course" : "courses"}` : "Assign courses"}</span>
          {!isAdmin && <ArrowRight size={13} />}
        </button>
        {user.role === "student" && !isAdmin && assignedNames.length > 0 && <button className="teacher-assignment-button" type="button" onClick={() => onManageTeachers(user)} disabled={inactive || teacherUpdating}
          aria-label={`Assign teachers for ${user.fullName || user.email}`} data-testid={`button-manage-teachers-${user.id}`}>
          <GraduationCap size={13} /><span>{teacherUpdating ? "Saving…" : "Assign teacher"}</span>
        </button>}
        {user.role === "student" && !isAdmin && <button className="teacher-assignment-button" type="button" onClick={() => onManagePrivateTeacher(user)} disabled={inactive || privateTeacherUpdating}
          aria-label={`Assign private teacher for ${user.fullName || user.email}`} data-testid={`button-manage-private-teacher-${user.id}`}>
          <UserRound size={13} /><span>{privateTeacherUpdating ? "Saving…" : user.privateTeacher?.teacherName || "Private teacher"}</span>
        </button>}
        {assignedNames.length > 0 && <small>{user.role === "student"
          ? assignedNames.map((course) => {
            const teacher = user.teacherAssignments.find((assignment) => assignment.courseId === course.id);
            return `${course.title}: ${teacher?.teacherName ?? "No teacher"}`;
          }).join(" · ")
          : assignedNames.map((course) => course.title).join(", ")}</small>}
      </div>
      <div className="admin-date-cell" role="cell" data-testid={`text-created-${user.id}`}>{displayDate(user.createdAt)}</div>
      <div className="admin-actions" role="cell">
        {isAdmin ? <span className="admin-protected">Protected</span> : inactive ? (
          <button className="admin-action-button restore" onClick={() => onRestore(user)} disabled={updating} data-testid={`button-restore-${user.id}`}>{updating ? "Restoring…" : "Restore"}</button>
        ) : (
          <button className="admin-action-button" onClick={() => onDeactivate(user)} disabled={updating} data-testid={`button-deactivate-${user.id}`}>{updating ? "Saving…" : "Deactivate"}</button>
        )}
      </div>
    </article>
  );
}

export default function AdminPortal() {
  const { signOut } = useAppAuth();
  const queryClient = useQueryClient();
  const usersQuery = useListAdminUsers();
  const coursesQuery = useListCourses();
  const updateUser = useUpdateAdminUser();
  const updateCourseAccess = useUpdateAdminUserCourseAccess();
  const updateTeacherAssignments = useUpdateAdminUserTeacherAssignments();
  const updatePrivateTeacher = useUpdateAdminUserPrivateTeacher();
  const createInvitation = useCreateAccountInvitation();
  const createStudentAccount = useCreateAdminStudent();
  const createTeacherAccount = useCreateAdminTeacher();
  const [activePage, setActivePage] = useState<Page>("accounts");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<AccountFilter>("all");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"student" | "teacher">("student");
  const [inviteCourses, setInviteCourses] = useState<CourseId[]>([]);
  const [inviteError, setInviteError] = useState("");
  const [inviteSuccess, setInviteSuccess] = useState("");
  const [createStudentOpen, setCreateStudentOpen] = useState(false);
  const [studentFullName, setStudentFullName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPassword, setStudentPassword] = useState("");
  const [studentPasswordConfirm, setStudentPasswordConfirm] = useState("");
  const [studentCourseIds, setStudentCourseIds] = useState<CourseId[]>([]);
  const [createStudentError, setCreateStudentError] = useState("");
  const [createTeacherOpen, setCreateTeacherOpen] = useState(false);
  const [teacherFullName, setTeacherFullName] = useState("");
  const [teacherEmail, setTeacherEmail] = useState("");
  const [teacherPassword, setTeacherPassword] = useState("");
  const [teacherPasswordConfirm, setTeacherPasswordConfirm] = useState("");
  const [teacherCourseIds, setTeacherCourseIds] = useState<CourseId[]>([]);
  const [createTeacherError, setCreateTeacherError] = useState("");
  const [teacherCredentials, setTeacherCredentials] = useState<{ email: string; password: string; fullName: string } | null>(null);
  const [teacherCredentialsCopied, setTeacherCredentialsCopied] = useState(false);
  const [mutationError, setMutationError] = useState("");
  const [mutationSuccess, setMutationSuccess] = useState("");
  const [pendingDeactivate, setPendingDeactivate] = useState<AdminUser | null>(null);
  const [courseEditor, setCourseEditor] = useState<AdminUser | null>(null);
  const [editingCourseIds, setEditingCourseIds] = useState<CourseId[]>([]);
  const [teacherEditor, setTeacherEditor] = useState<AdminUser | null>(null);
  const [privateTeacherEditor, setPrivateTeacherEditor] = useState<AdminUser | null>(null);
  const [editingPrivateTeacherId, setEditingPrivateTeacherId] = useState("");
  const [editingTeacherAssignments, setEditingTeacherAssignments] = useState<AdminStudentTeacherAssignmentInput[]>([]);
  const users = usersQuery.data ?? [];
  const courses = coursesQuery.data ?? [];

  const counts = useMemo(() => ({
    all: users.length, students: users.filter((user) => user.role === "student").length,
    teachers: users.filter((user) => user.role === "teacher").length,
    inactive: users.filter((user) => Boolean(user.deactivatedAt)).length,
  }), [users]);
  const filteredUsers = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    return users.filter((user) => {
      if (filter === "student" && user.role !== "student") return false;
      if (filter === "teacher" && user.role !== "teacher") return false;
      if (filter === "inactive" && !user.deactivatedAt) return false;
      return !normalized || `${user.fullName} ${user.email}`.toLowerCase().includes(normalized);
    });
  }, [users, search, filter]);

  function updateAccount(user: AdminUser, data: { role?: "student" | "teacher"; isActive?: boolean }) {
    setMutationError(""); setMutationSuccess("");
    updateUser.mutate({ id: user.id, data }, {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey() });
        setMutationSuccess("Account details updated.");
      },
      onError: (error) => setMutationError(errorText(error, "We could not update this account. Please try again.")),
    });
  }

  function inviteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = inviteEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInviteError("Enter a valid email address."); setInviteSuccess(""); return;
    }
    if (inviteRole === "teacher" && !inviteCourses.length) {
      setInviteError("Choose at least one course for this invitation."); setInviteSuccess(""); return;
    }
    setInviteError(""); setInviteSuccess("");
    createInvitation.mutate({ data: { email, role: inviteRole, courseIds: inviteCourses } }, {
      onSuccess: (receipt) => {
        setInviteSuccess(receipt.message || `Invitation sent to ${receipt.email}.`);
        setInviteEmail(""); setInviteCourses([]);
        void queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey() });
      },
      onError: (error) => setInviteError(errorText(error, "The invitation could not be sent. Please try again.")),
    });
  }

  function openCreateStudent() {
    setMutationError("");
    setMutationSuccess("");
    setCreateStudentError("");
    setStudentFullName("");
    setStudentEmail("");
    setStudentPassword("");
    setStudentPasswordConfirm("");
    setStudentCourseIds([]);
    setCreateStudentOpen(true);
  }

  function closeCreateStudent() {
    if (createStudentAccount.isPending) return;
    setCreateStudentOpen(false);
    setCreateStudentError("");
    setStudentPassword("");
    setStudentPasswordConfirm("");
  }

  function submitStudentAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = studentEmail.trim().toLowerCase();
    const fullName = studentFullName.trim();
    if (fullName.length < 2) {
      setCreateStudentError("Enter the student’s full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setCreateStudentError("Enter a valid email address to use as the username.");
      return;
    }
    if (studentPassword.length < 1 || studentPassword.length > 128) {
      setCreateStudentError("Enter a password of 1 to 128 characters.");
      return;
    }
    if (studentPassword !== studentPasswordConfirm) {
      setCreateStudentError("The passwords do not match.");
      return;
    }

    setCreateStudentError("");
    setMutationError("");
    setMutationSuccess("");
    createStudentAccount.mutate({
      data: {
        email,
        fullName,
        password: studentPassword,
        courseIds: studentCourseIds,
      },
    }, {
      onSuccess: (result) => {
        void queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey() });
        setCreateStudentOpen(false);
        setStudentFullName("");
        setStudentEmail("");
        setStudentPassword("");
        setStudentPasswordConfirm("");
        setStudentCourseIds([]);
        setSearch(email);
        setFilter("student");
        setMutationSuccess(result.message || "Student account created.");
      },
      onError: (error) => setCreateStudentError(errorText(error, "The student account could not be created. Please try again.")),
    });
  }

  function openCreateTeacher() {
    setMutationError("");
    setMutationSuccess("");
    setCreateTeacherError("");
    setTeacherFullName("");
    setTeacherEmail("");
    setTeacherPassword("");
    setTeacherPasswordConfirm("");
    setTeacherCourseIds([]);
    setTeacherCredentials(null);
    setTeacherCredentialsCopied(false);
    setCreateTeacherOpen(true);
  }

  function closeCreateTeacher() {
    if (createTeacherAccount.isPending) return;
    setCreateTeacherOpen(false);
    setCreateTeacherError("");
    setTeacherFullName("");
    setTeacherEmail("");
    setTeacherPassword("");
    setTeacherPasswordConfirm("");
    setTeacherCourseIds([]);
    setTeacherCredentials(null);
    setTeacherCredentialsCopied(false);
  }

  function submitTeacherAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = teacherEmail.trim().toLowerCase();
    const fullName = teacherFullName.trim();
    if (fullName.length < 2) {
      setCreateTeacherError("Enter the teacher’s full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setCreateTeacherError("Enter a valid email address to use as the username.");
      return;
    }
    if (teacherPassword.length < 1 || teacherPassword.length > 128) {
      setCreateTeacherError("Enter a password of 1 to 128 characters.");
      return;
    }
    if (teacherPassword !== teacherPasswordConfirm) {
      setCreateTeacherError("The passwords do not match.");
      return;
    }
    setCreateTeacherError("");
    createTeacherAccount.mutate({
      data: {
        email,
        fullName,
        password: teacherPassword,
        courseIds: teacherCourseIds,
      },
    }, {
      onSuccess: (result) => {
        void queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey() });
        setSearch(email);
        setFilter("teacher");
        setTeacherCredentials({ email, password: teacherPassword, fullName });
        setTeacherCredentialsCopied(false);
        setMutationSuccess(result.message || "Teacher account created.");
      },
      onError: (error) => setCreateTeacherError(errorText(error, "The teacher account could not be created. Please try again.")),
    });
  }

  async function copyTeacherCredentials() {
    if (!teacherCredentials) return;
    try {
      await navigator.clipboard.writeText(
        `Al-Raajih Institute teacher account\nName: ${teacherCredentials.fullName}\nEmail: ${teacherCredentials.email}\nPassword: ${teacherCredentials.password}`,
      );
      setCreateTeacherError("");
      setTeacherCredentialsCopied(true);
    } catch {
      setCreateTeacherError("Clipboard access is unavailable. Select and copy the credentials manually.");
    }
  }

  function saveCourseAccess() {
    if (!courseEditor) return;
    setMutationError(""); setMutationSuccess("");
    updateCourseAccess.mutate({ id: courseEditor.id, data: { courseIds: editingCourseIds } }, {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey() });
        setMutationSuccess(`Course access updated for ${courseEditor.fullName || courseEditor.email}.`);
        setCourseEditor(null);
      },
      onError: (error) => setMutationError(errorText(error, "We could not update course access. Please try again.")),
    });
  }

  function saveTeacherAssignments() {
    if (!teacherEditor) return;
    setMutationError(""); setMutationSuccess("");
    updateTeacherAssignments.mutate({ id: teacherEditor.id, data: { assignments: editingTeacherAssignments } }, {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey() });
        setMutationSuccess(`Teacher assignments updated for ${teacherEditor.fullName || teacherEditor.email}.`);
        setTeacherEditor(null);
      },
      onError: (error) => setMutationError(errorText(error, "We could not update teacher assignments. Please try again.")),
    });
  }

  function savePrivateTeacher() {
    if (!privateTeacherEditor) return;
    setMutationError(""); setMutationSuccess("");
    updatePrivateTeacher.mutate({
      id: privateTeacherEditor.id,
      data: { teacherId: editingPrivateTeacherId || null },
    }, {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey() });
        setMutationSuccess(`Private teacher updated for ${privateTeacherEditor.fullName || privateTeacherEditor.email}.`);
        setPrivateTeacherEditor(null);
      },
      onError: (error) => setMutationError(errorText(error, "We could not update this private teacher. Please try again.")),
    });
  }

  function changeTeacherAssignment(courseId: CourseId, teacherId: string) {
    setEditingTeacherAssignments((current) => [
      ...current.filter((assignment) => assignment.courseId !== courseId),
      ...(teacherId ? [{ courseId, teacherId }] : []),
    ]);
  }

  const queryError = usersQuery.error ? errorText(usersQuery.error, "We could not load the account directory.") : "";
  const coursesError = coursesQuery.error ? errorText(coursesQuery.error, "We could not load courses.") : "";
  const toggleCourse = (id: CourseId, list: CourseId[], setList: (next: CourseId[]) => void) =>
    setList(list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);

  return (
    <main className="admin-portal" data-admin-page={activePage} data-testid="admin-portal">
      <header className="admin-topbar">
        <a className="admin-brand" href="/admin" aria-label="Al-Raajih Institute admin home" data-testid="link-admin-home">
          <img src={ADMIN_LOGO_URL} alt="" />
        </a>
        <nav className="admin-page-switcher admin-floating-nav" aria-label="Admin pages">
          <button type="button" className={activePage === "accounts" ? "is-current" : ""} aria-pressed={activePage === "accounts"}
            onClick={() => setActivePage("accounts")} aria-label="Accounts" data-testid="nav-accounts"><UsersRound size={15} aria-hidden="true" /><span>Accounts</span></button>
          <button type="button" className={activePage === "teaching" ? "is-current" : ""} aria-pressed={activePage === "teaching"}
            onClick={() => setActivePage("teaching")} aria-label="Invite people" data-testid="nav-teacher-studio"><GraduationCap size={15} aria-hidden="true" /><span>Invite people</span></button>
        </nav>
        <button className="admin-signout" type="button" aria-label="Sign out" onClick={() => void signOut()} data-testid="button-admin-signout"><LogOut size={15} /> <span>Sign out</span></button>
      </header>

      <div className="admin-layout">
        <section className="admin-main">
          <div className="admin-heading-row">
            <div>
              <p className="admin-eyebrow">ADMIN <span>/</span> {activePage === "accounts" ? "PEOPLE & ACCESS" : "INVITATIONS"}</p>
              <h1>{activePage === "accounts" ? "People & access" : "Invite people"}</h1>
              <p className="admin-intro">{activePage === "accounts"
                ? "Manage student and teacher accounts, roles, and course access."
                : "Create course invitations and assign the right role and courses."}</p>
            </div>
          </div>

          <div className="admin-overview" aria-label="Account totals">
            <div className="overview-item primary-total" data-testid="total-accounts"><span className="overview-label">REGISTERED ACCOUNTS</span><strong>{usersQuery.isLoading ? "—" : counts.all}</strong><span className="overview-foot">Across the institute</span></div>
            <div className="overview-item" data-testid="total-students"><span className="overview-label"><span className="mini-dot student-dot" /> STUDENTS</span><strong>{usersQuery.isLoading ? "—" : counts.students}</strong><span className="overview-foot">Learning with us</span></div>
            <div className="overview-item" data-testid="total-teachers"><span className="overview-label"><span className="mini-dot teacher-dot" /> TEACHERS</span><strong>{usersQuery.isLoading ? "—" : counts.teachers}</strong><span className="overview-foot">Guiding the study</span></div>
            <div className="overview-item" data-testid="total-inactive"><span className="overview-label"><span className="mini-dot inactive-dot" /> PAUSED</span><strong>{usersQuery.isLoading ? "—" : counts.inactive}</strong><span className="overview-foot">Inactive accounts</span></div>
          </div>

          {(mutationError || mutationSuccess) && <div className={`admin-alert ${mutationError ? "error-alert" : "success-alert"}`} role={mutationError ? "alert" : "status"} data-testid={mutationError ? "status-update-error" : "status-update-success"}>
            {mutationError ? <CircleAlert size={16} /> : <CheckCircle2 size={16} />}{mutationError || mutationSuccess}
            <button type="button" onClick={() => { setMutationError(""); setMutationSuccess(""); }} aria-label="Dismiss notification"><X size={15} /></button>
          </div>}

          {activePage === "accounts" ? (
            <section className="directory-panel" aria-labelledby="directory-title">
              <div className="panel-heading">
                <div><p className="panel-kicker">DIRECTORY <span className="panel-kicker-line" /></p><h2 id="directory-title">Account directory</h2><p className="panel-subtitle">A clear view of each person’s status and course access.</p></div>
                <div className="panel-heading-tools">
                  <button type="button" className="admin-button secondary" onClick={openCreateTeacher} data-testid="button-open-create-teacher"><Plus size={15} />Create teacher</button>
                  <button type="button" className="admin-button primary-action" onClick={openCreateStudent} data-testid="button-open-create-student"><Plus size={15} />Create student</button>
                  <span className="directory-count" data-testid="text-filtered-count"><strong>{filteredUsers.length}</strong> <span>shown</span></span>
                </div>
              </div>
              <div className="directory-toolbar">
                <label className="admin-search"><Search size={17} aria-hidden="true" />
                  <input type="search" placeholder="Search name or email" aria-label="Search accounts by name or email" value={search}
                    onChange={(event) => setSearch(event.target.value)} data-testid="input-account-search" />
                  {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search" data-testid="button-clear-search"><X size={15} /></button>}
                </label>
                <div className="filter-tabs" role="group" aria-label="Filter accounts by role or status"><SlidersHorizontal size={14} aria-hidden="true" />
                  {([["all", "Everyone"], ["student", "Students"], ["teacher", "Teachers"], ["inactive", "Paused"]] as const).map(([value, label]) => (
                    <button key={value} type="button" className={filter === value ? "selected" : ""} aria-pressed={filter === value}
                      onClick={() => setFilter(value)} data-testid={`filter-${value}`}>{label}</button>
                  ))}
                </div>
              </div>
              {usersQuery.isLoading ? <div className="admin-loading-list" role="status" aria-label="Loading accounts" data-testid="loading-accounts">
                {[0, 1, 2, 3, 4].map((item) => <div className="admin-skeleton-row" key={item}><i /><span><b /><em /></span><i /><i /><i /></div>)}
              </div> : usersQuery.isError ? <div className="admin-state-panel error-state" role="alert" data-testid="status-list-error">
                <span className="state-panel-icon"><CircleAlert size={20} /></span><h3>Directory unavailable</h3><p>{queryError}</p>
                <button type="button" className="admin-button secondary" onClick={() => void usersQuery.refetch()} data-testid="button-retry-accounts">Try again</button>
              </div> : filteredUsers.length === 0 ? <div className="admin-state-panel" data-testid="empty-accounts">
                <span className="state-panel-icon"><UsersRound size={20} /></span><h3>{users.length ? "No accounts match" : "The directory is quiet"}</h3>
                <p>{users.length ? "Try another name or choose a different filter." : "As learners and teachers join, their access will appear here."}</p>
                {users.length > 0 && (search || filter !== "all") && <button type="button" className="admin-text-button" onClick={() => { setSearch(""); setFilter("all"); }} data-testid="button-reset-filters">Clear filters</button>}
              </div> : (
                <div className="admin-directory" role="table" aria-label="Course accounts">
                  <div className="admin-table-head" role="row"><span role="columnheader">ACCOUNT</span><span role="columnheader">ROLE</span><span role="columnheader">STATUS</span><span role="columnheader">COURSE ACCESS</span><span role="columnheader">JOINED</span><span role="columnheader">MANAGE</span></div>
                  <div className="admin-account-list" role="rowgroup">{filteredUsers.map((user) => <AccountRow key={user.id} user={user} courses={courses}
                    updating={updateUser.isPending && updateUser.variables?.id === user.id}
                    accessUpdating={updateCourseAccess.isPending && updateCourseAccess.variables?.id === user.id}
                    teacherUpdating={updateTeacherAssignments.isPending && updateTeacherAssignments.variables?.id === user.id}
                    privateTeacherUpdating={updatePrivateTeacher.isPending && updatePrivateTeacher.variables?.id === user.id}
                    onRoleChange={(account, role) => updateAccount(account, { role })} onDeactivate={setPendingDeactivate}
                    onRestore={(account) => updateAccount(account, { isActive: true })}
                    onManageCourses={(account) => { setCourseEditor(account); setEditingCourseIds(account.role === "teacher" ? account.teachingCourseIds : account.courseIds); }}
                    onManageTeachers={(account) => { setTeacherEditor(account); setEditingTeacherAssignments(account.teacherAssignments.map(({ courseId, teacherId }) => ({ courseId, teacherId }))); }}
                    onManagePrivateTeacher={(account) => { setPrivateTeacherEditor(account); setEditingPrivateTeacherId(account.privateTeacher?.teacherId ?? ""); }} />)}</div>
                </div>
              )}
              {coursesQuery.isError && <div className="admin-alert error-alert course-load-alert" role="alert"><CircleAlert size={15} />{coursesError}</div>}
              <div className="directory-footnote"><ShieldCheck size={15} /><span>Administrator access is protected. Course assignments are editable for learner and teacher accounts.</span></div>
            </section>
          ) : (
            <div className="teaching-layout">
              <section className="invite-panel" aria-labelledby="invite-title">
                <div className="invite-panel-heading"><span className="invite-icon"><Mail size={19} /></span><span className="invite-step">01 <i /> INVITATION</span></div>
                <p className="panel-kicker">A CONSIDERED FIRST STEP</p><h2 id="invite-title">Invite someone in</h2>
                <p className="invite-description">Send a secure signup link. They’ll choose their own name and password, then verify their email.</p>
                <form onSubmit={inviteAccount} noValidate>
                  <label htmlFor="invite-email">Email address</label>
                  <div className="invite-input-wrap"><Mail size={15} /><input id="invite-email" type="email" autoComplete="email" placeholder="name@example.com"
                    value={inviteEmail} onChange={(event) => { setInviteEmail(event.target.value); setInviteError(""); }}
                    aria-invalid={!!inviteError} aria-describedby={inviteError ? "invite-error" : undefined} data-testid="input-invitation-email" /></div>
                  <label htmlFor="invite-role">Account role</label>
                  <div className="invite-role-wrap"><select id="invite-role" value={inviteRole} onChange={(event) => setInviteRole(event.target.value as "student" | "teacher")} data-testid="select-invitation-role">
                    <option value="student">Student</option><option value="teacher">Teacher</option>
                  </select><ChevronDown size={15} aria-hidden="true" /></div>
                  <fieldset className="course-choice">
                    <legend>Course access <span>Choose one or more</span></legend>
                    {coursesQuery.isLoading ? <div className="course-loading" role="status">Loading available courses…</div> : coursesQuery.isError ? <p className="course-inline-error" role="alert">{coursesError}</p> : courses.length === 0 ? <p className="course-inline-error">No courses are currently available.</p> : (
                      <div className="course-check-list">{courses.map((course) => <label className="course-check" key={course.id}>
                        <input type="checkbox" checked={inviteCourses.includes(course.id)} onChange={() => toggleCourse(course.id, inviteCourses, setInviteCourses)} data-testid={`checkbox-invite-course-${course.id}`} />
                        <span className="custom-check"><Check size={12} /></span><span className="course-check-copy"><strong>{course.title}</strong><small>{course.instructorName}</small></span><BookOpen size={15} className="course-check-icon" />
                      </label>)}</div>
                    )}
                  </fieldset>
                  {inviteError && <p className="invite-feedback invite-error" id="invite-error" role="alert" data-testid="status-invite-error">{inviteError}</p>}
                  {inviteSuccess && <p className="invite-feedback invite-success" role="status" data-testid="status-invite-success"><CheckCircle2 size={16} /><span>{inviteSuccess}</span></p>}
                  <button className="admin-button invite-submit" type="submit" disabled={createInvitation.isPending || coursesQuery.isLoading || courses.length === 0} data-testid="button-send-invitation">
                    {createInvitation.isPending ? <><span className="button-loader" />Sending invitation…</> : <>Send secure invitation <ArrowUpRight size={16} /></>}
                  </button>
                </form>
                <div className="invite-note"><ShieldCheck size={15} /><span>{inviteRole === "student"
                  ? "Leave courses unselected for a private-lessons-only student. Assign their private teacher after signup."
                  : "Only selected courses will be visible to this teacher."}</span></div>
              </section>
              <aside className="teaching-aside">
                <div className="invite-explainer"><span className="explainer-index">HOW IT WORKS</span><div className="explainer-step"><span>1</span><p><strong>Choose a role and course</strong><small>Access is scoped from the start.</small></p></div><div className="explainer-step"><span>2</span><p><strong>Send their secure link</strong><small>The invitation goes straight to their inbox.</small></p></div><div className="explainer-step"><span>3</span><p><strong>They complete signup</strong><small>Name, password, and email verification are theirs.</small></p></div></div>
                <div className="studio-card"><div className="studio-card-top"><span className="studio-emblem"><GraduationCap size={20} /></span><span className="studio-tag">TEACHING SPACE</span></div><h3>Support the people who teach.</h3><p>Open the teacher studio to manage lessons and guide the learning journey.</p><a href="/teacher" data-testid="link-open-teacher-studio">Open teacher studio <ArrowUpRight size={15} /></a><span className="studio-decoration" aria-hidden="true">ط</span></div>
              </aside>
            </div>
          )}
          <footer className="admin-footer"><span>AL-RAAJIH INSTITUTE</span><span>ADMIN · TUHFATUL ATFAAL</span></footer>
        </section>
      </div>

      {createStudentOpen && <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeCreateStudent(); }}>
        <section className="admin-confirm-dialog student-create-dialog" role="dialog" aria-modal="true" aria-labelledby="create-student-title" data-testid="dialog-create-student">
          <button className="dialog-close" type="button" onClick={closeCreateStudent} disabled={createStudentAccount.isPending} aria-label="Close create student form" data-testid="button-close-create-student"><X size={17} /></button>
          <span className="dialog-symbol access-symbol"><UsersRound size={21} /></span><p className="panel-kicker">DIRECT ACCOUNT</p><h2 id="create-student-title">Create a student</h2>
          <p>The email address is their username. The student can sign in as soon as the account is created; share the initial password with them directly.</p>
          <form className="student-account-form" onSubmit={submitStudentAccount} noValidate>
            <div className="student-account-fields">
              <label htmlFor="new-student-name">Full name
                <input id="new-student-name" type="text" autoComplete="name" maxLength={100} value={studentFullName}
                  onChange={(event) => { setStudentFullName(event.target.value); setCreateStudentError(""); }}
                  required data-testid="input-new-student-name" />
              </label>
              <label htmlFor="new-student-email">Username (email address)
                <input id="new-student-email" type="email" autoComplete="email" maxLength={254} placeholder="name@example.com" value={studentEmail}
                  onChange={(event) => { setStudentEmail(event.target.value); setCreateStudentError(""); }}
                  required data-testid="input-new-student-email" />
              </label>
              <label htmlFor="new-student-password">Initial password
                <input id="new-student-password" type="password" autoComplete="new-password" maxLength={128} value={studentPassword}
                  onChange={(event) => { setStudentPassword(event.target.value); setCreateStudentError(""); }}
                  required data-testid="input-new-student-password" />
                <small>Up to 128 characters. It will not be emailed or shown after this form closes.</small>
              </label>
              <label htmlFor="new-student-password-confirm">Confirm password
                <input id="new-student-password-confirm" type="password" autoComplete="new-password" maxLength={128} value={studentPasswordConfirm}
                  onChange={(event) => { setStudentPasswordConfirm(event.target.value); setCreateStudentError(""); }}
                  required data-testid="input-new-student-password-confirm" />
              </label>
            </div>
            <fieldset className="course-choice dialog-course-choice">
              <legend>Course access <span>Optional</span></legend>
              {coursesQuery.isLoading ? <div className="course-loading" role="status">Loading available courses…</div> : coursesQuery.isError ? (
                <div className="course-inline-error" role="alert">{coursesError} <button type="button" className="admin-text-button" onClick={() => void coursesQuery.refetch()}>Retry</button></div>
              ) : courses.length === 0 ? <p className="course-inline-error">No courses are available. This account will be private-lessons-only until course access is assigned.</p> : (
                <div className="course-check-list">{courses.map((course) => <label className="course-check" key={course.id}>
                  <input type="checkbox" checked={studentCourseIds.includes(course.id)} onChange={() => toggleCourse(course.id, studentCourseIds, setStudentCourseIds)} data-testid={`checkbox-new-student-course-${course.id}`} />
                  <span className="custom-check"><Check size={12} /></span><span className="course-check-copy"><strong>{course.title}</strong><small>{course.instructorName}</small></span><BookOpen size={15} className="course-check-icon" />
                </label>)}</div>
              )}
            </fieldset>
            <p className="student-account-note"><ShieldCheck size={14} />Leave courses unselected for a private-lessons-only student. You can assign courses and teachers from the directory.</p>
            {createStudentError && <p className="invite-feedback invite-error" role="alert" data-testid="status-create-student-error"><CircleAlert size={15} />{createStudentError}</p>}
            <div className="dialog-actions">
              <button type="button" className="admin-button secondary" onClick={closeCreateStudent} disabled={createStudentAccount.isPending} data-testid="button-cancel-create-student">Cancel</button>
              <button type="submit" className="admin-button primary-action" disabled={createStudentAccount.isPending || coursesQuery.isLoading || coursesQuery.isError} data-testid="button-submit-create-student">
                {createStudentAccount.isPending ? <><span className="button-loader" />Creating account…</> : "Create student account"}
              </button>
            </div>
          </form>
        </section>
      </div>}

      {createTeacherOpen && <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeCreateTeacher(); }}>
        <section className="admin-confirm-dialog student-create-dialog" role="dialog" aria-modal="true" aria-labelledby="create-teacher-title" data-testid="dialog-create-teacher">
          <button className="dialog-close" type="button" onClick={closeCreateTeacher} disabled={createTeacherAccount.isPending} aria-label="Close create teacher form" data-testid="button-close-create-teacher"><X size={17} /></button>
          {teacherCredentials ? <>
            <span className="dialog-symbol access-symbol"><GraduationCap size={21} /></span>
            <p className="panel-kicker">ACCOUNT READY</p>
            <h2 id="create-teacher-title">Teacher account created</h2>
            <p>Share these sign-in details directly with {teacherCredentials.fullName}. This initial password is shown only here.</p>
            <div className="teacher-credentials" data-testid="teacher-credentials">
              <label>Name<input readOnly value={teacherCredentials.fullName} aria-label="Teacher name" /></label>
              <label>Email / username<input readOnly value={teacherCredentials.email} aria-label="Teacher email and username" /></label>
              <label>Initial password<input readOnly type="text" value={teacherCredentials.password} aria-label="Teacher initial password" /></label>
            </div>
            {teacherCredentialsCopied && <p className="invite-feedback invite-success" role="status" data-testid="status-teacher-credentials-copied"><CheckCircle2 size={15} />Credentials copied. Share them using a secure channel.</p>}
            {createTeacherError && <p className="invite-feedback invite-error" role="alert" data-testid="status-create-teacher-error"><CircleAlert size={15} />{createTeacherError}</p>}
            <div className="dialog-actions">
              <button type="button" className="admin-button secondary" onClick={copyTeacherCredentials} data-testid="button-copy-teacher-credentials"><Copy size={14} />Copy credentials</button>
              <button type="button" className="admin-button primary-action" onClick={closeCreateTeacher} data-testid="button-done-create-teacher">Done</button>
            </div>
          </> : <>
            <span className="dialog-symbol access-symbol"><GraduationCap size={21} /></span><p className="panel-kicker">DIRECT ACCOUNT</p><h2 id="create-teacher-title">Create a teacher</h2>
            <p>The teacher can sign in as soon as the account is created. Set an initial password, then share the email and password with them directly.</p>
            <form className="student-account-form" onSubmit={submitTeacherAccount} noValidate>
              <div className="student-account-fields">
                <label htmlFor="new-teacher-name">Full name
                  <input id="new-teacher-name" type="text" autoComplete="name" maxLength={100} value={teacherFullName}
                    onChange={(event) => { setTeacherFullName(event.target.value); setCreateTeacherError(""); }}
                    required data-testid="input-new-teacher-name" />
                </label>
                <label htmlFor="new-teacher-email">Username (email address)
                  <input id="new-teacher-email" type="email" autoComplete="email" maxLength={254} placeholder="name@example.com" value={teacherEmail}
                    onChange={(event) => { setTeacherEmail(event.target.value); setCreateTeacherError(""); }}
                    required data-testid="input-new-teacher-email" />
                </label>
                <label htmlFor="new-teacher-password">Initial password
                  <input id="new-teacher-password" type="password" autoComplete="new-password" maxLength={128} value={teacherPassword}
                    onChange={(event) => { setTeacherPassword(event.target.value); setCreateTeacherError(""); }}
                    required data-testid="input-new-teacher-password" />
                  <small>Up to 128 characters. The password will be shown after the account is created.</small>
                </label>
                <label htmlFor="new-teacher-password-confirm">Confirm password
                  <input id="new-teacher-password-confirm" type="password" autoComplete="new-password" maxLength={128} value={teacherPasswordConfirm}
                    onChange={(event) => { setTeacherPasswordConfirm(event.target.value); setCreateTeacherError(""); }}
                    required data-testid="input-new-teacher-password-confirm" />
                </label>
              </div>
              <fieldset className="course-choice dialog-course-choice">
                <legend>Course access <span>Optional</span></legend>
                {coursesQuery.isLoading ? <div className="course-loading" role="status">Loading available courses…</div> : coursesQuery.isError ? (
                  <div className="course-inline-error" role="alert">{coursesError} You can still create a private-lessons-only teacher with no course access. <button type="button" className="admin-text-button" onClick={() => void coursesQuery.refetch()}>Retry</button></div>
                ) : courses.length === 0 ? <p className="course-inline-error">No courses are currently available. This teacher can still be created for private lessons only.</p> : (
                  <div className="course-check-list">{courses.map((course) => <label className="course-check" key={course.id}>
                    <input type="checkbox" checked={teacherCourseIds.includes(course.id)} onChange={() => toggleCourse(course.id, teacherCourseIds, setTeacherCourseIds)} data-testid={`checkbox-new-teacher-course-${course.id}`} />
                    <span className="custom-check"><Check size={12} /></span><span className="course-check-copy"><strong>{course.title}</strong><small>{course.instructorName}</small></span><BookOpen size={15} className="course-check-icon" />
                  </label>)}</div>
                )}
              </fieldset>
              <p className="student-account-note"><ShieldCheck size={14} />Leave courses unselected for a private-lessons-only teacher. You can assign private students from the directory and add course access later.</p>
              {createTeacherError && <p className="invite-feedback invite-error" role="alert" data-testid="status-create-teacher-error"><CircleAlert size={15} />{createTeacherError}</p>}
              <div className="dialog-actions">
                <button type="button" className="admin-button secondary" onClick={closeCreateTeacher} disabled={createTeacherAccount.isPending} data-testid="button-cancel-create-teacher">Cancel</button>
                <button type="submit" className="admin-button primary-action" disabled={createTeacherAccount.isPending || coursesQuery.isLoading} data-testid="button-submit-create-teacher">
                  {createTeacherAccount.isPending ? <><span className="button-loader" />Creating account…</> : "Create teacher account"}
                </button>
              </div>
            </form>
          </>}
        </section>
      </div>}

      {courseEditor && <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCourseEditor(null); }}>
        <section className="admin-confirm-dialog course-dialog" role="dialog" aria-modal="true" aria-labelledby="course-dialog-title" data-testid="dialog-course-access">
          <button className="dialog-close" type="button" onClick={() => setCourseEditor(null)} aria-label="Close course access editor" data-testid="button-close-course-dialog"><X size={17} /></button>
          <span className="dialog-symbol access-symbol"><BookOpen size={21} /></span><p className="panel-kicker">COURSE ASSIGNMENT</p><h2 id="course-dialog-title">Manage access</h2>
          <p className="course-dialog-person">{courseEditor.fullName || courseEditor.email}<span>{courseEditor.role === "teacher" ? "Teaching access" : "Learner access"}</span></p>
          {coursesQuery.isLoading ? <div className="course-loading" role="status">Loading available courses…</div> : coursesQuery.isError ? <p className="course-inline-error" role="alert">{coursesError}</p> : (
            <fieldset className="course-choice dialog-course-choice"><legend>Assigned courses</legend>
              {courses.map((course) => <label className="course-check" key={course.id}>
                <input type="checkbox" checked={editingCourseIds.includes(course.id)} onChange={() => toggleCourse(course.id, editingCourseIds, setEditingCourseIds)} data-testid={`checkbox-assigned-course-${course.id}`} />
                <span className="custom-check"><Check size={12} /></span><span className="course-check-copy"><strong>{course.title}</strong><small>{course.instructorName}</small></span><BookOpen size={15} className="course-check-icon" />
              </label>)}
            </fieldset>
          )}
          <div className="dialog-actions"><button type="button" className="admin-button secondary" onClick={() => setCourseEditor(null)} data-testid="button-cancel-course-access">Cancel</button>
            <button type="button" className="admin-button primary-action" disabled={updateCourseAccess.isPending || coursesQuery.isLoading || coursesQuery.isError}
              onClick={saveCourseAccess} data-testid="button-save-course-access">{updateCourseAccess.isPending ? "Saving access…" : "Save course access"}</button></div>
        </section>
      </div>}

      {teacherEditor && <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setTeacherEditor(null); }}>
        <section className="admin-confirm-dialog teacher-assignment-dialog" role="dialog" aria-modal="true" aria-labelledby="teacher-dialog-title" data-testid="dialog-teacher-assignment">
          <button className="dialog-close" type="button" onClick={() => setTeacherEditor(null)} aria-label="Close teacher assignment" data-testid="button-close-teacher-dialog"><X size={17} /></button>
          <span className="dialog-symbol access-symbol"><GraduationCap size={21} /></span><p className="panel-kicker">STUDENT SUPPORT</p><h2 id="teacher-dialog-title">Assign a teacher</h2>
          <p className="course-dialog-person">{teacherEditor.fullName || teacherEditor.email}<span>Teachers can support multiple students. Choose one for each course.</span></p>
          {coursesQuery.isLoading ? <div className="course-loading" role="status">Loading available courses…</div> : coursesQuery.isError ? <p className="course-inline-error" role="alert">{coursesError}</p> : teacherEditor.courseIds.length ? (
            <div className="teacher-assignment-list">
              {courses.filter((course) => teacherEditor.courseIds.includes(course.id)).map((course) => {
                const currentTeacherId = editingTeacherAssignments.find((assignment) => assignment.courseId === course.id)?.teacherId ?? "";
                const teachers = users.filter((candidate) => candidate.role === "teacher"
                  && !candidate.deactivatedAt
                  && candidate.teachingCourseIds.includes(course.id));
                return <label className="teacher-assignment-row" key={course.id} htmlFor={`teacher-${course.id}`}>
                  <span><strong>{course.title}</strong><small>{currentTeacherId
                    ? `Assigned to ${teachers.find((teacher) => teacher.id === currentTeacherId)?.fullName ?? "an unavailable teacher"}`
                    : teachers.length ? "No teacher assigned" : "No active teacher for this course"}</small></span>
                  <span className="invite-role-wrap"><select id={`teacher-${course.id}`} value={currentTeacherId} onChange={(event) => changeTeacherAssignment(course.id, event.target.value)}
                    aria-label={`Teacher for ${course.title}`} data-testid={`select-teacher-${teacherEditor.id}-${course.id}`}>
                    <option value="">{teachers.length ? "Not assigned" : "No teachers available"}</option>
                    {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.fullName || teacher.email}</option>)}
                  </select><ChevronDown size={15} aria-hidden="true" /></span>
                </label>;
              })}
            </div>
          ) : <p className="course-inline-error">Assign course access before choosing a teacher.</p>}
          <div className="dialog-actions"><button type="button" className="admin-button secondary" onClick={() => setTeacherEditor(null)} data-testid="button-cancel-teacher-assignment">Cancel</button>
            <button type="button" className="admin-button primary-action" disabled={updateTeacherAssignments.isPending || coursesQuery.isLoading || coursesQuery.isError || teacherEditor.courseIds.length === 0}
              onClick={saveTeacherAssignments} data-testid="button-save-teacher-assignment">{updateTeacherAssignments.isPending ? "Saving assignments…" : "Save assignments"}</button></div>
        </section>
      </div>}

      {privateTeacherEditor && <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setPrivateTeacherEditor(null); }}>
        <section className="admin-confirm-dialog teacher-assignment-dialog" role="dialog" aria-modal="true" aria-labelledby="private-teacher-dialog-title" data-testid="dialog-private-teacher-assignment">
          <button className="dialog-close" type="button" onClick={() => setPrivateTeacherEditor(null)} aria-label="Close private teacher assignment" data-testid="button-close-private-teacher-dialog"><X size={17} /></button>
          <span className="dialog-symbol access-symbol"><UserRound size={21} /></span><p className="panel-kicker">ONE-TO-ONE SUPPORT</p><h2 id="private-teacher-dialog-title">Assign a private teacher</h2>
          <p className="course-dialog-person">{privateTeacherEditor.fullName || privateTeacherEditor.email}<span>This assignment is independent of course access. Teachers can support multiple students.</span></p>
          <label className="teacher-assignment-row" htmlFor="private-teacher-select">
            <span><strong>Private teacher</strong><small>{editingPrivateTeacherId
              ? `Assigned to ${users.find((candidate) => candidate.id === editingPrivateTeacherId)?.fullName ?? "this teacher"}`
              : "No private teacher assigned"}</small></span>
            <span className="invite-role-wrap"><select id="private-teacher-select" value={editingPrivateTeacherId}
              onChange={(event) => setEditingPrivateTeacherId(event.target.value)} data-testid={`select-private-teacher-${privateTeacherEditor.id}`}>
              <option value="">Not assigned</option>
              {users.filter((candidate) => candidate.role === "teacher" && !candidate.deactivatedAt)
                .map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.fullName || teacher.email}</option>)}
            </select><ChevronDown size={15} aria-hidden="true" /></span>
          </label>
          <div className="dialog-actions"><button type="button" className="admin-button secondary" onClick={() => setPrivateTeacherEditor(null)} data-testid="button-cancel-private-teacher">Cancel</button>
            <button type="button" className="admin-button primary-action" disabled={updatePrivateTeacher.isPending}
              onClick={savePrivateTeacher} data-testid="button-save-private-teacher">{updatePrivateTeacher.isPending ? "Saving assignment…" : "Save private teacher"}</button></div>
        </section>
      </div>}

      {pendingDeactivate && <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setPendingDeactivate(null); }}>
        <section className="admin-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="deactivate-title" aria-describedby="deactivate-copy" data-testid="dialog-deactivate-confirm">
          <button className="dialog-close" type="button" onClick={() => setPendingDeactivate(null)} aria-label="Close confirmation" data-testid="button-close-deactivate-dialog"><X size={17} /></button>
          <span className="dialog-symbol"><CircleAlert size={21} /></span><p className="panel-kicker">ACCESS CHANGE</p><h2 id="deactivate-title">Pause this account?</h2>
          <p id="deactivate-copy"><strong>{pendingDeactivate.fullName || pendingDeactivate.email}</strong> will no longer be able to access assigned courses. You can restore access at any time.</p>
          <div className="dialog-actions"><button type="button" className="admin-button secondary" onClick={() => setPendingDeactivate(null)} data-testid="button-cancel-deactivate">Keep account active</button>
            <button type="button" className="admin-button danger" disabled={updateUser.isPending} onClick={() => { const account = pendingDeactivate; setPendingDeactivate(null); updateAccount(account, { isActive: false }); }} data-testid="button-confirm-deactivate">{updateUser.isPending ? "Saving…" : "Deactivate account"}</button></div>
        </section>
      </div>}
    </main>
  );
}
