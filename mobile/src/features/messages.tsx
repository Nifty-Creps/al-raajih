import { useState } from "react";
import { View } from "react-native";
import {
  getListClassMessageConversationsQueryKey,
  getListPrivateLessonConversationsQueryKey,
  useListClassMessageConversations,
  useListPrivateLessonConversations,
  type Course,
  type CourseId,
} from "@workspace/api-client-react";
import { Button, EmptyState, ErrorState, Loading } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { space } from "@/theme";
import { ComposeSheet, ConversationList, type InboxItem } from "./inbox";

export { openChat } from "./inbox";

/** Conversations for one course, shown inside that course's workspace. */
export function ClassMessages({ courseId, course }: { courseId: CourseId; course?: Course }) {
  const params = { courseId };
  const conversations = useListClassMessageConversations(params, { query: { queryKey: getListClassMessageConversationsQueryKey(params), refetchInterval: 20_000 } });
  const [composing, setComposing] = useState(false);
  const items: InboxItem[] = (conversations.data ?? []).map((conversation) => ({ key: conversation.id, kind: "class", conversation, course, sortAt: 0 }));
  const fallbackCourse: Course = course ?? ({ id: courseId, title: "This course" } as Course);
  return (
    <View style={{ gap: space.lg }}>
      <Button label="New message" icon="edit-3" kind="soft" onPress={() => setComposing(true)} />
      {conversations.isLoading ? (
        <Loading label="Loading messages…" />
      ) : conversations.error ? (
        <ErrorState message={errorMessage(conversations.error)} onRetry={() => void conversations.refetch()} />
      ) : !items.length ? (
        <EmptyState icon="message-circle" title="No conversations yet" copy="Private messages with this course’s teacher or learners appear here." />
      ) : (
        <ConversationList items={items} showCourse={false} />
      )}
      {composing ? <ComposeSheet courses={[fallbackCourse]} includePrivate={false} initialCourseId={courseId} onClose={() => setComposing(false)} /> : null}
    </View>
  );
}

/** Private-lesson conversations (one-to-one learners). */
export function PrivateMessages({ canChoose }: { canChoose: boolean }) {
  const conversations = useListPrivateLessonConversations({ query: { queryKey: getListPrivateLessonConversationsQueryKey(), refetchInterval: 20_000 } });
  const [composing, setComposing] = useState(false);
  const items: InboxItem[] = (conversations.data ?? []).map((conversation) => ({ key: conversation.id, kind: "private", conversation, sortAt: 0 }));
  return (
    <View style={{ gap: space.lg }}>
      {conversations.isLoading ? (
        <Loading label="Loading messages…" />
      ) : conversations.error ? (
        <ErrorState message={errorMessage(conversations.error)} onRetry={() => void conversations.refetch()} />
      ) : items.length ? (
        <ConversationList items={items} showCourse={false} />
      ) : (
        <EmptyState icon="message-circle" title="No messages yet" copy={canChoose ? "Start a conversation with one of your private learners." : "Message your teacher about your private lessons."} />
      )}
      <Button label={canChoose ? "Message a learner" : "Message your teacher"} icon="edit-3" kind="soft" onPress={() => setComposing(true)} />
      {composing ? <ComposeSheet courses={[]} includePrivate initialCourseId={undefined} onClose={() => setComposing(false)} /> : null}
    </View>
  );
}
