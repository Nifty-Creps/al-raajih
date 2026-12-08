import { useMemo, useState, type FormEvent } from "react";
import { Link, useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetPrivateLessonHomeQueryKey,
  getListLessonsQueryKey, getListTeacherLessonsQueryKey, getListUpcomingLiveSessionsQueryKey, getListCommunityPostsQueryKey,
  useListStudentCourses, useListTeacherCourses, useListUpcomingLiveSessions,
  useGetPrivateLessonHome,
  useListLessons, useListTeacherLessons, useCreateLesson, useUpdateLesson, useDeleteLesson,
  useListCommunityPosts, useCreateCommunityPost,
  type Course, type CourseId, type CourseLesson, type LessonInput, type TeacherLesson, type LiveSession,
} from "@workspace/api-client-react";
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, ChevronRight, FileText, FolderOpen, LogOut, MessageCircle, Plus, Radio, Search, Video } from "lucide-react";
import { useAppAuth } from "@/hooks/auth-context";
import { INSTITUTE_LOGO_URL } from "@/lib/brand";
import CommunityFeed from "../course-platform/CommunityFeed";
import ResourceLibrary from "../resources/ResourceLibrary";
import LiveSessionManager from "../teacher-studio/LiveSessionManager";
import LearningSpace from "../course-platform/LearningSpace";
import PrivateStudentSpace from "../private-lessons/PrivateStudentSpace";
import "./course-aware.css";
import "./learner-home.css";

type AreaProps = { userId?: string };
type Tab = "overview" | "lessons" | "resources" | "live" | "community";
const courseTitle = (course: Course) => course.title;

function Frame({ children, area, learnerHome = false }: { children: React.ReactNode; area: "LEARNING SPACE" | "TEACHER STUDIO"; learnerHome?: boolean }) {
  const { signOut } = useAppAuth();
  return <main className={`ca${learnerHome ? " lrh" : ""}`}><div className="ca-shell">
    <header className="ca-top"><Link href="/learn" className="ca-brand">{learnerHome ? <>
      <img className="lrh-brand-logo" src={INSTITUTE_LOGO_URL} alt="Al-Raajih Institute" />
      <span className="lrh-brand-area">{area}</span>
    </> : <><span className="ca-seal">ر</span><span><b>AL-RAAJIH INSTITUTE</b><small>{area}</small></span></>}</Link>
      <div className="ca-top-actions"><Link href="/courses">Institute courses</Link><button type="button" onClick={() => void signOut()}><LogOut size={14} /> Sign out</button></div>
    </header>{children}
    <footer className="ca-footer"><span>AL-RAAJIH INSTITUTE</span><i /><span>LEARN WITH CARE · TEACH WITH CLARITY</span></footer>
  </div></main>;
}

function CourseCards({ courses, area }: { courses: Course[]; area: "learn" | "teacher" }) {
  return <div className="ca-courses">{courses.map((course, index) => <Link key={course.id} href={`/${area}/${course.id}`} className="ca-course">
    <span className="ca-course-mark">{String(index + 1).padStart(2, "0")}</span>
    <span className="ca-eyebrow">{area === "learn" ? "ASSIGNED COURSE" : "TEACHING COURSE"}</span>
    <h2>{courseTitle(course)}</h2><p>{course.description}</p>
    <div className="ca-course-foot"><span>{course.instructorName || "Al-Raajih Institute"}</span><span className="ca-arrow"><ArrowRight size={17} /></span></div>
  </Link>)}</div>;
}

const COURSE_COVERS: Record<CourseId, string> = {
  "tuhfatul-atfaal": "tuhfatul-atfaal.webp",
  jazariyyah: "jazariyyah.webp",
  "shatibiyya-durrah": "shatibiyya-durrah.webp",
};

function LearnerCourseCards({ courses }: { courses: Course[] }) {
  return <section className="lrh-courses" aria-label="Assigned courses">
    {courses.map((course, index) => (
      <Link key={course.id} href={`/learn/${course.id}`} className="lrh-course">
        <div className="lrh-cover" aria-hidden="true">
          <img src={`${import.meta.env.BASE_URL}images/course-covers/${COURSE_COVERS[course.id]}`} alt="" />
        </div>
        <div className="lrh-course-body">
          <div className="lrh-course-meta">
            <span className="lrh-course-index">{String(index + 1).padStart(2, "0")}</span>
            <span className="lrh-eyebrow">ASSIGNED COURSE</span>
          </div>
          <h2>{course.title}</h2>
          <p>{course.description}</p>
          <div className="lrh-course-foot">
            <span className="lrh-instructor-label">INSTRUCTOR<strong>{course.instructorName || "Al-Raajih Institute"}</strong></span>
            <span className="lrh-course-open">Open course <i><ArrowUpRight size={16} /></i></span>
          </div>
        </div>
      </Link>
    ))}
  </section>;
}

