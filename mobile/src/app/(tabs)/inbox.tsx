import { useMemo, useState } from "react";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useColors } from "@/components/theme";
import { EmptyState, ErrorState, Field, Gap, IconButton, PageHeader, Screen, Segmented, Skeleton } from "@/components/ui";
import { ComposeSheet, ConversationList, useInbox } from "@/features/inbox";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth";
import { space } from "@/theme";

type Filter = "all" | "unread" | "private";

export default function InboxScreen() {
  const c = useColors();
  const { user } = useAuth();
  const inbox = useInbox();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [composing, setComposing] = useState(false);
  const teacher = user?.role === "teacher";

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inbox.items.filter((item) => {
      if (filter === "unread" && !item.conversation.unreadCount) return false;
      if (filter === "private" && item.kind !== "private") return false;
      if (!q) return true;
      return `${item.conversation.participant.fullName} ${item.course?.title ?? ""} ${item.conversation.latestMessage?.body ?? ""}`.toLowerCase().includes(q);
    });
  }, [inbox.items, filter, search]);

  const options: { value: Filter; label: string; badge?: number }[] = [
    { value: "all", label: "All" },
    { value: "unread", label: "Unread", badge: inbox.unread || undefined },
  ];
  if (inbox.hasPrivate) options.push({ value: "private", label: "Private" });

  return (
    <Screen tabs glow refreshing={inbox.isRefetching} onRefresh={inbox.refetch}>
      <PageHeader
        eyebrow={teacher ? "Your learners" : "Your teachers"}
        title="Inbox"
        copy={teacher ? "Every conversation with your learners, across all your classes." : "Every conversation with your teachers, in one place."}
        right={<IconButton name="edit-3" label="New message" onPress={() => setComposing(true)} color={c.accent} />}
      />
      <Gap size={space.xl} />
      {inbox.items.length > 3 ? (
        <>
          <Field label="" icon="search" placeholder="Search people, classes or messages" value={search} onChangeText={setSearch} autoCapitalize="none" />
          <Gap size={space.md} />
        </>
      ) : null}
      <Segmented scroll={false} value={filter} onChange={setFilter} options={options} />
      <Gap size={space.lg} />
      {inbox.isLoading ? (
        <View style={{ gap: space.sm }}>
          <Skeleton />
          <Skeleton />
          <Skeleton />
        </View>
      ) : inbox.error ? (
        <ErrorState message={errorMessage(inbox.error)} onRetry={inbox.refetch} />
      ) : visible.length ? (
        <Animated.View entering={FadeInDown.duration(350)}>
          <ConversationList items={visible} />
        </Animated.View>
      ) : (
        <EmptyState
          icon={filter === "unread" ? "check-circle" : "message-circle"}
          title={filter === "unread" ? "You’re all caught up" : search ? "No matches" : "No conversations yet"}
          copy={filter === "unread" ? "New replies will show up here first." : teacher ? "Start a conversation with a learner in any of your classes." : "Ask your teacher a question about a lesson or class."}
        />
      )}
      {composing ? <ComposeSheet courses={inbox.courses} includePrivate={inbox.hasPrivate} onClose={() => setComposing(false)} /> : null}
    </Screen>
  );
}
