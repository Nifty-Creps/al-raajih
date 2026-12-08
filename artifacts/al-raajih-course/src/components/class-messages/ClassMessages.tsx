import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getListClassConversationMessagesQueryKey,
  getListClassMessageConversationsQueryKey,
  getListClassMessageParticipantsQueryKey,
  getListPrivateLessonConversationMessagesQueryKey,
  getListPrivateLessonConversationsQueryKey,
  getListPrivateLessonMessageParticipantsQueryKey,
  useCreateClassMessageConversation,
  useCreatePrivateLessonConversation,
  useListClassConversationMessages,
  useListClassMessageConversations,
  useListClassMessageParticipants,
  useListPrivateLessonConversationMessages,
  useListPrivateLessonConversations,
  useListPrivateLessonMessageParticipants,
  useMarkClassConversationRead,
  useMarkPrivateLessonConversationRead,
  useSendClassMessage,
  useSendPrivateLessonMessage,
  type ClassConversation,
  type ClassMessage,
  type CourseId,
  type PrivateConversation,
} from "@workspace/api-client-react";
import { useAppAuth } from "../../hooks/auth-context";
import { LockKeyhole, MessageCircle, RefreshCw, Send, ShieldCheck } from "lucide-react";
import "./ClassMessages.css";

type ClassMessagesProps = {
  courseId?: CourseId;
  mode: "student" | "teacher";
  privateOnly?: boolean;
};

const dateTime = (value: string) => new Intl.DateTimeFormat(undefined, {
  month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
}).format(new Date(value));