export function LearnerArea(_props: AreaProps) {
  const { user } = useAppAuth();
  const params = useParams<{ courseId?: string }>();
  const courseId = params.courseId as CourseId | undefined;
  const coursesQuery = useListStudentCourses();
  const courses = coursesQuery.data ?? [];
  const privateHomeQuery = useGetPrivateLessonHome({
    query: {
      queryKey: getGetPrivateLessonHomeQueryKey(),
      enabled: !coursesQuery.isLoading && !coursesQuery.error && courses.length === 0,
      retry: false,
      refetchOnWindowFocus: true,
    },
  });
  const selected = courses.find(course => course.id === courseId);
  if (coursesQuery.isLoading) return <StatePage title="Opening your study space" copy="Checking the courses assigned to your account." loading />;
  if (coursesQuery.error) return <StatePage title="Your courses could not load" copy={coursesQuery.error.message} retry={() => void coursesQuery.refetch()} />;
  if (!courseId && courses.length === 0 && privateHomeQuery.isLoading) {
    return <StatePage title="Opening your private study space" copy="Checking the access assigned to your account." loading />;
  }
  if (!courseId && courses.length === 0 && privateHomeQuery.error) {
    return <StatePage title="Your study space could not load" copy={privateHomeQuery.error.message} retry={() => void privateHomeQuery.refetch()} />;
  }
  if (!courseId && courses.length === 0 && privateHomeQuery.data?.isPrivateOnly) {
    return <PrivateStudentSpace home={privateHomeQuery.data} />;
  }
  if (!courseId) return <Frame area="LEARNING SPACE" learnerHome>
    <section className="lrh-welcome">
      <div className="lrh-welcome-copy">
        <span className="lrh-eyebrow">AL-RAAJIH <i /> YOUR STUDY</span>
        <h1>Your learning<br /><em>space.</em></h1>
        <p>Continue with a course assigned to you by the institute. Your lessons and course community are gathered here.</p>
      </div>
      <aside className="lrh-count" aria-label={`${courses.length} ${courses.length === 1 ? "course" : "courses"} assigned`}>
        <span className="lrh-count-number">{String(courses.length).padStart(2, "0")}</span>
        <span className="lrh-count-label">{courses.length === 1 ? <>COURSE<br />ASSIGNED</> : <>COURSES<br />ASSIGNED</>}</span>
      </aside>
    </section>
    {courses.length ? <>
      <div className="lrh-section-heading">
        <div><span className="lrh-eyebrow">A PLACE TO BEGIN</span><h2>Your assigned {courses.length === 1 ? "course" : "courses"}</h2></div>
        <span className="lrh-count-note">{courses.length} {courses.length === 1 ? "course" : "courses"}</span>
      </div>
      <LearnerCourseCards courses={courses} />
    </> : <div className="lrh-empty">
      <span className="lrh-eyebrow">NO COURSE ACCESS</span>
      <h2>Your study space is ready.</h2>
      <p>No courses have been assigned to this account yet. Please contact the institute team to ask about access. Course access is assigned by institute staff after payment has been verified.</p>
      <Link href="/courses">Explore institute courses <ArrowUpRight size={16} /></Link>
    </div>}
  </Frame>;
  if (!selected) return <StatePage title="Course access is not available" copy="This course is not assigned to your learner account. Contact the institute if you believe this is a mistake." />;
  return <LearningSpace
    key={selected.id}
    userId={user?.id ?? ""}
    courseId={selected.id}
    courseTitle={selected.title}
    courseDescription={selected.description}
    instructorName={selected.instructorName}
  />;
}

