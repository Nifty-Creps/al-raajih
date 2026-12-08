import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getListTeacherLessonsQueryKey, getListCommunityPostsQueryKey, useListCommunityPosts, useCreateCommunityPost,
  getListTeacherCoursesQueryKey, useListTeacherCourses, useListTeacherLessons, useCreateLesson, useUpdateLesson,
  useDeleteLesson, useCreateTeacherInvitation,
  type LessonInput, type TeacherLesson, type TeacherQuizQuestion, type LessonType, type CommunityPostInput, type CourseId,
} from "@workspace/api-client-react";
import { useAppAuth } from "@/hooks/auth-context";
import {
  ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, ChevronDown, ChevronRight, CircleHelp, Clock3,
  Edit3, Eye, FileText, FileVideo2, FolderOpen, Home, Link2, LogOut, Megaphone, MessageCircle, Plus, Search, Send, ShieldCheck,
  Trash2, UserPlus, X, Youtube,
} from "lucide-react";
import "./TeacherDashboard.css";
import ResourceLibrary from "../resources/ResourceLibrary";
import LiveSessionManager from "./LiveSessionManager";
import ClassMessages from "../class-messages/ClassMessages";
import PrivateLessonManager from "../private-lessons/PrivateLessonManager";

const unitNames: LessonInput["unit"][] = ["Begin here", "Nūn sākinah & tanwīn", "Mīm sākinah", "Madd & completion"];
const lessonTypes: { value: LessonType; label: string }[] = [
  { value: "video", label: "Recorded video lesson" }, { value: "reading", label: "Reading" },
  { value: "resource", label: "Resource link" }, { value: "practice", label: "Guided practice" },
  { value: "quiz", label: "Quiz" },
];
type DraftQuestion = {
  id: string; type: "multiple_choice" | "short_answer"; prompt: string; options: string[];
  correctOptionIndex: number; acceptedAnswers: string; explanation: string;
};
type EditForm = { title: string; unit: LessonInput["unit"]; duration: string; url: string; type: LessonType; body: string; linkLabel: string; questions: DraftQuestion[] };
const blankQuestion = (): DraftQuestion => ({ id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, type: "multiple_choice", prompt: "", options: ["", ""], correctOptionIndex: 0, acceptedAnswers: "", explanation: "" });
const blankForm = (): EditForm => ({ title: "", unit: unitNames[1], duration: "", url: "", type: "video", body: "", linkLabel: "", questions: [] });
const formFromLesson = (lesson: TeacherLesson): EditForm => ({
  title: lesson.title, unit: lesson.unit as LessonInput["unit"], duration: lesson.duration, url: lesson.url, type: lesson.type,
  body: lesson.content.body ?? "", linkLabel: lesson.content.linkLabel ?? "",
  questions: (lesson.content.questions ?? []).map(question => ({
    id: question.id, type: question.type, prompt: question.prompt,
    options: question.type === "multiple_choice" ? [...(question.options ?? ["", ""])] : ["", ""],
    correctOptionIndex: question.correctOptionIndex ?? 0, acceptedAnswers: question.acceptedAnswers?.join("\n") ?? "",
    explanation: question.explanation ?? "",
  })),
});
const typeIcon = (type: LessonType) => type === "video" ? <FileVideo2 size={16} /> : type === "quiz" ? <CircleHelp size={16} /> : type === "resource" ? <Link2 size={16} /> : <FileText size={16} />;
const courseArt = `${import.meta.env.BASE_URL}images/course-lesson-still.png`;

