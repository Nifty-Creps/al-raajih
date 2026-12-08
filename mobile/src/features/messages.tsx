import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import {
  getListClassMessageConversationsQueryKey,
  getListClassMessageParticipantsQueryKey,
  getListPrivateLessonConversationsQueryKey,
  getListPrivateLessonMessageParticipantsQueryKey,
  useCreateClassMessageConversation,
  useCreatePrivateLessonConversation,
  useListClassMessageConversations,
  useListClassMessageParticipants,
  useListPrivateLessonConversations,
  useListPrivateLessonMessageParticipants,
  type ClassMessageParticipant,
  type CourseId,
  type PrivateConversation,
  type ClassConversation,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Avatar, Button, EmptyState, ErrorState, Loading, Notice, Sheet, Txt, tap } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { relativeTime } from "@/lib/format";
import { useAuth } from "@/providers/auth";
import { radius, space } from "@/theme";

type Kind = "class" | "private";

export function openChat(kind: Kind, conversation: { id: string; participant: ClassMessageParticipant }) {
  router.push({ pathname: "/messages/[kind]/[id]", params: { kind, id: conversation.id, name: conversation.participant.fullName } });
}

function ConversationRow({ conversation, kind, first }: { conversation: ClassConversation | PrivateConversation; kind: Kind; first: boolean }) {
  const c = useColors();
  const { user } = useAuth();
  const latest = conversation.latestMessage;
  const unread = conversation.unreadCount > 0;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Conversation with ${conversation.participant.fullName}${unread ? `, ${conversation.unreadCount} unread` : ""}`}
      onPress={() => {
        tap();
        openChat(kind, conversation);
      }}
      style={({ pressed }) => [{ flexDirection: "row", gap: space.md, alignItems: "center", padding: space.lg, backgroundColor: pressed ? c.raised : c.surface, borderTopWidth: first ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.line }]}
    >
      <Avatar name={conversation.participant.fullName} size={44} />
      <View style={{ flex: 1, gap: 3 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space.sm }}>
          <Txt variant="bodyStrong" numberOfLines={1} style={{ flex: 1 }}>{conversation.participant.fullName}</Txt>
          {latest ? <Txt variant="small" faint>{relativeTime(latest.createdAt)}</Txt> : null}
        </View>
        <Txt variant="small" color={unread ? c.text : c.muted} numberOfLines={1}>
          {latest ? `${latest.senderId === user?.id ? "You: " : ""}${latest.body}` : `Say salaam to your ${conversation.participant.role === "teacher" ? "teacher" : conversation.participant.role === "student" ? "learner" : "institute"}`}
        </Txt>
      </View>
      {unread ? (
        <View style={{ minWidth: 22, height: 22, borderRadius: 11, backgroundColor: c.accent, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 }}>
          <Txt variant="kicker" color={c.onAccent}>{conversation.unreadCount}</Txt>
        </View>
      ) : (
        <Feather name="chevron-right" size={16} color={c.faint} />
      )}
    </Pressable>
  );
}

function ConversationList({ items, kind }: { items: (ClassConversation | PrivateConversation)[]; kind: Kind }) {
  const c = useColors();
  return (
    <View style={{ borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, overflow: "hidden" }}>
      {items.map((conversation, index) => (
        <ConversationRow key={conversation.id} conversation={conversation} kind={kind} first={index === 0} />
      ))}
    </View>
  );
}

function ParticipantPicker({ participants, onPick, onClose, busy, error }: { participants: ClassMessageParticipant[]; onPick: (p: ClassMessageParticipant) => void; onClose: () => void; busy: boolean; error: string }) {
  const c = useColors();
  return (
    <Sheet visible onClose={onClose} kicker="New message" title="Who would you like to message?">
      {error ? <Notice tone="danger">{error}</Notice> : null}
      {!participants.length ? (
        <EmptyState icon="users" title="No one to message yet" copy="People become available here once they’re assigned to this course." />
      ) : (
        <View style={{ borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, overflow: "hidden", opacity: busy ? 0.6 : 1 }}>
          {participants.map((p, index) => (
            <Pressable key={p.id} disabled={busy} onPress={() => { tap(); onPick(p); }} style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, backgroundColor: pressed ? c.raised : c.surface, borderTopWidth: index ? StyleSheet.hairlineWidth : 0, borderTopColor: c.line }]}>
              <Avatar name={p.fullName} size={38} />
              <View style={{ flex: 1 }}>
                <Txt variant="bodyStrong">{p.fullName}</Txt>
                <Txt variant="small" faint>{p.role === "teacher" ? "Teacher" : p.role === "student" ? "Learner" : "Institute"}</Txt>
              </View>
              <Feather name="send" size={16} color={c.accent} />
            </Pressable>
          ))}
        </View>
      )}
    </Sheet>
  );
}

export function ClassMessages({ courseId }: { courseId: CourseId }) {
  const params = { courseId };
  const conversations = useListClassMessageConversations(params, { query: { queryKey: getListClassMessageConversationsQueryKey(params), refetchInterval: 20_000 } });
  const participants = useListClassMessageParticipants(params, { query: { queryKey: getListClassMessageParticipantsQueryKey(params) } });
  const create = useCreateClassMessageConversation();
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState("");

  const start = async (participant: ClassMessageParticipant) => {
    setError("");
    try {
      const conversation = await create.mutateAsync({ data: { courseId, participantId: participant.id } });
      setPicking(false);
      openChat("class", conversation);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <View style={{ gap: space.lg }}>
      <Button label="New message" icon="edit" kind="secondary" onPress={() => setPicking(true)} />
      {conversations.isLoading ? (
        <Loading label="Loading messages…" />
      ) : conversations.error ? (
        <ErrorState message={errorMessage(conversations.error)} onRetry={() => void conversations.refetch()} />
      ) : !conversations.data?.length ? (
        <EmptyState icon="message-circle" title="No conversations yet" copy="Private messages with your course’s teacher or learners appear here." />
      ) : (
        <ConversationList items={conversations.data} kind="class" />
      )}
      {picking ? <ParticipantPicker participants={participants.data ?? []} busy={create.isPending} error={error} onClose={() => setPicking(false)} onPick={(p) => void start(p)} /> : null}
    </View>
  );
}

export function PrivateMessages({ canChoose }: { canChoose: boolean }) {
  const conversations = useListPrivateLessonConversations({ query: { queryKey: getListPrivateLessonConversationsQueryKey(), refetchInterval: 20_000 } });
  const participants = useListPrivateLessonMessageParticipants({ query: { queryKey: getListPrivateLessonMessageParticipantsQueryKey(), enabled: canChoose } });
  const create = useCreatePrivateLessonConversation();
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState("");

  const start = async (participantId?: string) => {
    setError("");
    try {
      const conversation = await create.mutateAsync({ data: participantId ? { participantId } : {} });
      setPicking(false);
      openChat("private", conversation);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <View style={{ gap: space.lg }}>
      {error && !picking ? <Notice tone="danger">{error}</Notice> : null}
      {conversations.isLoading ? (
        <Loading label="Loading messages…" />
      ) : conversations.error ? (
        <ErrorState message={errorMessage(conversations.error)} onRetry={() => void conversations.refetch()} />
      ) : conversations.data?.length ? (
        <ConversationList items={conversations.data} kind="private" />
      ) : (
        <EmptyState icon="message-circle" title="No messages yet" copy={canChoose ? "Start a conversation with one of your private learners." : "Message your teacher about your private lessons."} />
      )}
      <Button
        label={canChoose ? "Message a learner" : "Message your teacher"}
        icon="edit"
        kind="secondary"
        loading={create.isPending && !picking}
        onPress={() => (canChoose ? setPicking(true) : void start())}
      />
      {picking ? <ParticipantPicker participants={participants.data ?? []} busy={create.isPending} error={error} onClose={() => setPicking(false)} onPick={(p) => void start(p.id)} /> : null}
    </View>
  );
}
