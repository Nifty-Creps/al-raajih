export type CourseId = "tuhfatul-atfaal";
type Role = "student" | "teacher";
type Participant = { id: string; fullName: string; role: Role };
type Message = { id: number; conversationId: string; body: string; createdAt: string; sender: Participant };
export type ClassConversation = {
  id: string;
  courseId: CourseId;
  participant: Participant;
  latestMessage: { body: string; senderId: string; createdAt: string } | null;
  unreadCount: number;
};

const student: Participant = { id: "student-preview", fullName: "Aisha Rahman", role: "student" };
const teacher: Participant = { id: "teacher-preview", fullName: "Ustadh Ibrahim", role: "teacher" };
const threadId = "class-message-preview-thread";
const conversations: ClassConversation[] = [{
  id: threadId,
  courseId: "tuhfatul-atfaal",
  participant: teacher,
  latestMessage: { body: "I’ll explain the example step by step in our next lesson.", senderId: teacher.id, createdAt: "2026-10-16T14:32:00.000Z" },
  unreadCount: 0,
}];
let previewMessages: Message[] = [
  { id: 1, conversationId: threadId, body: "I’m reviewing the lesson on iqlāb. Could you help me understand where the nūn sound changes?", createdAt: "2026-10-16T14:12:00.000Z", sender: student },
  { id: 2, conversationId: threadId, body: "It changes before the letter bā’. Listen for the light mīm sound, with ghunnah.", createdAt: "2026-10-16T14:20:00.000Z", sender: teacher },
  { id: 3, conversationId: threadId, body: "That makes sense. I’ll listen again and bring my questions to class.", createdAt: "2026-10-16T14:27:00.000Z", sender: student },
  { id: 4, conversationId: threadId, body: "I’ll explain the example step by step in our next lesson.", createdAt: "2026-10-16T14:32:00.000Z", sender: teacher },
];

export function useQueryClient() {
  return {
    setQueryData: (_key: unknown, _value: unknown) => undefined,
    invalidateQueries: async (_options?: unknown) => undefined,
  };
}
export function useAppAuth() { return { user: student }; }
export function getListClassConversationMessagesQueryKey(id: string) { return ["preview-messages", id]; }
export function getListClassMessageConversationsQueryKey(params: unknown) { return ["preview-conversations", params]; }
export function getListClassMessageParticipantsQueryKey(params: unknown) { return ["preview-participants", params]; }
export function useListClassMessageParticipants(_params: { courseId: CourseId }, _options?: unknown) {
  return { data: [teacher], isLoading: false, error: null, refetch: async () => undefined };
}
export function useListClassMessageConversations(_params: { courseId: CourseId }, _options?: unknown) {
  return { data: conversations, isLoading: false, error: null, refetch: async () => undefined };
}
export function useListClassConversationMessages(id: string, _options?: unknown) {
  return { data: id ? previewMessages.filter(message => message.conversationId === id) : [], isLoading: false, error: null, refetch: async () => undefined };
}
export function useCreateClassMessageConversation() {
  return { isPending: false, mutateAsync: async (_input: { data: { courseId: CourseId; participantId: string } }) => conversations[0] };
}
export function useSendClassMessage() {
  return { isPending: false, mutateAsync: async (input: { conversationId: string; data: { body: string } }) => {
    const sent: Message = { id: Date.now(), conversationId: input.conversationId, body: input.data.body, createdAt: new Date().toISOString(), sender: student };
    previewMessages = [...previewMessages, sent];
    return sent;
  }};
}
export function useMarkClassConversationRead() {
  return { isPending: false, mutate: (_input: { conversationId: string }, options?: { onSuccess?: () => void; onError?: (error: Error) => void }) => options?.onSuccess?.() };
}
