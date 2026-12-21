import { Feather } from "@/components/icon";
import { useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  getListClassConversationMessagesQueryKey,
  getListPrivateLessonConversationMessagesQueryKey,
  useListClassConversationMessages,
  useListPrivateLessonConversationMessages,
  useMarkClassConversationRead,
  useMarkPrivateLessonConversationRead,
  useSendClassMessage,
  useSendPrivateLessonMessage,
  type ClassMessage,
} from "@workspace/api-client-react";
import { ToneProvider, useColors } from "@/components/theme";
import { Ambient, Avatar, ErrorState, GlassBar, Glow, IconButton, Loading, Txt, tap } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth";
import { fonts, radius, space } from "@/theme";
import { locale } from "@/lib/i18n";

export default function ChatScreen() {
  const { kind, id, name, role, course, courseId } = useLocalSearchParams<{ kind: "class" | "private"; id: string; name?: string; role?: string; course?: string; courseId?: string }>();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isPrivate = kind === "private";
  const classKey = getListClassConversationMessagesQueryKey(id);
  const privateKey = getListPrivateLessonConversationMessagesQueryKey(id);
  const classMessages = useListClassConversationMessages(id, { query: { queryKey: classKey, enabled: !isPrivate, refetchInterval: 8_000 } });
  const privateMessages = useListPrivateLessonConversationMessages(id, { query: { queryKey: privateKey, enabled: isPrivate, refetchInterval: 8_000 } });
  const query = isPrivate ? privateMessages : classMessages;
  const sendClass = useSendClassMessage();
  const sendPrivate = useSendPrivateLessonMessage();
  const markClass = useMarkClassConversationRead();
  const markPrivate = useMarkPrivateLessonConversationRead();
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const listRef = useRef<FlatList<ClassMessage>>(null);
  const messages = query.data ?? [];
  const count = messages.length;

  useEffect(() => {
    if (!count) return;
    const mark = isPrivate ? markPrivate : markClass;
    mark.mutate(
      { conversationId: id },
      {
        onSuccess: () =>
          void queryClient.invalidateQueries({
            predicate: (q) => String(q.queryKey[0]).endsWith("/conversations"),
          }),
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, id, isPrivate]);

  const send = async () => {
    const text = body.trim();
    if (!text) return;
    setError("");
    setBody("");
    try {
      if (isPrivate) await sendPrivate.mutateAsync({ conversationId: id, data: { body: text } });
      else await sendClass.mutateAsync({ conversationId: id, data: { body: text } });
      await queryClient.invalidateQueries({ queryKey: isPrivate ? privateKey : classKey });
    } catch (e) {
      setBody(text);
      setError(errorMessage(e, "Your message wasn’t sent."));
    }
  };

  const sending = sendClass.isPending || sendPrivate.isPending;
  const starters =
    user?.role === "teacher"
      ? ["As-salāmu ʿalaykum", "Well done on this week’s lesson", "Please revise before our next class", "Can we move our next session?"]
      : ["As-salāmu ʿalaykum", "I have a question about today’s lesson", "Could you check my recitation?", "I’ll miss the next class"];

  const ordered = [...messages].reverse();
  const roleLabel = role === "teacher" ? "Teacher" : role === "student" ? "Learner" : role ? "Institute" : "";
  const subtitle = [roleLabel, isPrivate ? "Private lessons" : course].filter(Boolean).join(" · ");
  const dayOf = (iso: string) => new Date(iso).toDateString();
  const dayLabel = (iso: string) => {
    const d = new Date(iso);
    const today = new Date();
    const yesterday = new Date(Date.now() - 86400000);
    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return new Intl.DateTimeFormat(locale(), { weekday: "long", day: "numeric", month: "short" }).format(d);
  };

  return (
    <ToneProvider tone="night">
      <StatusBar style={c.statusBar} />
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Ambient />
        <GlassBar style={{ paddingTop: insets.top }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm }}>
            <IconButton name="chevron-left" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace("/inbox"))} />
            <Avatar name={name ?? "?"} size={42} />
            <View style={{ flex: 1 }}>
              <Txt variant="heading" numberOfLines={1}>{name ?? "Conversation"}</Txt>
              {subtitle ? <Txt variant="caption" muted numberOfLines={1}>{subtitle}</Txt> : null}
            </View>
            <IconButton name="calendar" label="Open timetable" onPress={() => router.push("/timetable")} />
            {courseId ? <IconButton name="book-open" label="Open course" onPress={() => router.push(user?.role === "teacher" ? { pathname: "/teacher/[courseId]", params: { courseId } } : { pathname: "/learn/[courseId]", params: { courseId } })} /> : null}
          </View>
        </GlassBar>
        {query.isLoading ? (
          <Loading label="Opening conversation…" />
        ) : query.error ? (
          <View style={{ padding: space.xl }}>
            <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={ordered}
            inverted
            keyExtractor={(m) => String(m.id)}
            contentContainerStyle={{ paddingHorizontal: space.lg, paddingVertical: space.lg, flexGrow: 1 }}
            keyboardDismissMode="interactive"
            ListEmptyComponent={
              <View style={{ transform: [{ scaleY: -1 }], alignItems: "center", justifyContent: "center", flex: 1, padding: space.xl, gap: space.md }}>
                <Avatar name={name ?? "?"} size={72} ring />
                <Txt variant="title" center>{name ?? "New conversation"}</Txt>
                <Txt variant="arabic" accent center>السلام عليكم</Txt>
                <Txt variant="small" faint center>Messages here are private between you and {name ?? "them"}.</Txt>
                <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: space.sm, marginTop: space.md }}>
                  {starters.map((text) => (
                    <Pressable key={text} accessibilityRole="button" accessibilityLabel={`Use: ${text}`} onPress={() => { tap(); setBody(text); }} style={({ pressed }) => [{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18, backgroundColor: pressed ? c.raised : c.surface, borderWidth: 1, borderColor: c.lineStrong }]}>
                      <Txt variant="small">{text}</Txt>
                    </Pressable>
                  ))}
                </View>
              </View>
            }
            renderItem={({ item, index }) => {
              const mine = item.sender.id === user?.id;
              const older = ordered[index + 1];
              const newer = ordered[index - 1];
              const newDay = !older || dayOf(older.createdAt) !== dayOf(item.createdAt);
              const groupedWithNewer = newer && newer.sender.id === item.sender.id && dayOf(newer.createdAt) === dayOf(item.createdAt) && Date.parse(newer.createdAt) - Date.parse(item.createdAt) < 5 * 60_000;
              const time = new Intl.DateTimeFormat(locale(), { hour: "numeric", minute: "2-digit" }).format(new Date(item.createdAt));
              return (
                <View>
                  {newDay ? (
                    <View style={{ alignItems: "center", marginVertical: space.md }}>
                      <View style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
                        <Txt variant="caption" muted>{dayLabel(item.createdAt)}</Txt>
                      </View>
                    </View>
                  ) : null}
                  <View style={{ alignItems: mine ? "flex-end" : "flex-start", marginBottom: groupedWithNewer ? 3 : space.md }}>
                    <View
                      style={{
                        maxWidth: "82%",
                        borderRadius: 20,
                        borderBottomRightRadius: mine && !groupedWithNewer ? 6 : 20,
                        borderBottomLeftRadius: !mine && !groupedWithNewer ? 6 : 20,
                        overflow: "hidden",
                        backgroundColor: mine ? "transparent" : c.raised,
                        borderWidth: mine ? 0 : 1,
                        borderColor: c.line,
                      }}
                    >
                      {mine ? <LinearGradient colors={c.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /> : null}
                      <View style={{ paddingHorizontal: space.lg, paddingTop: 10, paddingBottom: 8 }}>
                        <Txt color={mine ? c.onAccent : c.text} selectable>{item.body}</Txt>
                        <Txt variant="caption" color={mine ? (c.scheme === "light" ? "rgba(243,245,246,0.6)" : "rgba(27,34,38,0.55)") : c.faint} style={{ alignSelf: "flex-end", marginTop: 2, fontSize: 10.5 }}>{time}</Txt>
                      </View>
                    </View>
                  </View>
                </View>
              );
            }}
          />
        )}
        {error ? <Txt variant="small" color={c.danger} style={{ paddingHorizontal: space.xl, paddingBottom: space.sm }}>{error}</Txt> : null}
        <View style={{ flexDirection: "row", gap: space.sm, alignItems: "flex-end", paddingHorizontal: space.md, paddingTop: space.sm, paddingBottom: insets.bottom + space.sm, backgroundColor: "rgba(9,12,20,0.6)", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.lineStrong }}>
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder={`Message ${name?.split(/\s+/)[0] ?? ""}…`}
            placeholderTextColor={c.faint}
            selectionColor={c.accent}
            multiline
            maxLength={4000}
            style={[{ flex: 1, minHeight: 46, maxHeight: 140, borderRadius: 23, borderWidth: 1, borderColor: c.lineStrong, backgroundColor: c.sunken, paddingHorizontal: space.lg, paddingTop: 13, paddingBottom: 12, fontFamily: fonts.body, fontSize: 16, color: c.text }, Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send message"
            disabled={!body.trim() || sending}
            onPress={() => {
              tap();
              void send();
            }}
            style={({ pressed }) => [{ width: 46, height: 46, borderRadius: 23, overflow: "hidden", alignItems: "center", justifyContent: "center", backgroundColor: body.trim() ? "transparent" : c.raised, transform: [{ scale: pressed ? 0.92 : 1 }] }]}
          >
            {body.trim() ? <LinearGradient colors={c.gradient} style={StyleSheet.absoluteFill} /> : null}
            <Feather name="arrow-up" size={21} color={body.trim() ? c.onAccent : c.faint} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ToneProvider>
  );
}
