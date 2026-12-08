import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, TextInput, View } from "react-native";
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
import { ToneProvider } from "@/components/theme";
import { Avatar, ErrorState, Loading, TopBar, Txt, tap } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth";
import { fonts, radius, space, tones } from "@/theme";

export default function ChatScreen() {
  const { kind, id, name } = useLocalSearchParams<{ kind: "class" | "private"; id: string; name?: string }>();
  const c = tones.paper;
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

  return (
    <ToneProvider tone="paper">
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={{ paddingTop: insets.top }}>
          <TopBar title={isPrivate ? "Private lessons" : "Class messages"} right={<Avatar name={name ?? "?"} size={34} />} />
          <View style={{ alignItems: "center", paddingVertical: space.sm }}>
            <Txt variant="heading">{name ?? "Conversation"}</Txt>
          </View>
        </View>
        {query.isLoading ? (
          <Loading label="Opening conversation…" />
        ) : query.error ? (
          <View style={{ padding: space.xl }}>
            <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={[...messages].reverse()}
            inverted
            keyExtractor={(m) => String(m.id)}
            contentContainerStyle={{ padding: space.lg, gap: space.sm }}
            ListEmptyComponent={
              <View style={{ transform: [{ scaleY: -1 }], alignItems: "center", padding: space.xl, gap: space.sm }}>
                <Txt variant="arabic" muted>السلام عليكم</Txt>
                <Txt variant="small" faint center>Start the conversation. Messages are private between you and {name ?? "them"}.</Txt>
              </View>
            }
            renderItem={({ item }) => {
              const mine = item.sender.id === user?.id;
              return (
                <View style={{ alignItems: mine ? "flex-end" : "flex-start" }}>
                  <View
                    style={{
                      maxWidth: "82%",
                      paddingHorizontal: space.lg,
                      paddingVertical: space.md,
                      borderRadius: radius.lg,
                      borderBottomRightRadius: mine ? 6 : radius.lg,
                      borderBottomLeftRadius: mine ? radius.lg : 6,
                      backgroundColor: mine ? c.text : c.raised,
                      borderWidth: mine ? 0 : 1,
                      borderColor: c.line,
                    }}
                  >
                    <Txt color={mine ? c.bg : c.text}>{item.body}</Txt>
                  </View>
                  <Txt variant="kicker" faint style={{ marginTop: 4, marginHorizontal: 6 }}>
                    {new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", day: "numeric", month: "short" }).format(new Date(item.createdAt))}
                  </Txt>
                </View>
              );
            }}
          />
        )}
        {error ? <Txt variant="small" color={c.danger} style={{ paddingHorizontal: space.xl }}>{error}</Txt> : null}
        <View style={{ flexDirection: "row", gap: space.sm, alignItems: "flex-end", paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: insets.bottom + space.sm, borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.bg }}>
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="Write a message…"
            placeholderTextColor={c.faint}
            multiline
            maxLength={4000}
            style={{ flex: 1, minHeight: 44, maxHeight: 140, borderRadius: 22, borderWidth: 1, borderColor: c.line, backgroundColor: c.raised, paddingHorizontal: space.lg, paddingTop: 12, paddingBottom: 12, fontFamily: fonts.body, fontSize: 16, color: c.text }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send message"
            disabled={!body.trim() || sending}
            onPress={() => {
              tap();
              void send();
            }}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: body.trim() ? c.accent : c.line, alignItems: "center", justifyContent: "center" }}
          >
            <Feather name="arrow-up" size={20} color={c.onAccent} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ToneProvider>
  );
}
