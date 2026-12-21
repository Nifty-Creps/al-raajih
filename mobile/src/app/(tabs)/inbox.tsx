import { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useColors } from "@/components/theme";
import { EmptyState, ErrorState, Field, Gap, IconButton, Screen, Skeleton, Txt, tap } from "@/components/ui";
import { ComposeSheet, ConversationList, PeopleRail, useInbox } from "@/features/inbox";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth";
import { fonts, space } from "@/theme";
import { t } from "@/lib/i18n";

type Filter = "all" | "unread" | "classes" | "private";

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
      if (filter === "classes" && item.kind !== "class") return false;
      if (!q) return true;
      return `${item.conversation.participant.fullName} ${item.course?.title ?? ""} ${item.conversation.latestMessage?.body ?? ""}`.toLowerCase().includes(q);
    });
  }, [inbox.items, filter, search]);

  const options: { value: Filter; label: string; badge?: number }[] = [
    { value: "all", label: "All" },
    { value: "unread", label: "Unread", badge: inbox.unread || undefined },
    { value: "classes", label: "Classes" },
  ];
  if (inbox.hasPrivate) options.push({ value: "private", label: "Private" });

  return (
    <Screen tabs glow refreshing={inbox.isRefetching} onRefresh={inbox.refetch}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: space.lg }}>
        <View>
          <Txt variant="display">Messages</Txt>
          <Txt variant="small" faint>{inbox.unread ? t("{n} unread", { n: inbox.unread }) : teacher ? "Your learners, across every class" : "Your teachers, in one place"}</Txt>
        </View>
        {/* Learners never pick: their assigned teachers are already listed below. */}
        {teacher ? <IconButton name="edit" label="New message" onPress={() => setComposing(true)} color={c.accent} /> : null}
      </View>
      <Gap size={space.lg} />
      <Field label="" icon="search" placeholder="Search" value={search} onChangeText={setSearch} autoCapitalize="none" />
      {!search && filter === "all" ? (
        <>
          <Gap size={space.lg} />
          <PeopleRail items={inbox.items} />
        </>
      ) : null}
      <Gap size={space.lg} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        {options.map((o) => {
          const on = filter === o.value;
          return (
            <Pressable key={o.value} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { tap(); setFilter(o.value); }} style={{ flexDirection: "row", alignItems: "center", gap: 6, height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: on ? c.accentSoft : c.surface, borderWidth: 1, borderColor: on ? "rgba(173,191,202,0.45)" : c.line }}>
              <Txt variant="caption" color={on ? c.accent : c.muted} style={{ fontSize: 13, fontFamily: on ? fonts.bodyBold : fonts.bodyMedium }}>{o.label}</Txt>
              {o.badge ? <View style={{ minWidth: 18, height: 18, borderRadius: 9, backgroundColor: c.accent, alignItems: "center", justifyContent: "center", paddingHorizontal: 5 }}><Txt variant="caption" color={c.onAccent} style={{ fontSize: 10.5, fontFamily: fonts.bodyBold }}>{o.badge}</Txt></View> : null}
            </Pressable>
          );
        })}
      </ScrollView>
      <Gap size={space.sm} />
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
          title={filter === "unread" ? "You’re all caught up" : search ? "No matches" : teacher ? "No conversations yet" : "No teacher yet"}
          copy={filter === "unread" ? "New replies will show up here first." : teacher ? "Start a conversation with a learner in any of your classes." : "Your teacher will appear here as soon as the institute assigns you one."}
        />
      )}
      {composing ? <ComposeSheet courses={inbox.courses} includePrivate={inbox.hasPrivate} onClose={() => setComposing(false)} /> : null}
    </Screen>
  );
}