export default function ClassMessages({ courseId, mode, privateOnly = false }: ClassMessagesProps) {
  const queryClient = useQueryClient();
  const { user } = useAppAuth();
  const params = useMemo(() => ({ courseId: courseId ?? "tuhfatul-atfaal" as CourseId }), [courseId]);
  const participants = useListClassMessageParticipants(params, {
    query: { queryKey: getListClassMessageParticipantsQueryKey(params), refetchOnWindowFocus: true, enabled: !privateOnly && Boolean(courseId) },
  });
  const privateParticipants = useListPrivateLessonMessageParticipants({
    query: { queryKey: getListPrivateLessonMessageParticipantsQueryKey(), refetchOnWindowFocus: true, enabled: privateOnly },
  });
  const inbox = useListClassMessageConversations(params, {
    query: { queryKey: getListClassMessageConversationsQueryKey(params), refetchInterval: 15_000, refetchOnWindowFocus: true, enabled: !privateOnly && Boolean(courseId) },
  });
  const privateInbox = useListPrivateLessonConversations({
    query: { queryKey: getListPrivateLessonConversationsQueryKey(), refetchInterval: 15_000, refetchOnWindowFocus: true, enabled: privateOnly },
  });
  const createConversation = useCreateClassMessageConversation();
  const createPrivateConversation = useCreatePrivateLessonConversation();
  const sendMessage = useSendClassMessage();
  const sendPrivateMessage = useSendPrivateLessonMessage();
  const markRead = useMarkClassConversationRead();
  const markPrivateRead = useMarkPrivateLessonConversationRead();
  const [openId, setOpenId] = useState<string | null>(null);
  const [participantId, setParticipantId] = useState("");
  const [draft, setDraft] = useState("");
  const [actionError, setActionError] = useState("");
  const threadEndRef = useRef<HTMLDivElement>(null);
  const conversations: (ClassConversation | PrivateConversation)[] = privateOnly
    ? privateInbox.data ?? []
    : inbox.data ?? [];
  const activeConversation = conversations.find(conversation => conversation.id === openId);
  const messages = useListClassConversationMessages(openId ?? "", {
    query: {
      queryKey: getListClassConversationMessagesQueryKey(openId ?? ""),
      enabled: Boolean(openId) && !privateOnly,
      refetchInterval: openId && !privateOnly ? 5_000 : false,
      refetchOnWindowFocus: true,
    },
  });
  const privateMessages = useListPrivateLessonConversationMessages(openId ?? "", {
    query: {
      queryKey: getListPrivateLessonConversationMessagesQueryKey(openId ?? ""),
      enabled: Boolean(openId) && privateOnly,
      refetchInterval: openId && privateOnly ? 5_000 : false,
      refetchOnWindowFocus: true,
    },
  });
  const eligibleParticipants = privateOnly ? privateParticipants.data ?? [] : participants.data ?? [];
  const messageRows = privateOnly ? privateMessages.data : messages.data;
  const messagesLoading = privateOnly ? privateMessages.isLoading : messages.isLoading;
  const messagesError = privateOnly ? privateMessages.error : messages.error;
  const messagesRefetch = privateOnly ? privateMessages.refetch : messages.refetch;
  const participantsLoading = privateOnly ? privateParticipants.isLoading : participants.isLoading;
  const participantsError = privateOnly ? privateParticipants.error : participants.error;
  const participantsRefetch = privateOnly ? privateParticipants.refetch : participants.refetch;
  const inboxLoading = privateOnly ? privateInbox.isLoading : inbox.isLoading;
  const inboxError = privateOnly ? privateInbox.error : inbox.error;
  const inboxRefetch = privateOnly ? privateInbox.refetch : inbox.refetch;
  const creating = privateOnly ? createPrivateConversation.isPending : createConversation.isPending;
  const sending = privateOnly ? sendPrivateMessage.isPending : sendMessage.isPending;
  const markingRead = privateOnly ? markPrivateRead.isPending : markRead.isPending;
  const availableParticipants = eligibleParticipants.filter(person => person.id !== user?.id);
  const assignedTeacher = mode === "student"
    ? availableParticipants.find(person => person.role === "teacher")
    : undefined;

  useEffect(() => {
    if (!openId || !messageRows?.length || !activeConversation?.unreadCount || markingRead) return;
    const onError = (error: unknown) => setActionError(error instanceof Error ? error.message : "The conversation could not be marked as read.");
    if (privateOnly) {
      markPrivateRead.mutate({ conversationId: openId }, {
        onSuccess: () => {
          queryClient.setQueryData<PrivateConversation[]>(getListPrivateLessonConversationsQueryKey(), old =>
            old?.map(item => item.id === openId ? { ...item, unreadCount: 0 } : item),
          );
        },
        onError,
      });
    } else {
      markRead.mutate({ conversationId: openId }, {
        onSuccess: () => {
          queryClient.setQueryData<ClassConversation[]>(getListClassMessageConversationsQueryKey(params), old =>
            old?.map(item => item.id === openId ? { ...item, unreadCount: 0 } : item),
          );
        },
        onError,
      });
    }
  }, [activeConversation?.unreadCount, messageRows, openId, markingRead, privateOnly, markRead, markPrivateRead, params, queryClient]);

  useEffect(() => {
    if (messageRows?.length) threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messageRows?.length]);

  const openThread = (conversationId: string) => {
    setActionError("");
    setOpenId(conversationId);
    setParticipantId("");
  };

  const startConversation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const targetParticipantId = mode === "student" ? assignedTeacher?.id : participantId;
    if (!targetParticipantId) return;
    setActionError("");
    try {
      const conversation = privateOnly
        ? await createPrivateConversation.mutateAsync({ data: mode === "student" ? {} : { participantId: targetParticipantId } })
        : await createConversation.mutateAsync({ data: { courseId: courseId!, participantId: targetParticipantId } });
      setOpenId(conversation.id);
      setParticipantId("");
      await queryClient.invalidateQueries({
        queryKey: privateOnly ? getListPrivateLessonConversationsQueryKey() : getListClassMessageConversationsQueryKey(params),
      });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not open this private conversation.");
    }
  };

  const submitMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = draft.trim();
    if (!openId || !body) return;
    setActionError("");
    try {
      const sent: ClassMessage = privateOnly
        ? await sendPrivateMessage.mutateAsync({ conversationId: openId, data: { body } })
        : await sendMessage.mutateAsync({ conversationId: openId, data: { body } });
      queryClient.setQueryData<ClassMessage[]>(
        privateOnly ? getListPrivateLessonConversationMessagesQueryKey(openId) : getListClassConversationMessagesQueryKey(openId),
        old => {
        const current = old ?? [];
        return current.some(item => item.id === sent.id) ? current : [...current, sent];
      });
      setDraft("");
      await queryClient.invalidateQueries({
        queryKey: privateOnly ? getListPrivateLessonConversationsQueryKey() : getListClassMessageConversationsQueryKey(params),
      });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Your message could not be sent. Please try again.");
    }
  };

  return (
    <section className={`cm-center cm-${mode}`} aria-labelledby="cm-title" data-testid={`class-messages-${mode}`}>
      <header className="cm-intro">
        <div className="cm-intro-mark"><MessageCircle size={20} aria-hidden="true" /></div>
        <div className="cm-intro-copy">
          <h1 id="cm-title">Messages</h1>
        </div>
        <div className="cm-confidential"><LockKeyhole size={15} /><span>Private</span></div>
      </header>

      <div className="cm-layout">
        <aside className="cm-inbox" aria-label="Private conversation inbox">
          <div className="cm-inbox-head">
            <div><span className="cm-kicker">YOUR INBOX</span><h2>Conversations</h2></div>
            <span className="cm-count">{conversations.length}</span>
          </div>
          {participantsLoading || inboxLoading ? <div className="cm-state cm-skeleton" role="status" aria-label="Loading conversations"><i /><i /><i /></div>
            : participantsError || inboxError ? <div className="cm-state" role="alert">
              <strong>Messages could not be loaded.</strong><span>{(participantsError ?? inboxError)?.message}</span>
              <button type="button" onClick={() => { void participantsRefetch(); void inboxRefetch(); }} data-testid="button-retry-class-messages">Try again</button>
            </div>
              : <>
                <form className="cm-new-form" onSubmit={event => void startConversation(event)}>
                  {mode === "student" ? <>
                    <label>Your teacher</label>
                    <div className="cm-new-row">
                      {assignedTeacher ? <>
                        <span className="cm-student-teacher"><span className="cm-avatar" aria-hidden="true">{assignedTeacher.fullName.trim().charAt(0).toUpperCase()}</span><strong>{assignedTeacher.fullName}</strong></span>
                         <button type="submit" disabled={creating} aria-label={`Message ${assignedTeacher.fullName}`} title={`Message ${assignedTeacher.fullName}`} data-testid="button-open-message-conversation">
                           {creating ? <RefreshCw size={15} className="cm-spin" /> : <Send size={15} />}
                        </button>
                      </> : <span className="cm-no-teacher">No teacher assigned yet</span>}
                    </div>
                  </> : <>
                    <label htmlFor="cm-participant">Start a conversation</label>
                    <div className="cm-new-row">
                      <select id="cm-participant" value={participantId} onChange={event => setParticipantId(event.target.value)} data-testid="select-message-participant">
                        <option value="">Choose an assigned student</option>
                        {availableParticipants.map(person => <option key={person.id} value={person.id}>{person.fullName}</option>)}
                      </select>
                       <button type="submit" disabled={!participantId || creating} aria-label="Open conversation" data-testid="button-open-message-conversation">
                         {creating ? <RefreshCw size={15} className="cm-spin" /> : <Send size={15} />}
                      </button>
                    </div>
                  </>}
                </form>
                <div className="cm-conversation-list" role="list" aria-label="Previous conversations">
                  {conversations.length ? conversations.map(conversation => (
                    <button key={conversation.id} type="button" className={`cm-conversation ${openId === conversation.id ? "is-selected" : ""}`} onClick={() => openThread(conversation.id)} aria-current={openId === conversation.id ? "true" : undefined} data-testid={`button-conversation-${conversation.id}`}>
                      <span className="cm-avatar" aria-hidden="true">{conversation.participant.fullName.trim().charAt(0).toUpperCase()}</span>
                      <span className="cm-conversation-copy">
                        <span className="cm-conversation-top"><strong>{conversation.participant.fullName}</strong>{conversation.unreadCount > 0 && <i aria-label={`${conversation.unreadCount} unread messages`}>{conversation.unreadCount}</i>}</span>
                        <span className="cm-preview">{conversation.latestMessage?.body ?? "No messages yet"}</span>
                        {conversation.latestMessage && <time dateTime={conversation.latestMessage.createdAt}>{dateTime(conversation.latestMessage.createdAt)}</time>}
                      </span>
                    </button>
                  )) : <div className="cm-inbox-empty"><MessageCircle size={19} /><strong>No conversations yet</strong><span>{mode === "student" ? "Message your assigned teacher." : "Choose an assigned student."}</span></div>}
                </div>
              </>}
        </aside>

        <section className="cm-thread" aria-label="Conversation messages">
          {!openId ? <div className="cm-thread-empty">
            <span className="cm-thread-emblem"><ShieldCheck size={23} /></span>
            <span className="cm-kicker">A PRIVATE SPACE</span>
            <h2>Ask what you need to ask.</h2>
            <p>{mode === "student" ? "Select a conversation or message your teacher." : "Select a conversation or start one with an assigned student."}</p>
          </div> : <>
            <header className="cm-thread-head">
              <div className="cm-avatar cm-avatar-large" aria-hidden="true">{activeConversation?.participant.fullName.trim().charAt(0).toUpperCase()}</div>
              <div><span className="cm-kicker">{mode === "student" ? "YOUR TEACHER" : "STUDENT"}</span><h2>{activeConversation?.participant.fullName ?? "Conversation"}</h2></div>
              <span className="cm-private-label"><LockKeyhole size={13} /> Private</span>
            </header>
           <div className="cm-message-list" aria-live="polite" aria-busy={messagesLoading}>
              {messagesLoading ? <div className="cm-state cm-thread-loading" role="status"><i /><i /><i /></div>
                : messagesError && !messageRows ? <div className="cm-state" role="alert"><strong>Conversation history did not load.</strong><span>{messagesError.message}</span><button type="button" onClick={() => void messagesRefetch()}>Try again</button></div>
                  : messageRows?.length ? messageRows.map(message => {
                    const mine = message.sender.id === user?.id;
                    return <article key={message.id} className={`cm-message ${mine ? "is-mine" : ""}`} data-testid={`message-${message.id}`}>
                      {!mine && <span className="cm-message-author">{message.sender.fullName}</span>}
                      <p>{message.body}</p><time dateTime={message.createdAt}>{dateTime(message.createdAt)}</time>
                    </article>;
                  }) : <div className="cm-first-message"><span>THREAD OPENED</span><strong>Begin with your question.</strong><p>This private conversation is ready when you are.</p></div>}
              <div ref={threadEndRef} />
            </div>
            <form className="cm-compose" onSubmit={event => void submitMessage(event)}>
              <label htmlFor="cm-message">Your message</label>
               <textarea id="cm-message" maxLength={4000} rows={3} value={draft} onChange={event => setDraft(event.target.value)} placeholder={privateOnly ? "Write a message to your teacher…" : "Write a course question…"} data-testid="input-class-message" />
               <div className="cm-compose-footer"><span>{draft.length}/4000 · visible only in this thread</span><button type="submit" disabled={!draft.trim() || sending} data-testid="button-send-class-message"><Send size={14} />{sending ? "Sending…" : "Send message"}</button></div>
            </form>
          </>}
        </section>
      </div>
      {actionError && <p className="cm-action-error" role="alert">{actionError}</p>}
    </section>
  );
}