function LearnerCourse({ course }: { course: Course }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [activeLesson, setActiveLesson] = useState<CourseLesson | null>(null);
  const params = { courseId: course.id };
  const lessonsQuery = useListLessons(params, { query: { queryKey: getListLessonsQueryKey(params) } });
  const liveQuery = useListUpcomingLiveSessions(params, { query: { queryKey: getListUpcomingLiveSessionsQueryKey(params), refetchInterval: 60_000, refetchOnWindowFocus: true } });
  const lessons = lessonsQuery.data ?? [];
  const completedKey = `al-raajih:progress:${course.id}`;
  const [completed, setCompleted] = useState<number[]>(() => { try { return JSON.parse(localStorage.getItem(completedKey) || "[]"); } catch { return []; } });
  const units = useMemo(() => [...new Set(lessons.map(lesson => lesson.unit))], [lessons]);
  const nextLesson = lessons.find(lesson => !completed.includes(lesson.id)) ?? lessons[0];
  const progress = lessons.length ? Math.round(completed.filter(id => lessons.some(lesson => lesson.id === id)).length / lessons.length * 100) : 0;
  const markComplete = (lesson: CourseLesson) => setCompleted(current => {
    const next = current.includes(lesson.id) ? current.filter(id => id !== lesson.id) : [...current, lesson.id];
    try { localStorage.setItem(completedKey, JSON.stringify(next)); } catch { /* local progress still updates */ }
    return next;
  });
  const tabs: [Tab, string][] = [["overview", "Study home"], ["lessons", "Lessons"], ["live", "Live classes"], ["resources", "Resources"], ["community", "Discussions"]];
  return <Frame area="LEARNING SPACE">
    <div className="ca-detail-head"><div className="ca-shell"><div className="ca-crumb"><Link href="/learn">My courses</Link><ChevronRight size={13} /><span>{course.title}</span></div>
      <div className="ca-detail-title"><div><span className="ca-eyebrow">COURSE LEARNING SPACE</span><h1>{course.title}</h1><p>{course.description}</p></div><div className="ca-instructor"><small>COURSE INSTRUCTOR</small><strong>{course.instructorName}</strong></div></div>
    </div></div>
    <nav className="ca-tabs" aria-label="Course sections">{tabs.map(([value, label]) => <button key={value} type="button" aria-selected={tab === value} onClick={() => { setTab(value); setActiveLesson(null); }}>{label}</button>)}</nav>
    <div className="ca-content">
      {lessonsQuery.isLoading ? <div className="ca-empty">Loading course lessons…</div> : lessonsQuery.error ? <div className="ca-empty" role="alert">Course lessons could not load. <button onClick={() => void lessonsQuery.refetch()}>Try again</button></div> :
      activeLesson ? <article className="ca-lesson-view"><button type="button" onClick={() => setActiveLesson(null)}>← Back to {course.title}</button><span className="ca-eyebrow">{activeLesson.unit} · {activeLesson.type} LESSON</span><h2>{activeLesson.title}</h2><p>{course.instructorName}{activeLesson.duration ? ` · ${activeLesson.duration}` : ""}</p>
        {activeLesson.type === "video" && validYoutube(activeLesson.url) && <iframe className="ca-video" title={`${activeLesson.title} video`} src={validYoutube(activeLesson.url)!} allowFullScreen />}
        <p>{activeLesson.content.body || "Your instructor has not added lesson notes yet. Return here soon for more guidance."}</p>
        {activeLesson.url && activeLesson.type === "resource" && <a href={activeLesson.url} target="_blank" rel="noreferrer">Open course resource</a>}
        <div className="ca-lesson-actions"><button type="button" onClick={() => markComplete(activeLesson)}>{completed.includes(activeLesson.id) ? "Mark as in progress" : "Mark lesson complete"}</button></div>
      </article> :
      tab === "overview" ? <><div className="ca-lesson-layout"><section className="ca-feature"><span className="ca-eyebrow">A GUIDED PATH · {course.title}</span><h2>{nextLesson ? nextLesson.title : "Your course begins here."}</h2><p>{nextLesson ? `${nextLesson.unit} — continue at your own pace with ${course.instructorName}.` : "Published lessons will appear as your instructor prepares them."}</p>{nextLesson && <button onClick={() => setActiveLesson(nextLesson)}>Continue lesson <ArrowRight size={14} /></button>}</section><section className="ca-stat-card"><span className="ca-eyebrow">YOUR PROGRESS</span><strong>{progress}%</strong><span>{completed.filter(id => lessons.some(item => item.id === id)).length} of {lessons.length} lessons complete</span><div className="ca-progress"><i style={{ width: `${progress}%` }} /></div></section></div>
        <div className="ca-panel-title" style={{ marginTop: 34 }}><div><span className="ca-eyebrow">COURSE CONTENT</span><h2>Lessons by unit</h2></div><small>{lessons.length} PUBLISHED</small></div><LessonUnits lessons={lessons} units={units} onOpen={setActiveLesson} completed={completed} />
      </> :
      tab === "lessons" ? <><div className="ca-panel-title"><div><span className="ca-eyebrow">COURSE CONTENT</span><h2>Lessons by unit</h2></div><small>{lessons.length} PUBLISHED</small></div><LessonUnits lessons={lessons} units={units} onOpen={setActiveLesson} completed={completed} /></> :
      tab === "resources" ? <ResourceLibrary mode="student" courseId={course.id} courseTitle={course.title} /> :
      tab === "community" ? <CommunityFeed courseId={course.id} courseTitle={course.title} /> :
      <LiveClasses course={course} loading={liveQuery.isLoading} error={liveQuery.error?.message ?? ""} sessions={liveQuery.data ?? []} retry={() => void liveQuery.refetch()} />}
    </div>
  </Frame>;
}

