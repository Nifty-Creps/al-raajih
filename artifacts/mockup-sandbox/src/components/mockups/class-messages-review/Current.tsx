import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useQueryClient } from "./preview-support";
import { getListClassConversationMessagesQueryKey, getListClassMessageConversationsQueryKey, getListClassMessageParticipantsQueryKey, useCreateClassMessageConversation, useListClassConversationMessages, useListClassMessageConversations, useListClassMessageParticipants, useMarkClassConversationRead, useSendClassMessage, type ClassConversation, type CourseId } from "./preview-support";
import { useAppAuth } from "./preview-support";
import { LockKeyhole, MessageCircle, RefreshCw, Send, ShieldCheck } from "lucide-react";
import "./_group.css";
import "./Current.css";

type ClassMessagesProps = {
  courseId: CourseId;
  mode: "student" | "teacher";
};

const dateTime = (value: string) => new Intl.DateTimeFormat(undefined, {
  month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
}).format(new Date(value));

function ClassMessages({ courseId, mode }: ClassMessagesProps) {
  const queryClient = useQueryClient();
  const { user } = useAppAuth();
  const params = useMemo(() => ({ courseId }), [courseId]);
  const participants = useListClassMessageParticipants(params, {
    query: { queryKey: getListClassMessageParticipantsQueryKey(params), refetchOnWindowFocus: true },
  });
  const inbox = useListClassMessageConversations(params, {
    query: { queryKey: getListClassMessageConversationsQueryKey(params), refetchInterval: 15_000, refetchOnWindowFocus: true },
  });
  const createConversation = useCreateClassMessageConversation();
  const sendMessage = useSendClassMessage();
  const markRead = useMarkClassConversationRead();
  const [openId, setOpenId] = useState<string | null>("class-message-preview-thread");
  const [participantId, setParticipantId] = useState("");
  const [draft, setDraft] = useState("");
  const [actionError, setActionError] = useState("");
  const threadEndRef = useRef<HTMLDivElement>(null);
  const activeConversation = inbox.data?.find(conversation => conversation.id === openId);
  const messages = useListClassConversationMessages(openId ?? "", {
    query: {
      queryKey: getListClassConversationMessagesQueryKey(openId ?? ""),
      enabled: Boolean(openId),
      refetchInterval: openId ? 5_000 : false,
      refetchOnWindowFocus: true,
    },
  });
  const eligibleParticipants = participants.data ?? [];
  const conversations = inbox.data ?? [];
  const availableParticipants = eligibleParticipants.filter(person => person.id !== user?.id);

  useEffect(() => {
    if (!openId || !messages.data?.length || !activeConversation?.unreadCount || markRead.isPending) return;
    markRead.mutate({ conversationId: openId }, {
      onSuccess: () => {
        queryClient.setQueryData<ClassConversation[]>(getListClassMessageConversationsQueryKey(params), old =>
          old?.map(item => item.id === openId ? { ...item, unreadCount: 0 } : item),
        );
      },
      onError: error => setActionError(error instanceof Error ? error.message : "The conversation could not be marked as read."),
    });
  }, [activeConversation?.unreadCount, messages.data, openId, markRead.isPending, markRead.mutate, params, queryClient]);

  useEffect(() => {
    if (messages.data?.length) threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.data?.length]);

  const openThread = (conversationId: string) => {
    setActionError("");
    setOpenId(conversationId);
    setParticipantId("");
  };

  const startConversation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!participantId) return;
    setActionError("");
    try {
      const conversation = await createConversation.mutateAsync({ data: { courseId, participantId } });
      setOpenId(conversation.id);
      setParticipantId("");
      await queryClient.invalidateQueries({ queryKey: getListClassMessageConversationsQueryKey(params) });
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
      const sent = await sendMessage.mutateAsync({ conversationId: openId, data: { body } });
      queryClient.setQueryData(getListClassConversationMessagesQueryKey(openId), (old: typeof messages.data) => {
        const current = old ?? [];
        return current.some(item => item.id === sent.id) ? current : [...current, sent];
      });
      setDraft("");
      await queryClient.invalidateQueries({ queryKey: getListClassMessageConversationsQueryKey(params) });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Your message could not be sent. Please try again.");
    }
  };

  return (
    <section className={`cm-center cm-${mode}`} aria-labelledby="cm-title" data-testid={`class-messages-${mode}`}>
      <header className="cm-intro">
        <div className="cm-intro-mark"><MessageCircle size={20} aria-hidden="true" /></div>
        <div className="cm-intro-copy">
          <span className="cm-kicker">PRIVATE CLASS MESSAGES</span>
          <h1 id="cm-title">A quieter way to ask.</h1>
          <p>One-to-one course questions, kept separate from public discussions.</p>
        </div>
        <div className="cm-confidential"><LockKeyhole size={15} /><span>Only you and your class contact</span></div>
      </header>

      <div className="cm-layout">
        <aside className="cm-inbox" aria-label="Private conversation inbox">
          <div className="cm-inbox-head">
            <div><span className="cm-kicker">YOUR INBOX</span><h2>Conversations</h2></div>
            <span className="cm-count">{conversations.length}</span>
          </div>
          {participants.isLoading || inbox.isLoading ? <div className="cm-state cm-skeleton" role="status" aria-label="Loading conversations"><i /><i /><i /></div>
            : participants.error || inbox.error ? <div className="cm-state" role="alert">
              <strong>Messages could not be loaded.</strong><span>{(participants.error ?? inbox.error)?.message}</span>
              <button type="button" onClick={() => { void participants.refetch(); void inbox.refetch(); }} data-testid="button-retry-class-messages">Try again</button>
            </div>
              : <>
                <form className="cm-new-form" onSubmit={event => void startConversation(event)}>
                  <label htmlFor="cm-participant">Ask a class contact</label>
                  <div className="cm-new-row">
                    <select id="cm-participant" value={participantId} onChange={event => setParticipantId(event.target.value)} data-testid="select-message-participant">
                      <option value="">Choose an eligible person</option>
                      {availableParticipants.map(person => <option key={person.id} value={person.id}>{person.fullName} · {person.role === "teacher" ? "Teacher" : "Student"}</option>)}
                    </select>
                    <button type="submit" disabled={!participantId || createConversation.isPending} aria-label="Open conversation" data-testid="button-open-message-conversation">
                      {createConversation.isPending ? <RefreshCw size={15} className="cm-spin" /> : <Send size={15} />}
                    </button>
                  </div>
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
                  )) : <div className="cm-inbox-empty"><MessageCircle size={19} /><strong>No conversations yet</strong><span>Choose an eligible class contact to begin a private thread.</span></div>}
                </div>
              </>}
        </aside>

        <section className="cm-thread" aria-label="Conversation messages">
          {!openId ? <div className="cm-thread-empty">
            <span className="cm-thread-emblem"><ShieldCheck size={23} /></span>
            <span className="cm-kicker">A PRIVATE SPACE</span>
            <h2>Ask what you need to ask.</h2>
            <p>Choose someone eligible or return to a previous conversation. Your class messages are visible only to the two people in the thread.</p>
          </div> : <>
            <header className="cm-thread-head">
              <div className="cm-avatar cm-avatar-large" aria-hidden="true">{activeConversation?.participant.fullName.trim().charAt(0).toUpperCase()}</div>
              <div><span className="cm-kicker">{activeConversation?.participant.role === "teacher" ? "YOUR TEACHER" : "CLASS CONTACT"}</span><h2>{activeConversation?.participant.fullName ?? "Conversation"}</h2></div>
              <span className="cm-private-label"><LockKeyhole size={13} /> Private</span>
            </header>
            <div className="cm-message-list" aria-live="polite" aria-busy={messages.isLoading}>
              {messages.isLoading ? <div className="cm-state cm-thread-loading" role="status"><i /><i /><i /></div>
                : messages.error && !messages.data ? <div className="cm-state" role="alert"><strong>Conversation history did not load.</strong><span>{messages.error.message}</span><button type="button" onClick={() => void messages.refetch()}>Try again</button></div>
                  : messages.data?.length ? messages.data.map(message => {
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
              <textarea id="cm-message" maxLength={4000} rows={3} value={draft} onChange={event => setDraft(event.target.value)} placeholder="Write a course question…" data-testid="input-class-message" />
              <div className="cm-compose-footer"><span>{draft.length}/4000 · visible only in this thread</span><button type="submit" disabled={!draft.trim() || sendMessage.isPending} data-testid="button-send-class-message"><Send size={14} />{sendMessage.isPending ? "Sending…" : "Send message"}</button></div>
            </form>
          </>}
        </section>
      </div>
      {actionError && <p className="cm-action-error" role="alert">{actionError}</p>}
    </section>
  );
}


export function Current() {
  return <ClassMessages courseId="tuhfatul-atfaal" mode="student" />;
}