export default function TeacherMaterials() {
  const queryClient = useQueryClient();
  const { user, signOut } = useAppAuth();
  const courseId: CourseId = "tuhfatul-atfaal";
  const isTeacher = user?.role === "teacher";
  const teacherCourses = useListTeacherCourses({
    query: { queryKey: getListTeacherCoursesQueryKey(), enabled: isTeacher, retry: false },
  });
  const hasCourseAccess = !isTeacher || Boolean(teacherCourses.data?.some((course) => course.id === courseId));
  const canLoadCourseWorkspace = hasCourseAccess;
  const courseParams = { courseId };
  const list = useListTeacherLessons(courseParams, { query: { queryKey: getListTeacherLessonsQueryKey(courseParams), enabled: canLoadCourseWorkspace } });
  const create = useCreateLesson();
  const update = useUpdateLesson();
  const remove = useDeleteLesson();
  const invite = useCreateTeacherInvitation();
  const communityParams = { courseId };
  const community = useListCommunityPosts(communityParams, { query: { queryKey: getListCommunityPostsQueryKey(communityParams), enabled: canLoadCourseWorkspace, refetchInterval: 30_000, refetchOnWindowFocus: true } });
  const createCommunityPost = useCreateCommunityPost();
  const lessons = list.data ?? [];
  const [page, setPage] = useState<"overview" | "library" | "resources" | "community" | "live" | "messages" | "private-lessons">("overview");
  const [openLiveOnEntry, setOpenLiveOnEntry] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"All lessons" | "Published" | "Draft">("All lessons");
  const [sortOldest, setSortOldest] = useState(false);
  const [modal, setModal] = useState(false);
  const [invitation, setInvitation] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [editing, setEditing] = useState<TeacherLesson | null>(null);
  const [form, setForm] = useState<EditForm>(blankForm);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [resourceUploadRequested, setResourceUploadRequested] = useState(false);
  const [communityKind, setCommunityKind] = useState<CommunityPostInput["kind"]>("announcement");
  const [communityTitle, setCommunityTitle] = useState("");
  const [communityBody, setCommunityBody] = useState("");
  const [communityError, setCommunityError] = useState("");
  const privateOnlyWorkspace = isTeacher && teacherCourses.isSuccess && !hasCourseAccess;
  const displayPage = privateOnlyWorkspace ? "private-lessons" : page;
  useEffect(() => {
    if (page === "live" && openLiveOnEntry) setOpenLiveOnEntry(false);
  }, [page, openLiveOnEntry]);
  const busy = create.isPending || update.isPending || remove.isPending;
  const filtered = useMemo(() => lessons.filter(lesson =>
    (filter === "All lessons" || lesson.status === filter) &&
    `${lesson.title} ${lesson.unit} ${lesson.type}`.toLowerCase().includes(query.toLowerCase()),
  ).sort((a, b) => sortOldest ? Date.parse(a.updated) - Date.parse(b.updated) : Date.parse(b.updated) - Date.parse(a.updated)), [lessons, filter, query, sortOldest]);
  const refresh = () => queryClient.invalidateQueries({ queryKey: getListTeacherLessonsQueryKey(courseParams) });
  const flash = (text: string) => { setNotice(text); window.setTimeout(() => setNotice(""), 3000); };
  const openCreate = () => { setEditing(null); setForm(blankForm()); setErrorMessage(""); setModal(true); };
  const openLiveClassSetup = () => { setOpenLiveOnEntry(true); setPage("live"); };
  const openResourceUpload = () => { setResourceUploadRequested(true); setPage("resources"); };
  const openDiscussion = () => { setCommunityKind("discussion"); setPage("community"); };
  const openEdit = (lesson: TeacherLesson) => { setEditing(lesson); setForm(formFromLesson(lesson)); setErrorMessage(""); setModal(true); };
  const mutateStatus = async (lesson: TeacherLesson) => {
    const data: LessonInput = { courseId, title: lesson.title, unit: lesson.unit as LessonInput["unit"], duration: lesson.duration, url: lesson.url, type: lesson.type, content: lesson.content, status: lesson.status === "Published" ? "Draft" : "Published" };
    try { await update.mutateAsync({ id: lesson.id, data }); await refresh(); flash(data.status === "Published" ? "Lesson is live for students." : "Lesson returned to drafts."); }
    catch (error) { setErrorMessage(error instanceof Error ? error.message : "Unable to update lesson."); }
  };
  const submitLesson = async (status: "Draft" | "Published") => {
    if (!form.title.trim()) { setErrorMessage("Add a lesson title to continue."); return; }
    if (form.type === "resource" && form.url && !/^https:\/\//i.test(form.url)) { setErrorMessage("Resource links must use HTTPS."); return; }
    if (form.type === "quiz" && form.questions.some(question => !question.prompt.trim() || (question.type === "multiple_choice" && (question.options.filter(option => option.trim()).length < 2 || question.correctOptionIndex >= question.options.length)) || (question.type === "short_answer" && !question.acceptedAnswers.trim()))) {
      setErrorMessage("Complete each question, its options, and the answer key before saving."); return;
    }
    const questions: TeacherQuizQuestion[] = form.questions.map(question => question.type === "multiple_choice"
      ? { id: question.id, type: question.type, prompt: question.prompt.trim(), options: question.options.map(option => option.trim()).filter(Boolean), correctOptionIndex: question.correctOptionIndex, ...(question.explanation.trim() ? { explanation: question.explanation.trim() } : {}) }
      : { id: question.id, type: question.type, prompt: question.prompt.trim(), acceptedAnswers: question.acceptedAnswers.split("\n").map(answer => answer.trim()).filter(Boolean), ...(question.explanation.trim() ? { explanation: question.explanation.trim() } : {}) });
    const data: LessonInput = {
      courseId,
      title: form.title.trim(), unit: form.unit, duration: form.duration.trim(), url: form.url.trim(), type: form.type,
      status, content: {
        ...(form.body.trim() ? { body: form.body.trim() } : {}),
        ...(form.linkLabel.trim() ? { linkLabel: form.linkLabel.trim() } : {}),
        ...(form.type === "quiz" ? { questions } : {}),
      },
    };
    setErrorMessage("");
    try {
      if (editing) await update.mutateAsync({ id: editing.id, data });
      else await create.mutateAsync({ data });
      await refresh(); setModal(false); setPage("library"); flash(status === "Published" ? "Lesson published to your students." : "Draft saved.");
    } catch (error) { setErrorMessage(error instanceof Error ? error.message : "Could not save this lesson."); }
  };
  const deleteLesson = async (lesson: TeacherLesson) => {
    if (!window.confirm(`Remove “${lesson.title}” from the course?`)) return;
    try { await remove.mutateAsync({ id: lesson.id }); await refresh(); flash("Lesson removed from the course."); }
    catch (error) { setErrorMessage(error instanceof Error ? error.message : "Could not remove this lesson."); }
  };
  const submitInvite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try { const receipt = await invite.mutateAsync({ data: { email: inviteEmail.trim() } }); setInvitation(false); setInviteEmail(""); flash(`Invitation sent to ${receipt.email}.`); }
    catch (error) { setErrorMessage(error instanceof Error ? error.message : "Could not send the invitation."); }
  };
  const updateQuestion = (index: number, patch: Partial<DraftQuestion>) => setForm(current => ({ ...current, questions: current.questions.map((question, itemIndex) => itemIndex === index ? { ...question, ...patch } : question) }));
  const publishedCount = lessons.filter(lesson => lesson.status === "Published").length;
  const draftCount = lessons.filter(lesson => lesson.status === "Draft").length;
  const recentLessons = [...lessons].sort((a, b) => Date.parse(b.updated) - Date.parse(a.updated)).slice(0, 3);
  const openStudentPreview = () => window.open(`${import.meta.env.BASE_URL}learn`, "_blank", "noopener,noreferrer");
  const navigateToPage = (nextPage: typeof page) => {
    setPage(nextPage);
    if (nextPage === "live") setOpenLiveOnEntry(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  };
  const submitCommunityPost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data: CommunityPostInput = { courseId, kind: communityKind, title: communityTitle.trim(), body: communityBody.trim() };
    if (!data.title || !data.body) { setCommunityError("Add both a title and post text before publishing."); return; }
    setCommunityError("");
    try {
      await createCommunityPost.mutateAsync({ data });
      setCommunityTitle("");
      setCommunityBody("");
      await queryClient.invalidateQueries({ queryKey: getListCommunityPostsQueryKey(communityParams) });
      flash(data.kind === "announcement" ? "Announcement shared with students." : "Discussion started for students.");
    } catch (error) {
      setCommunityError(error instanceof Error ? error.message : "Could not publish this post. Please try again.");
    }
  };

  if (isTeacher && teacherCourses.isLoading) return <main className="tm-state"><div><span className="tm-kicker">AL-RAAJIH · INSTRUCTOR SPACE</span><h1>Opening your studio</h1><p>Checking your course access.</p><i /><i /><i /></div></main>;
  if (isTeacher && teacherCourses.isError) return <main className="tm-state"><div role="alert"><span className="tm-kicker">TEACHER STUDIO</span><h1>Your access could not be checked.</h1><p>{teacherCourses.error.message}</p><button type="button" className="si-primary-button" onClick={() => void teacherCourses.refetch()} data-testid="button-retry-teacher-courses">Try again</button></div></main>;
  if (list.isLoading) return <main className="tm-state"><div><span className="tm-kicker">AL-RAAJIH · INSTRUCTOR SPACE</span><h1>Opening your studio</h1><p>Loading your lesson library.</p><i /><i /><i /></div></main>;
  if (list.error) {
    return <main className="tm-state"><div role="alert"><span className="tm-kicker">TEACHER STUDIO</span><h1>The library is resting.</h1><p>{list.error.message}</p><button type="button" className="si-primary-button" onClick={() => void list.refetch()} data-testid="button-retry-lessons">Try again</button></div></main>;
  }

  return <main className="si-app">
    <div className="si-shell">
      <aside className="si-sidebar" aria-label="Teacher workspace navigation">
        <div className="si-brand">
          <img className="si-brand-logo" src={`${import.meta.env.BASE_URL}images/al-raajih-logo.png`} alt="Al-Raajih Institute" />
        </div>
        {privateOnlyWorkspace ? <>
          <div className="si-side-label">PRIVATE TEACHING</div>
          <nav className="si-nav" aria-label="Teacher pages">
            <button type="button" className="active" aria-current="page" onClick={() => navigateToPage("private-lessons")} data-testid="nav-private-lessons">
              <UserPlus size={17} /><span>Private lessons</span>
            </button>
          </nav>
        </> : <>
          <div className="si-side-label">YOUR COURSE</div>
          <section className="si-sidebar-course" aria-label="Tuhfatul Atfaal course">
            <div className="si-course-cover"><img src={courseArt} alt="" /><span lang="ar" dir="rtl">ط</span></div>
            <div className="si-sidebar-course-copy"><strong>Tuhfatul Atfaal</strong><span>Foundations of tajweed</span></div>
            <div className="si-sidebar-counts"><span><i /> {publishedCount} published</span><span>{draftCount} draft</span></div>
          </section>
          <div className="si-side-label si-workspace-label">WORKSPACE</div>
          <nav className="si-nav" aria-label="Teacher pages">
            <button type="button" className={page === "overview" ? "active" : ""} aria-current={page === "overview" ? "page" : undefined} onClick={() => navigateToPage("overview")} data-testid="nav-course-overview">
              <Home size={17} /><span>Course overview</span>
            </button>
            <button type="button" className={page === "library" ? "active" : ""} aria-current={page === "library" ? "page" : undefined} onClick={() => navigateToPage("library")} data-testid="nav-lesson-library">
              <BookOpen size={17} /><span>Lesson library</span><i>{String(lessons.length).padStart(2, "0")}</i>
            </button>
            <button type="button" className={page === "live" ? "active" : ""} aria-current={page === "live" ? "page" : undefined} onClick={() => navigateToPage("live")} data-testid="nav-live-classes">
              <CalendarDays size={17} /><span>Live classes</span>
            </button>
            <button type="button" className={page === "resources" ? "active" : ""} aria-current={page === "resources" ? "page" : undefined} onClick={() => navigateToPage("resources")} data-testid="nav-course-resources">
              <FolderOpen size={17} /><span>Course resources</span>
            </button>
            <button type="button" className={page === "community" ? "active" : ""} aria-current={page === "community" ? "page" : undefined} onClick={() => navigateToPage("community")} data-testid="nav-course-announcements">
              <MessageCircle size={17} /><span>Discussions &amp; updates</span>
            </button>
            <button type="button" className={page === "messages" ? "active" : ""} aria-current={page === "messages" ? "page" : undefined} onClick={() => navigateToPage("messages")} data-testid="nav-class-messages">
              <MessageCircle size={17} /><span>Messages</span>
            </button>
            <button type="button" className={page === "private-lessons" ? "active" : ""} aria-current={page === "private-lessons" ? "page" : undefined} onClick={() => navigateToPage("private-lessons")} data-testid="nav-private-lessons">
              <UserPlus size={17} /><span>Private lessons</span>
            </button>
          </nav>
        </>}
        <div className="si-side-label si-links-label">{privateOnlyWorkspace ? "ACCOUNT" : "COURSE LINKS"}</div>
        <nav className="si-nav si-link-nav" aria-label="Course actions">
          <button type="button" onClick={() => void signOut()} data-testid="button-sign-out"><LogOut size={17} /><span>Sign out</span></button>
        </nav>
        <div className="si-sidebar-bottom">
          <div className="si-teacher-avatar" aria-hidden="true">{user?.fullName?.trim().slice(0, 1).toUpperCase() || "T"}</div>
          <div><small>{privateOnlyWorkspace ? "PRIVATE TEACHER" : "COURSE INSTRUCTOR"}</small><strong>{user?.fullName || "Course teacher"}</strong></div>
          <span className="si-online-dot" aria-hidden="true" />
        </div>
      </aside>

      <section className="si-main">
        <header className="si-topbar">
          <div className="si-breadcrumb">
            {privateOnlyWorkspace ? <strong>Private lessons</strong> : <><span>My courses</span><ChevronRight size={14} /><strong>Tuhfatul Atfaal</strong></>}
          </div>
          <div className="si-topbar-right">
            <button type="button" className="si-signout" aria-label="Sign out" title="Sign out" onClick={() => void signOut()} data-testid="button-sign-out-top"><LogOut size={16} /></button>
          </div>
        </header>

        <div className="si-content">
          {errorMessage && !modal && !invitation && <p className="si-form-error" role="alert">{errorMessage}</p>}
          {displayPage !== "private-lessons" && <section className="si-welcome">
            <div>
              <div className="si-eyebrow"><span /> COURSE MANAGEMENT <i /> INSTRUCTOR VIEW</div>
               <h1>{page === "overview" ? <>As-salāmu ʿalaykum, <em>Ustadh.</em></> : page === "library" ? <>Your course <em>lessons.</em></> : page === "resources" ? <>Course <em>resources.</em></> : page === "live" ? <>Live <em>classes.</em></> : page === "messages" ? <>Private <em>messages.</em></> : <>Discussions &amp; <em>updates.</em></>}</h1>
                <p>{page === "overview" ? "Choose a teaching task to get started." : page === "library" ? "Author, refine, and publish the materials in your course." : page === "resources" ? "Share course files with every learner in one place." : page === "live" ? "Schedule and manage the meetings learners join from their study space." : page === "messages" ? "Answer course questions in a private one-to-one space with your learners." : "Post a course update or start a discussion with your learners."}</p>
            </div>
            <div className="si-welcome-actions">
              {page === "community" ? <button type="button" className="si-secondary-button" onClick={openStudentPreview} data-testid="button-preview-announcements"><Eye size={15} /> Preview student feed <ArrowUpRight size={14} /></button> : page === "overview" ? <button type="button" className="si-secondary-button" onClick={() => { setErrorMessage(""); setInvitation(true); }} data-testid="button-invite-teacher"><UserPlus size={15} /> Invite a teacher</button> : page === "resources" || page === "live" || page === "messages" ? null : <button type="button" className="si-primary-button" onClick={openCreate} data-testid="button-add-lesson"><Plus size={17} /> Add a lesson</button>}
            </div>
          </section>}

          {displayPage === "private-lessons" ? <PrivateLessonManager /> : displayPage === "overview" ? (
            <div className="si-dashboard-grid">
              <div className="si-primary-column">
                <section className="si-task-panel" aria-labelledby="si-task-title">
                  <div className="si-task-heading">
                    <span className="si-eyebrow">YOUR MOST-USED TASKS</span>
                    <h2 id="si-task-title">What would you like to do?</h2>
                    <p>Choose a task to add course material, meet learners, or start a conversation.</p>
                  </div>
                  <div className="si-task-grid">
                    <button type="button" className="si-task-card is-featured" onClick={openCreate} data-testid="button-add-video-lesson">
                      <span className="si-task-icon"><FileVideo2 size={19} /></span>
                      <span className="si-task-copy"><strong>Add a video lesson</strong><small>Add a recorded lesson with its YouTube link.</small></span>
                      <ArrowRight className="si-task-arrow" size={17} />
                    </button>
                    <button type="button" className="si-task-card" onClick={openResourceUpload} data-testid="button-upload-course-resource">
                      <span className="si-task-icon"><FolderOpen size={19} /></span>
                      <span className="si-task-copy"><strong>Upload a course resource</strong><small>Share a PDF, Office file, spreadsheet, or image.</small></span>
                      <ArrowRight className="si-task-arrow" size={17} />
                    </button>
                    <button type="button" className="si-task-card" onClick={openLiveClassSetup} data-testid="button-schedule-live-class-quick">
                      <span className="si-task-icon"><CalendarDays size={19} /></span>
                      <span className="si-task-copy"><strong>Share a live-class link</strong><small>Set up a Google Meet or Zoom session.</small></span>
                      <ArrowRight className="si-task-arrow" size={17} />
                    </button>
                    <button type="button" className="si-task-card" onClick={openDiscussion} data-testid="button-start-discussion">
                      <span className="si-task-icon"><MessageCircle size={19} /></span>
                      <span className="si-task-copy"><strong>Start a discussion</strong><small>Post a question or topic for your learners.</small></span>
                      <ArrowRight className="si-task-arrow" size={17} />
                    </button>
                  </div>
                </section>

                <section className="si-lessons-panel" aria-labelledby="si-recent-title">
                  <div className="si-section-heading">
                    <div><span className="si-eyebrow">RECENT COURSE CONTENT</span><h2 id="si-recent-title">Recent lessons <span>{String(lessons.length).padStart(2, "0")}</span></h2></div>
                    <button type="button" className="si-view-all" onClick={() => setPage("library")} data-testid="button-open-lesson-library">Open lesson library <ArrowRight size={15} /></button>
                  </div>
                  <LessonRows lessons={recentLessons} onEdit={openEdit} onPublish={mutateStatus} onDelete={deleteLesson} emptyText="Your lesson library is ready." />
                </section>
              </div>

              <aside className="si-aside" aria-label="Course summary">
                <section className="si-status-card">
                  <div className="si-card-heading"><div><span className="si-eyebrow">COURSE STATUS</span><h2>Lesson status</h2></div><span className="si-course-pill">TAJWEED</span></div>
                  <div className="si-status-summary">
                    <div className="si-count-ring" aria-label={`${publishedCount} published lessons`} data-testid="status-published-count" style={{ background: `conic-gradient(var(--si-olive) 0deg ${lessons.length ? (publishedCount / lessons.length) * 360 : 0}deg, #e7e8de ${lessons.length ? (publishedCount / lessons.length) * 360 : 0}deg 360deg)` }}><span>{String(publishedCount).padStart(2, "0")}</span></div>
                    <div><strong>Live for students</strong><span>published lessons</span><small>Only published lessons appear in the learning space.</small></div>
                  </div>
                  <div className="si-publish-track" aria-hidden="true"><span style={{ width: `${lessons.length ? (publishedCount / lessons.length) * 100 : 0}%` }} /></div>
                  <div className="si-status-foot"><span><ShieldCheck size={14} /> {draftCount} kept in drafts</span><strong>{lessons.length} total</strong></div>
                </section>

              </aside>
            </div>
          ) : page === "library" ? (
            <section className="si-library" aria-labelledby="si-library-title">
              <div className="si-library-head">
                <div><span className="si-eyebrow">COURSE CONTENT</span><h2 id="si-library-title">Lesson library <span>{lessons.length}</span></h2><p>Search, refine, and manage your course materials.</p></div>
                <label className="si-search"><Search size={15} /><input aria-label="Search lessons" data-testid="input-search-lessons" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a lesson" />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")} data-testid="button-clear-search"><X size={13} /></button>}</label>
              </div>
              <div className="si-library-toolbar">
                <div className="si-filters" aria-label="Filter lessons">
                  {(["All lessons", "Published", "Draft"] as const).map(item => <button type="button" key={item} className={filter === item ? "selected" : ""} aria-pressed={filter === item} onClick={() => setFilter(item)} data-testid={`filter-lessons-${item.toLowerCase().replace(" ", "-")}`}>{item}<span>{item === "All lessons" ? lessons.length : lessons.filter(lesson => lesson.status === item).length}</span></button>)}
                </div>
                <button type="button" className="si-sort" onClick={() => setSortOldest(value => !value)} data-testid="button-sort-lessons">{sortOldest ? "Oldest edited" : "Recently edited"} <ChevronDown size={14} /></button>
              </div>
              <LessonRows lessons={filtered} onEdit={openEdit} onPublish={mutateStatus} onDelete={deleteLesson} emptyText={query ? `No lesson matches “${query}”.` : "Your lesson library is ready when you are."} />
              <div className="si-student-note"><ShieldCheck size={16} /><span><strong>Only published lessons are visible to students.</strong> Drafts remain here while you refine them.</span></div>
            </section>
          ) : page === "live" ? (
            <div className="si-live-page">
              <div className="si-live-intro">
                <span className="si-live-intro-icon"><CalendarDays size={17} /></span>
                <div><strong>Scheduled teaching, kept separate.</strong><p>Recorded lessons stay in your lesson library. Live meetings are shared with learners here and on their learning home.</p></div>
              </div>
              <LiveSessionManager courseId={courseId} onNotice={flash} openOnMount={openLiveOnEntry} />
            </div>
          ) : page === "resources" ? (
            <ResourceLibrary mode="teacher" courseId={courseId} courseTitle="Tuhfatul Atfaal" autoOpenUpload={resourceUploadRequested} onAutoOpenUpload={() => setResourceUploadRequested(false)} />
          ) : page === "messages" ? (
            <ClassMessages courseId={courseId} mode="teacher" />
          ) : (
            <section className="si-community" aria-labelledby="si-community-title">
              <div className="si-community-head">
                <div><span className="si-eyebrow">SHARE WITH YOUR LEARNERS</span><h2 id="si-community-title">Start a conversation</h2><p>Announcements and discussion posts are visible in every student’s course space.</p></div>
              </div>
              <form className="si-community-compose" onSubmit={event => void submitCommunityPost(event)} data-testid="form-create-community-post">
                <div className="si-community-compose-row">
                  <label className="si-field">Post type<select value={communityKind} onChange={event => setCommunityKind(event.target.value as CommunityPostInput["kind"])} data-testid="select-community-post-kind">
                    <option value="announcement">Announcement</option>
                    <option value="discussion">Discussion thread</option>
                  </select></label>
                  <label className="si-field">Title<input required maxLength={120} value={communityTitle} onChange={event => setCommunityTitle(event.target.value)} placeholder={communityKind === "announcement" ? "A note for the course" : "A question to explore together"} data-testid="input-community-post-title" /><small>{communityTitle.length}/120</small></label>
                </div>
                <label className="si-field">Message<textarea required rows={5} maxLength={5000} value={communityBody} onChange={event => setCommunityBody(event.target.value)} placeholder={communityKind === "announcement" ? "Share an update with your students…" : "Open a question or topic for the course community…"} data-testid="input-community-post-body" /><small>{communityBody.length}/5000</small></label>
                {communityError && <p className="si-form-error" role="alert">{communityError}</p>}
                <div className="si-community-compose-footer"><span><ShieldCheck size={14} /> Your post will be visible to course learners.</span><button type="submit" className="si-primary-button" disabled={createCommunityPost.isPending || !communityTitle.trim() || !communityBody.trim()} data-testid="button-publish-community-post"><Send size={14} /> {createCommunityPost.isPending ? "Publishing…" : "Publish post"}</button></div>
              </form>
              <div className="si-community-posts-head"><div><span className="si-eyebrow">COURSE COMMUNITY</span><h3>Published posts <span>{community.data?.length ?? 0}</span></h3></div><button type="button" className="si-view-all" onClick={() => void community.refetch()} disabled={community.isFetching}>Refresh posts <ArrowRight size={14} /></button></div>
              {community.isLoading ? <div className="si-community-state">Loading course posts…</div> : community.error && !community.data ? <div className="si-community-state" role="alert"><strong>Course posts did not load.</strong><span>{community.error.message}</span><button type="button" onClick={() => void community.refetch()}>Try again</button></div> : community.data?.length ? (
                <div className="si-community-posts">
                  {community.data.map(post => <article className="si-community-post" key={post.id} data-testid={`teacher-community-post-${post.id}`}>
                    <span className={`si-community-tag ${post.kind}`}>{post.kind === "announcement" ? <Megaphone size={12} /> : <MessageCircle size={12} />} {post.kind === "announcement" ? "Announcement" : "Discussion"}</span>
                    <div><h4>{post.title}</h4><p>{post.body}</p></div>
                    <footer><span>{post.replies.length} {post.replies.length === 1 ? "reply" : "replies"}</span><time dateTime={post.createdAt}>{new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(new Date(post.createdAt))}</time></footer>
                  </article>)}
                </div>
              ) : <div className="si-community-state"><Megaphone size={19} /><strong>No posts published yet</strong><span>Your first announcement or discussion will appear here and in the student feed.</span></div>}
            </section>
          )}

          <footer className="si-footer">AL-RAAJIH INSTITUTE <i /> TEACHING WITH CARE, LEARNING WITH PURPOSE</footer>
        </div>
      </section>
    </div>

    <nav className="si-mobile-nav" aria-label="Teacher workspace navigation">
      <button type="button" aria-current={page === "overview" ? "page" : undefined} onClick={() => navigateToPage("overview")} data-testid="mobile-nav-overview"><Home size={18} /><span>Overview</span></button>
      <button type="button" aria-current={page === "library" ? "page" : undefined} onClick={() => navigateToPage("library")} data-testid="mobile-nav-lessons"><BookOpen size={18} /><span>Lessons</span></button>
      <button type="button" aria-current={page === "resources" ? "page" : undefined} onClick={() => navigateToPage("resources")} data-testid="mobile-nav-resources"><FolderOpen size={18} /><span>Resources</span></button>
      <button type="button" aria-current={page === "community" ? "page" : undefined} onClick={() => navigateToPage("community")} data-testid="mobile-nav-updates"><Megaphone size={18} /><span>Updates</span></button>
      <button type="button" aria-current={page === "messages" ? "page" : undefined} onClick={() => navigateToPage("messages")} data-testid="mobile-nav-messages"><MessageCircle size={18} /><span>Messages</span></button>
      <button type="button" aria-label="Live classes" aria-current={page === "live" ? "page" : undefined} onClick={() => navigateToPage("live")} data-testid="mobile-nav-live"><CalendarDays size={18} /><span>Live</span></button>
    </nav>

    {modal && <div className="si-overlay" onMouseDown={event => { if (!busy && event.target === event.currentTarget) setModal(false); }} data-testid="dialog-overlay-lesson">
      <form className="si-dialog" onSubmit={event => { event.preventDefault(); void submitLesson("Draft"); }} role="dialog" aria-modal="true" aria-labelledby="si-editor-title" data-testid="dialog-edit-lesson">
        <header><div><span className="si-eyebrow">{editing ? "REFINE YOUR COURSE" : "ADD TO YOUR COURSE"}</span><h2 id="si-editor-title">{editing ? "Edit lesson" : "A new lesson."}</h2><p>Build a purposeful step in the learning journey.</p></div><button type="button" className="si-icon-button" aria-label="Close editor" disabled={busy} onClick={() => setModal(false)} data-testid="button-close-lesson-editor"><X size={18} /></button></header>
        <div className="si-dialog-body">
          <label className="si-field">Lesson title<input autoFocus maxLength={200} value={form.title} onChange={event => setForm(current => ({ ...current, title: event.target.value }))} placeholder="e.g. The four clear openings" data-testid="input-lesson-title" /></label>
          <div className="si-form-row">
            <label className="si-field">Course unit<select value={form.unit} onChange={event => setForm(current => ({ ...current, unit: event.target.value as LessonInput["unit"] }))} data-testid="select-lesson-unit">{unitNames.map(unit => <option key={unit}>{unit}</option>)}</select></label>
            <label className="si-field">Length <small>OPTIONAL</small><input maxLength={20} value={form.duration} onChange={event => setForm(current => ({ ...current, duration: event.target.value }))} placeholder="12 minutes" data-testid="input-lesson-duration" /></label>
          </div>
          <label className="si-field">Material type<select value={form.type} onChange={event => setForm(current => ({ ...current, type: event.target.value as LessonType, ...(event.target.value === "quiz" && !current.questions.length ? { questions: [blankQuestion()] } : {}) }))} data-testid="select-lesson-type">{lessonTypes.map(type => <option key={type.value} value={type.value}>{type.label}</option>)}</select></label>
          {form.type === "video" && <>
            <div className="si-recorded-note"><span><FileVideo2 size={15} /> RECORDED / ON-DEMAND VIDEO</span><p>This lesson is a prerecorded video. Live meetings are scheduled separately in Live classes.</p></div>
            <label className="si-field">YouTube link for recorded lesson <small>PUBLIC OR UNLISTED</small><input type="url" value={form.url} onChange={event => setForm(current => ({ ...current, url: event.target.value }))} placeholder="https://youtube.com/watch?v=…" data-testid="input-video-url" /></label>
            <p className="si-dialog-note">Students watch this hosted YouTube video from the course lesson page. Raw video uploads are not used for lessons.</p>
          </>}
          {form.type === "reading" && <label className="si-field">Reading text<textarea rows={7} maxLength={30000} value={form.body} onChange={event => setForm(current => ({ ...current, body: event.target.value }))} placeholder="Write the lesson text for students…" data-testid="input-reading-text" /></label>}
          {form.type === "resource" && <>
            <label className="si-field">Secure resource URL <small>HTTPS REQUIRED</small><input type="url" value={form.url} onChange={event => setForm(current => ({ ...current, url: event.target.value }))} placeholder="https://…" data-testid="input-resource-url" /></label>
            <label className="si-field">Link label<input maxLength={120} value={form.linkLabel} onChange={event => setForm(current => ({ ...current, linkLabel: event.target.value }))} placeholder="Open the illustrated rule sheet" data-testid="input-resource-label" /></label>
            <label className="si-field">Student guidance<textarea rows={3} maxLength={30000} value={form.body} onChange={event => setForm(current => ({ ...current, body: event.target.value }))} placeholder="What should students look for in this resource?" data-testid="input-resource-guidance" /></label>
          </>}
          {form.type === "practice" && <label className="si-field">Guided-practice instructions<textarea rows={7} maxLength={30000} value={form.body} onChange={event => setForm(current => ({ ...current, body: event.target.value }))} placeholder="Describe the practice steps, what to listen for, and how students should work through them…" data-testid="input-practice-instructions" /></label>}
          {form.type === "quiz" && <div className="si-question-editor">
            <div className="si-question-title"><span>QUIZ QUESTIONS<small>Answer keys remain private</small></span><button type="button" onClick={() => setForm(current => ({ ...current, questions: [...current.questions, blankQuestion()] }))} data-testid="button-add-quiz-question"><Plus size={14} /> Add question</button></div>
            {form.questions.map((question, index) => <article className="si-question-card" key={question.id}>
              <div className="si-question-head"><strong>Question {index + 1}</strong><button type="button" aria-label={`Remove question ${index + 1}`} onClick={() => setForm(current => ({ ...current, questions: current.questions.filter((_, itemIndex) => itemIndex !== index) }))} data-testid={`button-remove-quiz-question-${index + 1}`}><Trash2 size={14} /></button></div>
              <label className="si-field">Prompt<textarea rows={2} value={question.prompt} onChange={event => updateQuestion(index, { prompt: event.target.value })} placeholder="Write the question students will answer" data-testid={`input-quiz-prompt-${index + 1}`} /></label>
              <label className="si-field">Response format<select value={question.type} onChange={event => updateQuestion(index, { type: event.target.value as DraftQuestion["type"] })} data-testid={`select-quiz-format-${index + 1}`}><option value="multiple_choice">Multiple choice</option><option value="short_answer">Short answer</option></select></label>
              {question.type === "multiple_choice" ? <div className="si-options-editor">
                <span className="si-options-heading">Options <small>Choose the correct answer</small></span>
                {question.options.map((option, optionIndex) => <div className="si-option-row" key={`${question.id}-option-${optionIndex}`}>
                  <input type="radio" name={`correct-${question.id}`} aria-label={`Mark option ${optionIndex + 1} correct`} checked={question.correctOptionIndex === optionIndex} onChange={() => updateQuestion(index, { correctOptionIndex: optionIndex })} />
                  <input aria-label={`Answer option ${optionIndex + 1}`} value={option} onChange={event => updateQuestion(index, { options: question.options.map((value, i) => i === optionIndex ? event.target.value : value) })} placeholder={`Option ${optionIndex + 1}`} data-testid={`input-quiz-option-${index + 1}-${optionIndex + 1}`} />
                  {question.options.length > 2 && <button type="button" aria-label={`Remove option ${optionIndex + 1}`} onClick={() => updateQuestion(index, { options: question.options.filter((_, i) => i !== optionIndex), correctOptionIndex: question.correctOptionIndex >= optionIndex ? Math.max(0, question.correctOptionIndex - 1) : question.correctOptionIndex })} data-testid={`button-remove-quiz-option-${index + 1}-${optionIndex + 1}`}><X size={13} /></button>}
                </div>)}
                <button type="button" className="si-text-action" onClick={() => updateQuestion(index, { options: [...question.options, ""] })} data-testid={`button-add-quiz-option-${index + 1}`}>+ Add option</button>
              </div> : <label className="si-field">Accepted answers <small>ONE PER LINE</small><textarea rows={3} value={question.acceptedAnswers} onChange={event => updateQuestion(index, { acceptedAnswers: event.target.value })} placeholder={"e.g.\nIkhfa\nالإخفاء"} data-testid={`input-quiz-accepted-answers-${index + 1}`} /></label>}
              <label className="si-field">Explanation <small>OPTIONAL</small><textarea rows={2} value={question.explanation} onChange={event => updateQuestion(index, { explanation: event.target.value })} placeholder="A short explanation shown after checking" data-testid={`input-quiz-explanation-${index + 1}`} /></label>
            </article>)}
            {!form.questions.length && <div className="si-no-questions">Add at least one question for this quiz.</div>}
          </div>}
          {errorMessage && <p className="si-form-error" role="alert">{errorMessage}</p>}
        </div>
        <footer><button type="button" className="si-secondary-button" onClick={() => setModal(false)} disabled={busy} data-testid="button-cancel-lesson">Cancel</button><button type="submit" className="si-secondary-button" disabled={busy} data-testid="button-save-lesson-draft">{busy ? "Saving…" : "Save draft"}</button><button type="button" className="si-primary-button" disabled={busy || !form.title.trim()} onClick={() => void submitLesson("Published")} data-testid="button-publish-lesson"><Check size={15} /> Publish</button></footer>
      </form>
    </div>}
    {invitation && <div className="si-overlay" onMouseDown={event => { if (!invite.isPending && event.target === event.currentTarget) setInvitation(false); }} data-testid="dialog-overlay-invitation">
      <form className="si-dialog si-invite-dialog" onSubmit={submitInvite} role="dialog" aria-modal="true" aria-labelledby="si-invite-title" data-testid="dialog-invite-teacher">
        <header><div><span className="si-eyebrow">GROW THE TEACHING TEAM</span><h2 id="si-invite-title">Invite a teacher.</h2><p>They’ll receive a secure link to join the course.</p></div><button type="button" className="si-icon-button" aria-label="Close invitation" disabled={invite.isPending} onClick={() => setInvitation(false)} data-testid="button-close-invitation"><X size={18} /></button></header>
        <div className="si-dialog-body"><label className="si-field">Teacher’s email<input type="email" required maxLength={254} autoComplete="email" value={inviteEmail} onChange={event => setInviteEmail(event.target.value)} placeholder="name@example.com" data-testid="input-invite-email" /></label>
          {(errorMessage || invite.isError) && <p role="alert" className="si-form-error">{errorMessage || (invite.error instanceof Error ? invite.error.message : "Invitation could not be sent.")}</p>}
        </div>
        <footer><button type="button" className="si-secondary-button" disabled={invite.isPending} onClick={() => setInvitation(false)} data-testid="button-cancel-invitation">Cancel</button><button className="si-primary-button" disabled={invite.isPending || !inviteEmail.trim()} data-testid="button-send-invitation"><UserPlus size={14} />{invite.isPending ? "Sending…" : "Send invitation"}</button></footer>
      </form>
    </div>}
    {notice && <div className="si-toast" role="status" data-testid="status-dashboard-notice">{notice}</div>}
  </main>;
}