function LessonUnits({ lessons, units, onOpen, completed }: { lessons: CourseLesson[]; units: string[]; onOpen: (lesson: CourseLesson) => void; completed: number[] }) {
  if (!lessons.length) return <div className="ca-empty">Your teacher has not published any lessons yet. Check back for the first course unit.</div>;
  return <div className="ca-list">{units.map((unit, index) => {
    const items = lessons.filter(lesson => lesson.unit === unit);
    return <section className="ca-unit" key={unit}><div className="ca-unit-head"><span>{String(index + 1).padStart(2, "0")} / {unit}</span><span>{items.length} {items.length === 1 ? "LESSON" : "LESSONS"}</span></div>
      {items.map((lesson, lessonIndex) => <button className="ca-lesson" key={lesson.id} onClick={() => onOpen(lesson)}><span className="ca-lesson-no">{completed.includes(lesson.id) ? <Check size={16} /> : `${String(lessonIndex + 1).padStart(2, "0")}`}</span><span className="ca-lesson-info"><strong>{lesson.title}</strong><small>{lesson.type.toUpperCase()}{lesson.duration ? ` · ${lesson.duration}` : ""}</small></span><span className="ca-lesson-action">{completed.includes(lesson.id) ? "Completed" : "Open"} <ArrowRight size={14} /></span></button>)}
    </section>;
  })}</div>;
}

function LiveClasses({ course, loading, error, sessions, retry }: { course: Course; loading: boolean; error: string; sessions: LiveSession[]; retry: () => void }) {
  return <><div className="ca-panel-title"><div><span className="ca-eyebrow">MEET YOUR TEACHER</span><h2>Live classes</h2></div></div>
    {loading ? <div className="ca-empty">Checking the course schedule…</div> : error ? <div className="ca-empty" role="alert">{error}<button onClick={retry}>Try again</button></div> : !sessions.length ? <div className="ca-empty">There are no live classes scheduled for {course.title} right now. New sessions will appear here when {course.instructorName} shares them.</div> :
      <div className="ca-live-grid">{sessions.map(session => <article className="ca-live" key={session.id}><span className="ca-eyebrow"><Radio size={13} /> LIVE TEACHING</span><h3>{session.title}</h3><p><CalendarDays size={14} /> {new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeStyle: "short", timeZone: session.timeZone }).format(new Date(session.startsAt))}</p><p>{session.details}</p><p>With {session.teacherName} · {session.durationMinutes} minutes</p><a href={session.meetingUrl} target="_blank" rel="noreferrer">Join live class <Video size={14} /></a></article>)}</div>}
  </>;
}

