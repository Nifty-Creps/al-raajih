import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetCourseResourceFileUrl,
  getListCourseResourcesQueryKey,
  useCreateCourseResource,
  useDeleteCourseResource,
  useListCourseResources,
  useRequestCourseResourceUploadUrl,
  type CourseId, type CourseResource,
} from "@workspace/api-client-react";
import { AlertCircle, BookOpen, ExternalLink, FileText, FileUp, Image, LoaderCircle, Search, ShieldCheck, Trash2, X } from "lucide-react";
import "./ResourceLibrary.css";

type ResourceLibraryProps = {
  mode: "student" | "teacher";
  courseId?: CourseId;
  courseTitle?: string;
  autoOpenUpload?: boolean;
  onAutoOpenUpload?: () => void;
};
type UploadStage = "idle" | "signing" | "uploading" | "saving";

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = new Set(["pdf", "ppt", "pptx", "doc", "docx", "xls", "xlsx", "png", "jpg", "jpeg", "webp"]);
const ACCEPT_ATTRIBUTE = ".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.webp";
const formatSize = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(bytes >= 10 * 1024 * 1024 ? 0 : 1)} MB`;
};
const fileExtension = (fileName: string) => fileName.split(".").pop()?.toLowerCase() ?? "file";
const displayDate = (date: string) => {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? "Date unavailable" : new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(parsed);
};
const getErrorMessage = (error: unknown, fallback: string) => error instanceof Error && error.message ? error.message : fallback;
const uploadStageText: Record<Exclude<UploadStage, "idle">, string> = {
  signing: "Preparing a secure upload…",
  uploading: "Uploading your file…",
  saving: "Adding it to the library…",
};

export default function ResourceLibrary({
  mode,
  courseId = "tuhfatul-atfaal",
  courseTitle = "Tuhfatul Atfaal",
  autoOpenUpload = false,
  onAutoOpenUpload,
}: ResourceLibraryProps) {
  const queryClient = useQueryClient();
  const params = { courseId };
  const list = useListCourseResources(params, {
    query: { queryKey: getListCourseResourcesQueryKey(params), refetchInterval: 30_000, refetchOnWindowFocus: true },
  });
  const requestUpload = useRequestCourseResourceUploadUrl();
  const createResource = useCreateCourseResource();
  const deleteResource = useDeleteCourseResource();
  const [search, setSearch] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [stage, setStage] = useState<UploadStage>("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resources = list.data ?? [];
  const filteredResources = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return resources;
    return resources.filter(resource => `${resource.title} ${resource.description} ${resource.fileName}`.toLowerCase().includes(term));
  }, [resources, search]);
  const busy = stage !== "idle";

  useEffect(() => {
    if (!autoOpenUpload) return;
    setUploadOpen(true);
    onAutoOpenUpload?.();
  }, [autoOpenUpload, onAutoOpenUpload]);

  const resetUpload = () => {
    setSelectedFile(null);
    setTitle("");
    setDescription("");
    setUploadError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setUploadError("");
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const extension = fileExtension(file.name);
    if (!ACCEPTED_EXTENSIONS.has(extension)) {
      setSelectedFile(null);
      event.target.value = "";
      setUploadError("That file type is not supported. Choose a PDF, Office document or spreadsheet, or PNG, JPG, or WebP image.");
      return;
    }
    if (file.size < 1 || file.size > MAX_FILE_SIZE) {
      setSelectedFile(null);
      event.target.value = "";
      setUploadError(file.size > MAX_FILE_SIZE ? "This file is larger than 50 MB. Choose a smaller file to continue." : "This file is empty. Choose a file with content.");
      return;
    }
    setSelectedFile(file);
    setTitle(current => current || file.name.replace(/\.[^.]+$/, "").slice(0, 160));
  };

  const submitUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile) {
      setUploadError("Choose a file before adding it to the library.");
      return;
    }
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setUploadError("Add a title so students can find this resource.");
      return;
    }
    if (cleanTitle.length > 160 || description.trim().length > 1000) {
      setUploadError("Keep the title to 160 characters and the description to 1,000 characters or fewer.");
      return;
    }

    setUploadError("");
    try {
      setStage("signing");
      const signed = await requestUpload.mutateAsync({ data: { courseId, kind: "resource", fileName: selectedFile.name, size: selectedFile.size } });
      setStage("uploading");
      const response = await fetch(signed.uploadURL, {
        method: "PUT",
        headers: { "Content-Type": signed.contentType },
        body: selectedFile,
      });
      if (!response.ok) {
        throw new Error(response.status === 413
          ? "The storage service rejected this file size. Try a smaller file."
          : `The file could not be uploaded (server returned ${response.status}). Please try again.`);
      }
      setStage("saving");
      await createResource.mutateAsync({
        data: {
          courseId,
          kind: "resource",
          title: cleanTitle,
          description: description.trim(),
          fileName: signed.fileName,
          size: signed.size,
          objectPath: signed.objectPath,
        },
      });
      await queryClient.invalidateQueries({ queryKey: getListCourseResourcesQueryKey(params) });
      resetUpload();
      setUploadOpen(false);
    } catch (error) {
      setUploadError(getErrorMessage(error, "The resource could not be added. Check your connection and try again."));
    } finally {
      setStage("idle");
    }
  };

  const removeResource = async (resource: CourseResource) => {
    if (!window.confirm(`Remove “${resource.title}” from the course resource library? Students will no longer be able to open it.`)) return;
    setActionError("");
    try {
      await deleteResource.mutateAsync({ id: resource.id });
      await queryClient.invalidateQueries({ queryKey: getListCourseResourcesQueryKey(params) });
    } catch (error) {
      setActionError(getErrorMessage(error, "This resource could not be removed. Please try again."));
    }
  };

  const openUpload = () => {
    resetUpload();
    setActionError("");
    setUploadOpen(value => !value);
  };

  return (
    <main className="rl-library">
      <div className="rl-wrap">
        <header className="rl-intro">
          <div className="rl-intro-copy">
            <span className="rl-eyebrow">{courseTitle.toUpperCase()} · COURSE CONTENT</span>
            <h1>{mode === "teacher" ? <>Course <em>resources.</em></> : <>Study <em>resources.</em></>}</h1>
            <p>{mode === "teacher" ? `Manage the files shared with your ${courseTitle} students.` : `A quiet shelf for the notes, references, and study files that support your ${courseTitle} learning.`}</p>
          </div>
          <span className="rl-intro-mark" lang="ar" dir="rtl" aria-hidden="true">ط</span>
        </header>

        {actionError && <p className="rl-alert" role="alert">{actionError}</p>}

        <div className="rl-toolbar">
          <div className="rl-count"><strong>{resources.length.toString().padStart(2, "0")}</strong><span>{resources.length === 1 ? "course resource" : "course resources"}</span></div>
          <div className="rl-tools">
            <label className="rl-search">
              <Search size={15} aria-hidden="true" />
              <input type="search" aria-label="Search course resources" placeholder="Search resources" value={search} onChange={event => setSearch(event.target.value)} />
              {search && <button className="rl-clear" type="button" aria-label="Clear search" onClick={() => setSearch("")}><X size={13} /></button>}
            </label>
            {mode === "teacher" && <button className="rl-button rl-button-primary" type="button" aria-expanded={uploadOpen} aria-controls="rl-upload-form" onClick={openUpload}>
              {uploadOpen ? <X size={15} /> : <FileUp size={15} />}{uploadOpen ? "Close upload" : "Add a resource"}
            </button>}
          </div>
        </div>

        {mode === "teacher" && uploadOpen && <form className="rl-upload-panel" id="rl-upload-form" onSubmit={event => void submitUpload(event)}>
          <div>
            <div className="rl-upload-heading">
              <span className="rl-upload-icon"><FileUp size={18} /></span>
              <div><h2>Add to the shelf</h2><p>Share a file with every student in the course.</p></div>
            </div>
            <label className="rl-file-drop" htmlFor="rl-file-input">
              <FileText size={19} aria-hidden="true" />
              <span><strong>{selectedFile?.name ?? "Choose a file to upload"}</strong><small>{selectedFile ? formatSize(selectedFile.size) : "PDF, Office files, or an image · up to 50 MB"}</small></span>
              <input ref={fileInputRef} id="rl-file-input" type="file" accept={ACCEPT_ATTRIBUTE} onChange={chooseFile} disabled={busy} aria-describedby="rl-file-guidance" />
            </label>
            <p className="rl-upload-hint" id="rl-file-guidance">Accepted: PDF, PPT/PPTX, DOC/DOCX, XLS/XLSX, PNG, JPG/JPEG, WebP. Maximum 50 MB.</p>
          </div>
          <div className="rl-fields">
            <label className="rl-field">Resource title
              <input value={title} onChange={event => setTitle(event.target.value)} maxLength={160} required placeholder="A clear name for this file" disabled={busy} />
            </label>
            <label className="rl-field">Description <span>(optional)</span>
              <textarea value={description} onChange={event => setDescription(event.target.value)} maxLength={1000} rows={2} placeholder="A short note about when to use it" disabled={busy} />
            </label>
          </div>
          <div className="rl-upload-bottom">
            <span className="rl-upload-hint">Files are stored securely and become available once the upload is complete.</span>
            <button className="rl-button rl-button-primary" type="submit" disabled={busy || !selectedFile}>
              {busy ? <><LoaderCircle className="rl-spin" size={15} />{uploadStageText[stage as Exclude<UploadStage, "idle">]}</> : <><FileUp size={15} />Add to library</>}
            </button>
          </div>
          {uploadError && <p className="rl-upload-status" role="alert"><AlertCircle size={15} />{uploadError}</p>}
          {busy && <p className="rl-upload-status" role="status" aria-live="polite"><LoaderCircle className="rl-spin" size={15} />{uploadStageText[stage as Exclude<UploadStage, "idle">]}</p>}
        </form>}

        {list.isLoading ? <div className="rl-skeleton" aria-label="Loading course resources" aria-busy="true">
          <div className="rl-skeleton-row" /><div className="rl-skeleton-row" /><div className="rl-skeleton-row" />
        </div> : list.error && !list.data ? <div className="rl-state" role="alert">
          <span className="rl-state-icon"><AlertCircle size={20} /></span>
          <strong>The resource shelf could not open.</strong>
          <span>{list.error.message || "Your course files are temporarily unavailable."} Try again to reload the library.</span>
          <button type="button" onClick={() => void list.refetch()} disabled={list.isFetching}>{list.isFetching ? "Trying again…" : "Try again"}</button>
        </div> : resources.length === 0 ? <div className="rl-state">
          <span className="rl-state-icon"><BookOpen size={20} /></span>
          <strong>{mode === "teacher" ? "A clear shelf, ready for a first file." : "No resources have been shared yet."}</strong>
          <span>{mode === "teacher" ? "Add a study guide or reference and it will appear here for your learners." : "When your teacher shares course files, they will be ready here."}</span>
          {mode === "teacher" && <button type="button" onClick={() => setUploadOpen(true)}>Add the first resource</button>}
        </div> : filteredResources.length === 0 ? <div className="rl-state">
          <span className="rl-state-icon"><Search size={19} /></span>
          <strong>No resources found.</strong>
          <span>Nothing in the title, description, or file name matches “{search.trim()}”.</span>
          <button type="button" onClick={() => setSearch("")}>Clear search</button>
        </div> : <div className="rl-list" aria-label="Course resources">
          {filteredResources.map(resource => {
            const extension = fileExtension(resource.fileName);
            const imageFile = ["png", "jpg", "jpeg", "webp"].includes(extension);
            const iconClass = imageFile ? "image" : extension === "pdf" ? "pdf" : "";
            return <article className="rl-card" key={resource.id}>
              <span className={`rl-file-icon ${iconClass}`} data-ext={extension.slice(0, 5)} aria-label={`${extension.toUpperCase()} file`}><>{imageFile ? <Image size={21} /> : <FileText size={21} />}</></span>
              <div className="rl-card-copy">
                <div className="rl-card-topline"><time dateTime={resource.createdAt}>{displayDate(resource.createdAt)}</time></div>
                <h3>{resource.title}</h3>
                {resource.description && <p>{resource.description}</p>}
                <div className="rl-meta"><span className="rl-filename" title={resource.fileName}>{resource.fileName}</span><i /><span>{formatSize(resource.size)}</span><i /><span>{resource.uploaderName}</span></div>
              </div>
              <div className="rl-actions">
                <a className="rl-open" href={getGetCourseResourceFileUrl(resource.id)} target="_blank" rel="noreferrer" aria-label={`Open resource ${resource.title}`}>
                  Open file <ExternalLink size={14} />
                </a>
                {mode === "teacher" && <button className="rl-remove" type="button" aria-label={`Remove ${resource.title}`} title="Remove resource" disabled={deleteResource.isPending} onClick={() => void removeResource(resource)}><Trash2 size={16} /></button>}
              </div>
            </article>;
          })}
        </div>}

        <p className="rl-footnote"><ShieldCheck size={14} /><span>Course resources are shared within the Tuhfatul Atfaal learning space. Open a file to view or download it.</span></p>
      </div>
    </main>
  );
}
