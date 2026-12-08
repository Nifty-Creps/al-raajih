import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import {
  getListCommunityPostsQueryKey,
  useCreateCommunityPost,
  useCreateCommunityReply,
  useListCommunityPosts,
  type CommunityPost,
  type CourseId,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Avatar, Button, Chip, EmptyState, ErrorState, Field, Loading, Notice, Segmented, Sheet, Txt, tap } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { relativeTime } from "@/lib/format";
import { fonts, radius, space } from "@/theme";

function ReplyBox({ post, onSent }: { post: CommunityPost; onSent: () => void }) {
  const c = useColors();
  const reply = useCreateCommunityReply();
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const send = async () => {
    if (!body.trim()) return;
    setError("");
    try {
      await reply.mutateAsync({ id: post.id, data: { body: body.trim() } });
      setBody("");
      onSent();
    } catch (e) {
      setError(errorMessage(e, "Your reply couldn’t be posted."));
    }
  };
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: "row", gap: space.sm, alignItems: "flex-end" }}>
        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="Write a reply…"
          placeholderTextColor={c.faint}
          multiline
          maxLength={3000}
          style={{ flex: 1, minHeight: 42, maxHeight: 120, borderRadius: 21, borderWidth: 1, borderColor: c.line, paddingHorizontal: space.lg, paddingTop: 11, paddingBottom: 11, color: c.text, fontFamily: fonts.body, fontSize: 15, backgroundColor: c.sunken }}
        />
        <Pressable accessibilityRole="button" accessibilityLabel="Send reply" disabled={!body.trim() || reply.isPending} onPress={() => { tap(); void send(); }} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: body.trim() ? c.accent : c.raised, alignItems: "center", justifyContent: "center" }}>
          <Feather name="arrow-up" size={18} color={body.trim() ? c.onAccent : c.faint} />
        </Pressable>
      </View>
      {error ? <Txt variant="small" color={c.danger}>{error}</Txt> : null}
    </View>
  );
}

function PostCard({ post, onChanged }: { post: CommunityPost; onChanged: () => void }) {
  const c = useColors();
  const [open, setOpen] = useState(false);
  const announcement = post.kind === "announcement";
  return (
    <View style={{ borderRadius: radius.lg, backgroundColor: announcement ? "rgba(173,191,202,0.06)" : c.surface, borderWidth: 1, borderColor: announcement ? "rgba(173,191,202,0.35)" : c.line, padding: space.lg, gap: space.md }}>
      <View style={{ flexDirection: "row", gap: space.md, alignItems: "center" }}>
        <Avatar name={post.author.fullName} size={36} />
        <View style={{ flex: 1 }}>
          <Txt variant="bodyStrong">{post.author.fullName}</Txt>
          <Txt variant="small" faint>{post.author.role === "student" ? "Learner" : post.author.role === "teacher" ? "Teacher" : "Institute"} · {relativeTime(post.createdAt)}</Txt>
        </View>
        <Chip label={announcement ? "Announcement" : "Discussion"} tone={announcement ? "accent" : "info"} icon={announcement ? "volume-2" : "message-square"} />
      </View>
      <Txt variant="title" style={{ fontSize: 20, lineHeight: 25 }}>{post.title}</Txt>
      <Txt color="#DDD8CD">{post.body}</Txt>
      <Pressable accessibilityRole="button" onPress={() => { tap(); setOpen((v) => !v); }} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Feather name="message-square" size={14} color={c.accent} />
        <Txt variant="small" accent>{post.replies.length ? `${post.replies.length} ${post.replies.length === 1 ? "reply" : "replies"}` : "Reply"}</Txt>
        <Feather name={open ? "chevron-up" : "chevron-down"} size={14} color={c.accent} />
      </Pressable>
      {open ? (
        <View style={{ gap: space.md, paddingTop: space.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }}>
          {post.replies.map((reply) => (
            <View key={reply.id} style={{ flexDirection: "row", gap: space.sm }}>
              <Avatar name={reply.author.fullName} size={28} />
              <View style={{ flex: 1, gap: 2 }}>
                <Txt variant="small"><Txt variant="small" style={{ fontFamily: fonts.bodyBold }}>{reply.author.fullName}</Txt>  <Txt variant="small" faint>{relativeTime(reply.createdAt)}</Txt></Txt>
                <Txt variant="small" muted>{reply.body}</Txt>
              </View>
            </View>
          ))}
          <ReplyBox post={post} onSent={onChanged} />
        </View>
      ) : null}
    </View>
  );
}

function ComposeSheet({ courseId, onClose, onPosted }: { courseId: CourseId; onClose: () => void; onPosted: () => void }) {
  const create = useCreateCommunityPost();
  const [kind, setKind] = useState<"announcement" | "discussion">("announcement");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const submit = async () => {
    setError("");
    if (!title.trim() || !body.trim()) return setError("Add a title and a message.");
    try {
      await create.mutateAsync({ data: { courseId, kind, title: title.trim(), body: body.trim() } });
      onPosted();
      onClose();
    } catch (e) {
      setError(errorMessage(e, "Could not publish this post."));
    }
  };
  return (
    <Sheet visible onClose={onClose} kicker="Course community" title="Share with your learners" footer={<Button label="Publish to course" loading={create.isPending} onPress={() => void submit()} />}>
      <Segmented scroll={false} value={kind} onChange={setKind} options={[{ value: "announcement", label: "Announcement" }, { value: "discussion", label: "Discussion" }]} />
      <Field label="Title" value={title} onChangeText={setTitle} maxLength={120} />
      <Field label="Message" value={body} onChangeText={setBody} multiline maxLength={5000} />
      {error ? <Notice tone="danger">{error}</Notice> : null}
    </Sheet>
  );
}

export function CommunityFeed({ courseId, canPost, autoCompose }: { courseId: CourseId; canPost?: boolean; autoCompose?: boolean }) {
  const queryClient = useQueryClient();
  const params = { courseId };
  const key = getListCommunityPostsQueryKey(params);
  const query = useListCommunityPosts(params, { query: { queryKey: key, refetchInterval: 30_000 } });
  const [composing, setComposing] = useState(!!autoCompose);
  const refresh = () => void queryClient.invalidateQueries({ queryKey: key });
  return (
    <View style={{ gap: space.lg }}>
      {canPost ? <Button label="Post to the class" icon="edit-3" kind="soft" onPress={() => setComposing(true)} /> : null}
      {query.isLoading ? (
        <Loading label="Loading discussions…" />
      ) : query.error ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />
      ) : !query.data?.length ? (
        <EmptyState icon="message-square" title="No posts yet" copy={canPost ? "Share an announcement or start a discussion for this course." : "Announcements and discussions from your teacher will appear here."} />
      ) : (
        query.data.map((post) => <PostCard key={post.id} post={post} onChanged={refresh} />)
      )}
      {composing ? <ComposeSheet courseId={courseId} onClose={() => setComposing(false)} onPosted={refresh} /> : null}
    </View>
  );
}