export function TeacherArea() {
  const params = useParams<{ courseId?: string }>();
  const courseId = params.courseId as CourseId | undefined;
  const query = useListTeacherCourses();
  const courses = query.data ?? [];
  const selected = courses.find(course => course.id === courseId);
  if (query.isLoading) return <StatePage title="Opening the teaching space" copy="Loading the courses assigned to your account." loading />;
  if (query.error) return <StatePage title="Your teaching courses could not load" copy={query.error.message} retry={() => void query.refetch()} />;
  if (!courseId) return <Frame area="TEACHER STUDIO"><section className="ca-hero"><div><span className="ca-eyebrow">AL-RAAJIH · TEACHING</span><h1>Teach with clarity.</h1><p>Choose an assigned course to manage its lessons, live classes, resources, and student discussions.</p></div><span className="ca-count">{courses.length} COURSES ASSIGNED</span></section>
    {courses.length ? <CourseCards courses={courses} area="teacher" /> : <div className="ca-state"><span className="ca-eyebrow">TEACHING ACCESS</span><h2>No teaching courses assigned.</h2><p>Please contact an institute administrator to have teaching access assigned to your account.</p></div>}
  </Frame>;
  if (!selected) return <StatePage title="Teaching access is unavailable" copy="This course has not been assigned to your teaching account. Contact an institute administrator." />;
  return <TeacherCourse course={selected} />;
}

