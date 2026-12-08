import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight, LoaderCircle, MessageCircle, Megaphone, RefreshCw, Send,
  ShieldCheck,
} from "lucide-react";
import {
  getListCommunityPostsQueryKey,
  useCreateCommunityReply,
  useListCommunityPosts,
  type CommunityPost, type CourseId,
} from "@workspace/api-client-react";

type FeedFilter = "all" | "announcement" | "discussion";

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function CommunityFeed({ courseId = "tuhfatul-atfaal", courseTitle = "Tuhfatul Atfaal" }: { courseId?: CourseId; courseTitle?: string }) {
  const queryClient = useQueryClient();
  const params = { courseId };
  const queryKey = getListCommunityPostsQueryKey(params);
  const postsQuery = useListCommunityPosts(params, {
    query: { queryKey, refetchInterval: 30_000, refetchOnWindowFocus: true },
  });
  const replyMutation = useCreateCommunityReply();
  const [filter, setFilter] = useState<FeedFilter>("all");
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [replyErrors, setReplyErrors] = useState<Record<number, string>>({});
  const posts = postsQuery.data ?? [];
  const visiblePosts = filter === "all" ? posts : posts.filter(post => post.kind === filter);
  const counts = {
    all: posts.length,
    announcement: posts.filter(post => post.kind === "announcement").length,
    discussion: posts.filter(post => post.kind === "discussion").length,
  };

  async function submitReply(event: FormEvent<HTMLFormElement>, post: CommunityPost) {
    event.preventDefault();
    const body = (drafts[post.id] ?? "").trim();
    if (!body || body.length > 2000 || replyMutation.isPending) return;
    setReplyErrors(current => ({ ...current, [post.id]: "" }));
    try {
      const reply = await replyMutation.mutateAsync({ id: post.id, data: { body } });
      queryClient.setQueryData<CommunityPost[]>(queryKey, current =>
        current?.map(item => item.id === post.id
          ? { ...item, replies: [...item.replies.filter(existing => existing.id !== reply.id), reply] }
          : item),
      );
      setDrafts(current => ({ ...current, [post.id]: "" }));
      void queryClient.invalidateQueries({ queryKey });
    } catch (error) {
      setReplyErrors(current => ({
        ...current,
        [post.id]: errorMessage(error, "Your reply could not be sent. Please try again."),
      }));
    }
  }

  return (
    <section className="sw-community" aria-labelledby="sw-community-title">
      <header className="sw-community-heading">
        <div>
          <span className="sw-eyebrow">{courseTitle.toUpperCase()} · COMMUNITY</span>
          <h1 id="sw-community-title">Announcements <em>&amp; discussions</em></h1>
          <p>Course updates and conversations shared by your teacher and fellow learners.</p>
        </div>
        <button
          className="sw-community-refresh"
          type="button"
          onClick={() => void postsQuery.refetch()}
          disabled={postsQuery.isFetching}
          aria-label="Refresh announcements and discussions"
          data-testid="button-refresh-community"
        >
          <RefreshCw size={15} className={postsQuery.isFetching ? "is-spinning" : ""} />
          <span>{postsQuery.isFetching ? "Refreshing" : "Refresh"}</span>
        </button>
      </header>

      <div className="sw-community-toolbar">
        <div className="sw-community-filters" role="tablist" aria-label="Filter community posts">
          {([
            ["all", "All posts"],
            ["announcement", "Announcements"],
            ["discussion", "Discussions"],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              id={`community-filter-${value}`}
              type="button"
              role="tab"
              aria-selected={filter === value}
              aria-controls="community-post-list"
              className={filter === value ? "selected" : ""}
              onClick={() => setFilter(value)}
              data-testid={`filter-community-${value}`}
            >
              {label}<span>{counts[value]}</span>
            </button>
          ))}
        </div>
        <span className="sw-community-note"><ShieldCheck size={14} /> Replies are shared with the course community</span>
      </div>

      {postsQuery.isLoading ? (
        <div className="sw-community-state" role="status">
          <LoaderCircle size={21} className="is-spinning" />
          <strong>Loading course updates</strong>
          <span>Gathering announcements and discussion threads.</span>
        </div>
      ) : postsQuery.error && !postsQuery.data ? (
        <div className="sw-community-state sw-community-error" role="alert">
          <MessageCircle size={22} />
          <strong>Community posts did not load</strong>
          <span>{errorMessage(postsQuery.error, "Please check your connection and try again.")}</span>
          <button type="button" onClick={() => void postsQuery.refetch()} disabled={postsQuery.isFetching}>Try again</button>
        </div>
      ) : posts.length === 0 ? (
        <div className="sw-community-state">
          <Megaphone size={22} />
          <strong>No course updates yet</strong>
          <span>Announcements and discussion threads will appear here when shared.</span>
        </div>
      ) : visiblePosts.length === 0 ? (
        <div className="sw-community-state">
          <MessageCircle size={22} />
          <strong>No {filter === "announcement" ? "announcements" : "discussions"} yet</strong>
          <span>Choose another view to see the rest of the course community.</span>
          <button type="button" onClick={() => setFilter("all")}>Show all posts</button>
        </div>
      ) : (
        <>
          {postsQuery.error && <p className="sw-community-stale" role="status">Could not refresh right now. Showing the latest posts already loaded.</p>}
          <div className="sw-community-post-list" id="community-post-list" role="tabpanel" aria-labelledby={`community-filter-${filter}`}>
            {visiblePosts.map(post => {
              const sending = replyMutation.isPending && replyMutation.variables?.id === post.id;
              const draft = drafts[post.id] ?? "";
              return (
                <article className="sw-community-post" key={post.id} data-testid={`community-post-${post.id}`}>
                  <div className="sw-community-post-top">
                    <span className={`sw-community-kind ${post.kind}`}>
                      {post.kind === "announcement" ? <Megaphone size={13} /> : <MessageCircle size={13} />}
                      {post.kind === "announcement" ? "Announcement" : "Discussion"}
                    </span>
                    <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
                  </div>
                  <h2>{post.title}</h2>
                  <div className="sw-community-post-body">{post.body}</div>
                  <div className="sw-community-author">
                    <span className="sw-community-avatar" aria-hidden="true">{post.author.fullName.trim().charAt(0).toUpperCase() || "?"}</span>
                    <strong>{post.author.fullName}</strong>
                    <span>{post.author.role === "admin" ? "Institute team" : post.author.role === "teacher" ? "Teacher" : "Learner"}</span>
                    {post.kind === "discussion" && <ArrowUpRight size={14} aria-hidden="true" />}
                  </div>

                  <section className="sw-community-replies" aria-label={`Replies to ${post.title}`}>
                    <div className="sw-community-replies-heading">
                      <MessageCircle size={14} />
                      <strong>{post.replies.length} {post.replies.length === 1 ? "reply" : "replies"}</strong>
                    </div>
                    {post.replies.length > 0 && (
                      <ol>
                        {post.replies.map(reply => (
                          <li key={reply.id}>
                            <div className="sw-community-reply-meta">
                              <strong>{reply.author.fullName}</strong>
                              <span>{reply.author.role === "admin" ? "Institute team" : reply.author.role === "teacher" ? "Teacher" : "Learner"}</span>
                              <time dateTime={reply.createdAt}>{formatDate(reply.createdAt)}</time>
                            </div>
                            <p>{reply.body}</p>
                          </li>
                        ))}
                      </ol>
                    )}
                    <form className="sw-community-reply-form" onSubmit={event => void submitReply(event, post)}>
                      <label className="sw-sr-only" htmlFor={`community-reply-${post.id}`}>Write a reply to {post.title}</label>
                      <textarea
                        id={`community-reply-${post.id}`}
                        value={draft}
                        onChange={event => setDrafts(current => ({ ...current, [post.id]: event.target.value }))}
                        maxLength={2000}
                        rows={2}
                        placeholder="Add a thoughtful reply…"
                        data-testid={`input-community-reply-${post.id}`}
                      />
                      <div className="sw-community-reply-actions">
                        <span>{draft.length}/2000</span>
                        <button type="submit" disabled={!draft.trim() || draft.length > 2000 || replyMutation.isPending} data-testid={`button-send-community-reply-${post.id}`}>
                          {sending ? <LoaderCircle size={14} className="is-spinning" /> : <Send size={14} />}
                          {sending ? "Sending…" : "Reply"}
                        </button>
                      </div>
                      {replyErrors[post.id] && <p className="sw-community-reply-error" role="alert">{replyErrors[post.id]}</p>}
                    </form>
                  </section>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