function LessonRows({ lessons, onEdit, onPublish, onDelete, emptyText }: { lessons: TeacherLesson[]; onEdit: (lesson: TeacherLesson) => void; onPublish: (lesson: TeacherLesson) => void; onDelete: (lesson: TeacherLesson) => void; emptyText?: string }) {
  if (!lessons.length) return <div className="si-empty" data-testid="empty-lessons"><BookOpen size={22} /><strong>{emptyText ?? "No lessons have been added yet."}</strong><span>Build a video, reading, resource, guided practice, or quiz for your students.</span></div>;
  return <div className="si-lesson-list" aria-label="Course lessons">{lessons.map(lesson => <article className="si-lesson-row" key={lesson.id} data-testid={`row-lesson-${lesson.id}`}>
    <span className="si-lesson-icon" aria-hidden="true">{typeIcon(lesson.type)}</span>
    <span className="si-lesson-copy"><small>{lesson.unit}</small><strong>{lesson.title}</strong><span className="si-lesson-meta">{lesson.type} <i /> <Clock3 size={11} /> {lesson.duration || "No duration"}</span></span>
    <button type="button" className={`si-status ${lesson.status === "Published" ? "is-published" : ""}`} onClick={() => onPublish(lesson)} aria-label={`${lesson.status === "Published" ? "Move to drafts" : "Publish"}: ${lesson.title}`} data-testid={`button-toggle-status-${lesson.id}`}><i />{lesson.status}</button>
    <time dateTime={lesson.updated}>{Number.isNaN(Date.parse(lesson.updated)) ? "—" : new Date(lesson.updated).toLocaleDateString()}</time>
    <div className="si-row-actions"><button type="button" onClick={() => onEdit(lesson)} aria-label={`Edit ${lesson.title}`} data-testid={`button-edit-lesson-${lesson.id}`}><Edit3 size={15} /></button><button type="button" onClick={() => onDelete(lesson)} aria-label={`Delete ${lesson.title}`} data-testid={`button-delete-lesson-${lesson.id}`}><Trash2 size={15} /></button></div>
  </article>)}</div>;
}