function TeacherCourse({ course }: { course: Course }) {
  const qc = useQueryClient();
  const params = { courseId: course.id };
  const query = useListTeacherLessons(params, { query: { queryKey: getListTeacherLessonsQueryKey(params) } });
  const create = useCreateLesson(); const update = useUpdateLesson(); const remove = useDeleteLesson();
  const lessons = query.data ?? [];
  const [tab, setTab] = useState<Tab>("overview");
  const [editing, setEditing] = useState<TeacherLesson | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState(""); const [unit, setUnit] = useState(""); const [body, setBody] = useState("");
  const [url, setUrl] = useState(""); const [duration, setDuration] = useState(""); const [kind, setKind] = useState<LessonInput["type"]>("reading");
  const [status, setStatus] = useState<LessonInput["status"]>("Draft");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const busy = create.isPending || update.isPending || remove.isPending;
  const units = [...new Set(lessons.map(item => item.unit))];
  const filtered = lessons.filter(item => `${item.title} ${item.unit}`.toLowerCase().includes(search.toLowerCase()));
  const refresh = () => qc.invalidateQueries({ queryKey: getListTeacherLessonsQueryKey(params) });
  const blank = () => { setEditing(null);setTitle("");setUnit("");setBody("");setUrl("");setDuration("");setKind("reading");setStatus("Draft");setError("");setFormOpen(true); };
  const edit = (lesson: TeacherLesson) => { setEditing(lesson);setTitle(lesson.title);setUnit(lesson.unit);setBody(lesson.content.body ?? "");setUrl(lesson.url);setDuration(lesson.duration);setKind(lesson.type);setStatus(lesson.status);setError("");setFormOpen(true); };
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!title.trim() || !unit.trim()) { setError("Add a lesson title and course unit."); return; }
    const data: LessonInput = { courseId: course.id, title: title.trim(), unit: unit.trim(), duration: duration.trim(), url: url.trim(), status, type: kind, content: { ...(body.trim() ? { body: body.trim() } : {}) } };
    setError("");
    try { if (editing) await update.mutateAsync({ id: editing.id, data }); else await create.mutateAsync({ data }); await refresh();setFormOpen(false); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save the lesson."); }
  }
  async function toggle(lesson: TeacherLesson) {
    const data: LessonInput = { courseId: course.id, title: lesson.title, unit: lesson.unit, duration: lesson.duration, url: lesson.url, type: lesson.type, content: lesson.content, status: lesson.status === "Published" ? "Draft" : "Published" };
    try { await update.mutateAsync({ id: lesson.id, data }); await refresh(); } catch (e) { setError(e instanceof Error ? e.message : "Could not update lesson status."); }
  }
  async function deleteLesson(lesson: TeacherLesson) {
    if (!window.confirm(`Remove “${lesson.title}” from ${course.title}?`)) return;
    try { await remove.mutateAsync({ id: lesson.id }); await refresh(); } catch (e) { setError(e instanceof Error ? e.message : "Could not remove lesson."); }
  }
  const tabs: [Tab, string][] = [["overview", "Overview"], ["lessons", "Lesson units"], ["live", "Live classes"], ["resources", "Resources"], ["community", "Discussions"]];
  return <Frame area="TEACHER STUDIO"><div className="ca-detail-head"><div className="ca-shell"><div className="ca-crumb"><Link href="/teacher">Teaching courses</Link><ChevronRight size={13} /><span>{course.title}</span></div><div className="ca-detail-title"><div><span className="ca-eyebrow">TEACHER WORKSPACE</span><h1>{course.title}</h1><p>{course.description}</p></div><div className="ca-instructor"><small>COURSE INSTRUCTOR</small><strong>{course.instructorName}</strong></div></div></div></div>
    <nav className="ca-tabs" aria-label="Teacher course sections">{tabs.map(([value,label])=><button key={value} aria-selected={tab===value} onClick={()=>setTab(value)}>{label}</button>)}</nav>
    <div className="ca-content">
      {error && !formOpen && <div className="ca-empty" role="alert">{error}</div>}
      {tab === "overview" && <><div className="ca-lesson-layout"><section className="ca-feature"><span className="ca-eyebrow">COURSE AUTHORING</span><h2>Build a thoughtful path, one unit at a time.</h2><p>Organize this course in the units that make sense for your teaching. There are no fixed unit templates.</p><button onClick={() => { blank();setTab("lessons"); }}>Create a lesson unit <Plus size={14} /></button></section><section className="ca-stat-card"><span className="ca-eyebrow">LESSON LIBRARY</span><strong>{lessons.length}</strong><span>{lessons.filter(x=>x.status==="Published").length} published · {lessons.filter(x=>x.status==="Draft").length} drafts</span><div className="ca-progress"><i style={{width:`${lessons.length ? lessons.filter(x=>x.status==="Published").length/lessons.length*100 : 0}%`}} /></div></section></div><div className="ca-panel-title" style={{marginTop:32}}><div><span className="ca-eyebrow">YOUR COURSE</span><h2>Units in progress</h2></div><small>{units.length} UNITS</small></div>{units.length ? <div className="ca-list">{units.map((u,i)=><div className="ca-unit" key={u}><div className="ca-unit-head"><span>{String(i+1).padStart(2,"0")} / {u}</span><span>{lessons.filter(l=>l.unit===u).length} LESSONS</span></div></div>)}</div> : <div className="ca-empty">No course units yet. Add your first lesson to begin.</div>}</>}
      {tab === "lessons" && <><div className="ca-panel-title"><div><span className="ca-eyebrow">AUTHORING SPACE</span><h2>Lesson units</h2></div><button className="ca-primary" onClick={blank}><Plus size={14}/> Add lesson</button></div>
        {formOpen && <form className="ca-form" onSubmit={save}><div className="ca-panel-title"><div><span className="ca-eyebrow">{editing ? "EDIT LESSON" : "NEW LESSON"}</span><h2>{editing ? "Refine lesson" : "Create a lesson"}</h2></div></div>
          <div className="ca-form-row"><label>Lesson title<input value={title} onChange={e=>setTitle(e.target.value)} required maxLength={200}/></label><label>Unit name<input value={unit} onChange={e=>setUnit(e.target.value)} list="ca-course-units" required placeholder="Add a new unit or choose existing"/><datalist id="ca-course-units">{units.map(u=><option key={u} value={u}/>)}</datalist></label></div>
          <div className="ca-form-row"><label>Lesson format<select value={kind} onChange={e=>setKind(e.target.value as LessonInput["type"])}><option value="reading">Reading</option><option value="video">Video</option><option value="resource">Resource link</option><option value="practice">Guided practice</option></select></label><label>Duration<input value={duration} onChange={e=>setDuration(e.target.value)} placeholder="Optional"/></label></div>
          {kind==="video"||kind==="resource" ? <label>HTTPS link<input type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://"/></label> : null}
          <label>Lesson text<textarea value={body} onChange={e=>setBody(e.target.value)} maxLength={30000} placeholder="Write the explanation, reading, or practice instructions for this lesson."/></label>
          <label>Visibility<select value={status} onChange={e=>setStatus(e.target.value as LessonInput["status"])}><option value="Draft">Draft</option><option value="Published">Published</option></select></label>
          {error && <p role="alert">{error}</p>}<div><button type="button" onClick={()=>setFormOpen(false)}>Cancel</button> <button className="ca-primary" disabled={busy}>{busy?"Saving…":editing?"Save changes":"Save lesson"}</button></div>
        </form>}
        <div className="ca-toolbar"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search lessons and units" aria-label="Search lessons"/><span className="ca-count">{lessons.length} lessons</span></div>
        {query.isLoading ? <div className="ca-empty">Loading your lesson library…</div> : query.error ? <div className="ca-empty" role="alert">{query.error.message}<button onClick={()=>void query.refetch()}>Try again</button></div> : filtered.length ? <div className="ca-list">{units.filter(u=>filtered.some(l=>l.unit===u)).map((u,i)=><section className="ca-unit" key={u}><div className="ca-unit-head"><span>{String(i+1).padStart(2,"0")} / {u}</span><span>{filtered.filter(l=>l.unit===u).length} LESSONS</span></div>{filtered.filter(l=>l.unit===u).map(lesson=><div className="ca-lesson" key={lesson.id}><span className="ca-lesson-no"><FileText size={15}/></span><span className="ca-lesson-info"><strong>{lesson.title}</strong><small>{lesson.type.toUpperCase()} · {lesson.status}{lesson.duration?` · ${lesson.duration}`:""}</small></span><button onClick={()=>void toggle(lesson)}>{lesson.status==="Published"?"Unpublish":"Publish"}</button><button onClick={()=>edit(lesson)}>Edit</button><button onClick={()=>void deleteLesson(lesson)}>Remove</button></div>)}</section>)}</div> : <div className="ca-empty">{search ? "No lessons match that search." : "This course has no lessons yet. Add a lesson and write your own unit name to begin."}</div>}
      </>}
      {tab === "live" && <LiveSessionManager courseId={course.id} onNotice={() => void query.refetch()} />}
      {tab === "resources" && <ResourceLibrary mode="teacher" courseId={course.id} courseTitle={course.title} />}
      {tab === "community" && <TeacherCommunity course={course} />}
    </div>
  </Frame>;
}

function TeacherCommunity({ course }: { course: Course }) {
  const qc = useQueryClient();
  const params = { courseId: course.id };
  const postsKey = getListCommunityPostsQueryKey(params);
  const postsQuery = useListCommunityPosts(params, { query: { queryKey: postsKey } });
  const createPost = useCreateCommunityPost();
  const [kind,setKind]=useState<"announcement"|"discussion">("announcement");const [title,setTitle]=useState("");const [body,setBody]=useState("");const [error,setError]=useState("");
  async function submit(event: FormEvent) { event.preventDefault(); try { await createPost.mutateAsync({data:{courseId:course.id,kind,title:title.trim(),body:body.trim()}});setTitle("");setBody("");await qc.invalidateQueries({queryKey:postsKey}); } catch(e){setError(e instanceof Error?e.message:"Could not publish this post.");} }
  return <><div className="ca-panel-title"><div><span className="ca-eyebrow">{course.title} · COMMUNITY</span><h2>Share with your learners</h2></div></div><form className="ca-form" onSubmit={event=>void submit(event)}><div className="ca-form-row"><label>Post type<select value={kind} onChange={e=>setKind(e.target.value as typeof kind)}><option value="announcement">Announcement</option><option value="discussion">Discussion</option></select></label><label>Title<input required maxLength={120} value={title} onChange={e=>setTitle(e.target.value)}/></label></div><label>Message<textarea required maxLength={5000} value={body} onChange={e=>setBody(e.target.value)}/></label>{error&&<p role="alert">{error}</p>}<button className="ca-primary" disabled={createPost.isPending}>{createPost.isPending?"Publishing…":"Publish to course"}</button></form><CommunityFeed courseId={course.id} courseTitle={course.title}/></>;
}

function StatePage({ title, copy, retry, loading = false }: { title: string; copy: string; retry?: () => void; loading?: boolean }) {
  return <main className="ca"><div className="ca-shell"><header className="ca-top"><Link href="/learn" className="ca-brand"><span className="ca-seal">ر</span><span><b>AL-RAAJIH INSTITUTE</b><small>LEARNING PORTAL</small></span></Link></header><section className="ca-state"><span className="ca-eyebrow">{loading ? "PLEASE WAIT" : "STUDY SPACE"}</span><h2>{title}</h2><p>{copy}</p>{retry&&<button onClick={retry}>Try again</button>}</section></div></main>;
}

function validYoutube(url: string) {
  try { const parsed=new URL(url);const id=parsed.hostname==="youtu.be"?parsed.pathname.slice(1):parsed.hostname.endsWith("youtube.com")?parsed.searchParams.get("v"):null;return id&&/^[A-Za-z0-9_-]{11}$/.test(id)?`https://www.youtube-nocookie.com/embed/${id}`:null; } catch { return null; }
}
