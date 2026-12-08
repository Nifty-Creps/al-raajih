import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, ChevronDown, LockKeyhole, MessageCircle, Plus, Send, UsersRound } from "lucide-react";
import "./_group.css";

type Learner = { id: string; name: string; initial: string; preview: string; time: string; unread: number };
type Message = { id: number; from: "teacher" | "learner"; body: string; time: string; unread?: boolean; sent?: boolean };

const learners: Learner[] = [
  { id: "aisha", name: "Aisha Rahman", initial: "A", preview: "I’ll explain the example step by step in our next lesson.", time: "2:32 PM", unread: 0 },
  { id: "yusuf", name: "Yusuf Mahmoud", initial: "Y", preview: "I’ll practise identifying the following letter first.", time: "Yesterday", unread: 1 },
  { id: "maryam", name: "Maryam Khalid", initial: "M", preview: "Jazāk Allah khayr for the recitation notes.", time: "Tue", unread: 0 },
];
const enrolledLearners = [
  ...learners,
  { id: "bilal", name: "Bilal Hassan", initial: "B", preview: "", time: "", unread: 0 },
  { id: "sara", name: "Sara Nasser", initial: "S", preview: "", time: "", unread: 0 },
];
const initialMessages: Message[] = [
  { id: 1, from: "learner", body: "As-salāmu ʿalaykum, Ustadh. I’m reviewing the lesson on iqlāb. Could you help me understand where the nūn sound changes?", time: "2:12 PM" },
  { id: 2, from: "teacher", body: "Wa ʿalaykum as-salām, Aisha. It changes when a nūn sākinah or tanwīn comes before the letter bā’.", time: "2:20 PM" },
  { id: 3, from: "learner", body: "So I listen for a light mīm sound, with ghunnah, before the bā’?", time: "2:27 PM" },
  { id: 4, from: "teacher", body: "Exactly. Keep the ghunnah clear for two counts, then move gently into the bā’. I’ll explain the example step by step in our next lesson.", time: "2:32 PM" },
];
const otherThreads: Record<string, Message[]> = {
  yusuf: [
    { id: 11, from: "learner", body: "As-salāmu ʿalaykum, Ustadh. Could you clarify the difference between ikhfā’ and iẓhār?", time: "Yesterday, 4:06 PM" },
    { id: 12, from: "teacher", body: "Wa ʿalaykum as-salām, Yusuf. In iẓhār the nūn is pronounced clearly. In ikhfā’, it is concealed with ghunnah. The letter that follows tells you which rule applies.", time: "Yesterday, 4:18 PM" },
    { id: 13, from: "learner", body: "I see. I’ll practise identifying the following letter first.", time: "Yesterday, 4:24 PM", unread: true },
  ],
  maryam: [
    { id: 21, from: "learner", body: "I have been practising the examples from today’s recitation lesson.", time: "Tue, 1:38 PM" },
    { id: 22, from: "teacher", body: "Good work, Maryam. Keep the articulation point steady and let the ghunnah remain measured.", time: "Tue, 1:44 PM" },
    { id: 23, from: "learner", body: "Jazāk Allah khayr for the recitation notes.", time: "Tue, 1:49 PM" },
  ],
};

const styles = `
.tr, .tr * { box-sizing:border-box; }
.tr { --navy:#17283e;--navy-2:#223951;--brass:#b59659;--ink:#26384a;--muted:#506276;--paper:#f2f0e9;--surface:#fffefa;--line:#d8d8d0;--bluewash:#e7ebee;color:var(--ink);min-height:100dvh;padding:25px clamp(16px,3vw,42px) 34px;font-family:'DM Sans',sans-serif; }
.tr button,.tr textarea { font:inherit; }
.tr-frame { max-width:1340px;margin:0 auto; }
.tr-topline { display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:21px; }
.tr-brand { display:flex;align-items:center;gap:12px; }
.tr-mark { width:42px;height:42px;display:grid;place-items:center;border:1px solid #816d43;border-radius:13px;background:#253a51;color:#d2bb82; }
.tr-brand-name { color:#1e3147;font-size:13px;font-weight:800;letter-spacing:.07em;text-transform:uppercase; }
.tr-brand-course { margin-top:3px;color:#4f6072;font-size:12px;font-weight:500; }
.tr-role { display:flex;align-items:center;gap:9px;padding:9px 13px;border:1px solid #c8c9c3;border-radius:999px;background:#e5e5df;color:#20354c;font-size:12px;font-weight:700; }
.tr-role svg { color:#8c713d; }
.tr-heading { display:flex;justify-content:space-between;align-items:end;gap:22px;margin:0 0 18px; }
.tr-eyebrow { color:#725f39;font-size:11px;font-weight:800;letter-spacing:.13em;text-transform:uppercase; }
.tr-heading h1 { margin:5px 0 4px;color:#1d3045;font:400 clamp(28px,3vw,38px)/1.1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em; }
.tr-heading p { margin:0;color:#506174;font-size:14px;line-height:1.55; }
.tr-secure { display:flex;align-items:center;gap:8px;padding:9px 12px;border:1px solid #c9c7bd;border-radius:10px;background:#f8f6ef;color:#34475b;font-size:12px;font-weight:700;white-space:nowrap; }
.tr-secure svg { color:#8a7040; }
.tr-layout { min-height:610px;display:grid;grid-template-columns:306px minmax(0,1fr);overflow:hidden;border:1px solid #c9c9c3;border-radius:19px;background:var(--surface);box-shadow:0 15px 42px rgba(25,39,55,.1); }
.tr-inbox { min-width:0;display:flex;flex-direction:column;background:#e9e9e3;border-right:1px solid #d0d1cc; }
.tr-inbox-head { display:flex;align-items:center;justify-content:space-between;padding:20px 18px 12px; }
.tr-inbox-head h2 { margin:3px 0 0;color:#1d3045;font:400 24px/1.1 'Instrument Serif',Georgia,serif; }
.tr-count { min-width:28px;height:28px;display:grid;place-items:center;border-radius:50%;background:#d7d9d4;color:#26394d;font:500 12px 'IBM Plex Mono',monospace; }
.tr-new-wrap { padding:0 13px 15px;border-bottom:1px solid #d0d1cc; }
.tr-new-button { width:100%;min-height:43px;display:flex;align-items:center;justify-content:center;gap:9px;border:1px solid #1d334b;border-radius:10px;background:#1d334b;color:#faf8ef;cursor:pointer;font-size:13px;font-weight:750;transition:background .16s,transform .16s; }
.tr-new-button:hover { background:#2a4561;transform:translateY(-1px); }
.tr-roster { margin-top:10px;padding:12px;border:1px solid #c8c9c3;border-radius:12px;background:#f7f6f0; }
.tr-roster-title { margin:0 0 8px;color:#3a4c60;font-size:12px;font-weight:750; }
.tr-roster-choice { width:100%;display:flex;align-items:center;gap:9px;padding:9px 7px;border:0;border-radius:8px;background:transparent;color:#293d52;text-align:left;cursor:pointer;font-size:13px;font-weight:650; }
.tr-roster-choice:hover { background:#e8ebea; }
.tr-mini-avatar { width:30px;height:30px;display:grid;flex:0 0 auto;place-items:center;border:1px solid #c4b587;border-radius:50%;background:#e7e4d8;color:#223a52;font:italic 16px 'Instrument Serif',serif; }
.tr-list-label { padding:15px 18px 7px;color:#4a5b6d;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase; }
.tr-list { display:grid;gap:4px;padding:0 9px 12px; }
.tr-person { width:100%;min-width:0;display:flex;align-items:center;gap:10px;padding:10px 9px;border:1px solid transparent;border-radius:12px;background:transparent;text-align:left;cursor:pointer;transition:background .16s,border-color .16s; }
.tr-person:hover { border-color:#d0d2cf;background:#f4f4ef; }
.tr-person.active { border-color:#c7c9c3;background:#dce2e4; }
.tr-person .tr-mini-avatar { width:38px;height:38px;font-size:19px; }
.tr-person-copy { min-width:0;flex:1; }
.tr-person-top { display:flex;align-items:center;justify-content:space-between;gap:6px; }
.tr-person-top strong { overflow:hidden;color:#24384e;font-size:13px;font-weight:750;text-overflow:ellipsis;white-space:nowrap; }
.tr-person-time { color:#4e5e70;font-size:11px;font-weight:600;white-space:nowrap; }
.tr-person-preview { display:block;overflow:hidden;margin-top:5px;color:#4a5c6e;font-size:12px;line-height:1.45;text-overflow:ellipsis;white-space:nowrap; }
.tr-unread { display:inline-flex;align-items:center;gap:5px;margin-top:6px;color:#35485c;font-size:11px;font-weight:800; }
.tr-unread i { width:7px;height:7px;border-radius:50%;background:#977945; }
.tr-inbox-note { display:flex;align-items:center;gap:8px;margin:auto 17px 17px;padding-top:14px;border-top:1px solid #d0d1cc;color:#43566a;font-size:12px;font-weight:600;line-height:1.45; }
.tr-inbox-note svg { flex:0 0 auto;color:#836b3d; }
.tr-thread { min-width:0;display:flex;flex-direction:column;background:#fffefa; }
.tr-thread-head { min-height:82px;display:flex;align-items:center;gap:12px;padding:15px 21px;border-bottom:1px solid #deded8;background:#faf9f4; }
.tr-back { display:none; }
.tr-avatar-large { width:45px;height:45px;display:grid;flex:0 0 auto;place-items:center;border:1px solid #c0b17f;border-radius:50%;background:#e7e4d8;color:#253c55;font:italic 21px 'Instrument Serif',serif; }
.tr-selected { min-width:0;flex:1; }
.tr-selected h2 { overflow:hidden;margin:2px 0 3px;color:#20344a;font:400 22px/1.15 'Instrument Serif',Georgia,serif;text-overflow:ellipsis;white-space:nowrap; }
.tr-selected p { margin:0;color:#4b5e72;font-size:12px;font-weight:650; }
.tr-privacy { display:flex;align-items:center;gap:7px;padding:8px 10px;border:1px solid #d4d1c4;border-radius:999px;background:#f2efe4;color:#31465c;font-size:12px;font-weight:750;white-space:nowrap; }
.tr-privacy svg { color:#8c7040; }
.tr-messages { min-height:370px;flex:1;overflow:auto;padding:24px clamp(16px,4vw,48px);background-color:#f6f6f2;background-image:linear-gradient(90deg,rgba(27,48,70,.022) 1px,transparent 1px),linear-gradient(rgba(27,48,70,.022) 1px,transparent 1px);background-size:25px 25px; }
.tr-day { width:max-content;margin:0 auto 20px;padding:7px 12px;border:1px solid #d7d6cc;border-radius:999px;background:#eeede6;color:#344a5f;font-size:11px;font-weight:750; }
.tr-unread-divider { display:flex;align-items:center;gap:12px;margin:17px 0;color:#78653d;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase; }
.tr-unread-divider:before,.tr-unread-divider:after { height:1px;flex:1;background:#d7c99f;content:''; }
.tr-message { width:fit-content;max-width:min(76%,560px);margin:0 0 13px;padding:12px 14px 9px;border:1px solid #ddded9;border-radius:4px 15px 15px 15px;background:#fffefa;box-shadow:0 2px 7px rgba(28,42,57,.04); }
.tr-message.mine { margin-left:auto;border-color:#ccd6de;border-radius:15px 4px 15px 15px;background:#e5ebef; }
.tr-message p { margin:0;color:#283c51;font-size:14px;line-height:1.6;overflow-wrap:anywhere; }
.tr-message time { display:block;margin-top:6px;color:#4c5e71;font:11px 'IBM Plex Mono',monospace;text-align:right; }
.tr-empty-thread { display:flex;flex:1;min-height:370px;flex-direction:column;align-items:center;justify-content:center;padding:32px;text-align:center; }
.tr-empty-mark { width:52px;height:52px;display:grid;place-items:center;margin-bottom:14px;border:1px solid #d3d2c8;border-radius:16px;background:#edede7;color:#354d65; }
.tr-empty-thread h3 { margin:0 0 7px;color:#20354b;font:400 25px 'Instrument Serif',Georgia,serif; }
.tr-empty-thread p { max-width:350px;margin:0;color:#4d6074;font-size:13px;line-height:1.65; }
.tr-compose { padding:15px 20px 17px;border-top:1px solid #deded8;background:#f4f3ee; }
.tr-compose label { display:block;margin-bottom:7px;color:#2e4359;font-size:12px;font-weight:750; }
.tr-compose-box { display:flex;align-items:flex-end;gap:10px; }
.tr-compose textarea { min-height:53px;max-height:130px;flex:1;resize:vertical;padding:13px 14px;border:1px solid #c8cbc9;border-radius:12px;background:#fffefa;color:#273c51;font-size:14px;line-height:1.5; }
.tr-compose textarea::placeholder { color:#59697a; }
.tr-send { min-height:46px;display:flex;align-items:center;gap:9px;padding:0 17px;border:1px solid #1d334b;border-radius:11px;background:#1d334b;color:#fbf8ed;cursor:pointer;font-size:13px;font-weight:750;transition:background .16s,transform .16s; }
.tr-send:hover { background:#2a4561;transform:translateY(-1px); }
.tr-compose-note { display:flex;justify-content:space-between;gap:12px;margin-top:9px;color:#4d5f71;font-size:11px; }
.tr :focus-visible { outline:3px solid #a3874f;outline-offset:3px; }
@media(max-width:760px) {
 .tr { padding:16px 12px 24px; }
 .tr-topline { margin-bottom:17px; }
 .tr-role { padding:8px 10px;font-size:11px; }
 .tr-heading { align-items:flex-start;margin-bottom:14px; }
 .tr-heading h1 { font-size:31px; }
 .tr-heading p { font-size:13px; }
 .tr-secure { display:none; }
 .tr-layout { display:block;min-height:calc(100dvh - 180px);border-radius:17px; }
 .tr-inbox { min-height:calc(100dvh - 180px);border-right:0; }
 .tr-thread { display:none;min-height:calc(100dvh - 180px); }
 .tr.is-mobile-thread-open .tr-inbox { display:none; }
 .tr.is-mobile-thread-open .tr-thread { display:flex; }
 .tr-back { width:38px;height:38px;display:grid;flex:0 0 auto;place-items:center;border:1px solid #c9cbc8;border-radius:10px;background:#eeefeb;color:#263b51;cursor:pointer; }
 .tr-thread-head { padding:12px;gap:9px; }
 .tr-messages { min-height:0;padding:18px 13px; }
 .tr-message { max-width:88%; }
 .tr-compose { padding:12px; }
 .tr-send { min-height:48px;padding:0 13px; }
 .tr-compose-note { font-size:10px; }
}
@media(max-width:390px) {
 .tr-brand-name { font-size:11px; }
 .tr-brand-course { font-size:11px; }
 .tr-mark { width:37px;height:37px; }
 .tr-role { max-width:112px;line-height:1.3; }
 .tr-privacy { width:36px;height:36px;justify-content:center;padding:0;font-size:0; }
 .tr-privacy svg { width:16px;height:16px; }
 .tr-compose-box { align-items:stretch;flex-direction:column; }
 .tr-send { justify-content:center; }
}
`;

export function TeacherRefined() {
  const [selected, setSelected] = useState("aisha");
  const [showRoster, setShowRoster] = useState(false);
  const [mobileThreadOpen, setMobileThreadOpen] = useState(true);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState(initialMessages);
  const learner = learners.find((item) => item.id === selected);
  const isNew = selected.startsWith("new:");
  const selectedName = isNew ? selected.slice(4) : learner?.name ?? "Learner";
  const selectedInitial = isNew ? selectedName.charAt(0) : learner?.initial ?? "L";

  function openLearner(id: string) {
    setSelected(id);
    setShowRoster(false);
    setMobileThreadOpen(true);
    setMessages(id === "aisha" ? initialMessages : otherThreads[id] ?? []);
  }

  function startNew(name: string) {
    setSelected(`new:${name}`);
    setMessages([]);
    setDraft("");
    setShowRoster(false);
    setMobileThreadOpen(true);
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setMessages((current) => [...current, { id: Date.now(), from: "teacher", body, time: "Now", sent: true }]);
    setDraft("");
  }

  return (
    <>
      <style>{styles}</style>
      <main className={`tr${mobileThreadOpen ? " is-mobile-thread-open" : ""}`}>
        <div className="tr-frame">
          <div className="tr-topline">
            <div className="tr-brand">
              <span className="tr-mark" aria-hidden="true"><BookOpen size={20} /></span>
              <div><div className="tr-brand-name">Al-Raajih Institute</div><div className="tr-brand-course">Tuhfatul Atfaal · Teacher studio</div></div>
            </div>
            <div className="tr-role"><UsersRound size={15} aria-hidden="true" /> Learner support</div>
          </div>
          <div className="tr-heading">
            <div><div className="tr-eyebrow">Course messages</div><h1>Private learner conversations.</h1><p>One-to-one support for enrolled Tuhfatul Atfaal learners.</p></div>
            <div className="tr-secure"><LockKeyhole size={15} aria-hidden="true" /> Only the learner and teacher can read a thread</div>
          </div>
          <div className="tr-layout">
            <aside className="tr-inbox" aria-label="Learner conversation inbox">
              <div className="tr-inbox-head"><div><div className="tr-eyebrow">Your inbox</div><h2>Learners</h2></div><span className="tr-count">{learners.length}</span></div>
              <div className="tr-new-wrap">
                <button className="tr-new-button" type="button" onClick={() => setShowRoster((open) => !open)} aria-expanded={showRoster}><Plus size={17} aria-hidden="true" />Start a conversation <ChevronDown size={15} aria-hidden="true" /></button>
                {showRoster && <div className="tr-roster" aria-label="Enrolled learners">
                  <p className="tr-roster-title">Choose an enrolled learner</p>
                  {enrolledLearners.map((item) => <button className="tr-roster-choice" key={item.id} type="button" onClick={() => item.preview ? openLearner(item.id) : startNew(item.name)}><span className="tr-mini-avatar" aria-hidden="true">{item.initial}</span>{item.name}<ArrowUpRight size={14} aria-hidden="true" /></button>)}
                </div>}
              </div>
              <div className="tr-list-label">Recent threads</div>
              <div className="tr-list" role="list">
                {learners.map((item) => <button className={`tr-person${selected === item.id ? " active" : ""}`} type="button" key={item.id} onClick={() => openLearner(item.id)} aria-current={selected === item.id ? "true" : undefined}>
                  <span className="tr-mini-avatar" aria-hidden="true">{item.initial}</span>
                  <span className="tr-person-copy"><span className="tr-person-top"><strong>{item.name}</strong><span className="tr-person-time">{item.time}</span></span><span className="tr-person-preview">{item.preview}</span>{item.unread > 0 && <span className="tr-unread"><i aria-hidden="true" />{item.unread} unread</span>}</span>
                </button>)}
              </div>
              <div className="tr-inbox-note"><LockKeyhole size={16} aria-hidden="true" />Messages are private to each learner and their teacher.</div>
            </aside>
            <section className="tr-thread" aria-label={`Private conversation with ${selectedName}`}>
              <header className="tr-thread-head">
                <button className="tr-back" type="button" aria-label="Back to inbox" onClick={() => setMobileThreadOpen(false)}><ArrowLeft size={18} /></button>
                <span className="tr-avatar-large" aria-hidden="true">{selectedInitial}</span>
                <div className="tr-selected"><div className="tr-eyebrow">{isNew ? "New private thread" : "Selected learner"}</div><h2>{selectedName}</h2><p>{isNew ? "Enrolled learner · Tuhfatul Atfaal" : "Enrolled learner · Tuhfatul Atfaal"}</p></div>
                <span className="tr-privacy"><LockKeyhole size={14} aria-hidden="true" /> Private</span>
              </header>
              {messages.length ? <div className="tr-messages" aria-live="polite">
                <div className="tr-day">Thursday, 16 October</div>
                {messages.map((message) => <div key={message.id}>
                  {message.unread && <div className="tr-unread-divider">1 new reply</div>}
                  <article className={`tr-message${message.from === "teacher" ? " mine" : ""}`}><p>{message.body}</p><time>{message.time}{message.sent ? " · Sent" : ""}</time></article>
                </div>)}
              </div> : <div className="tr-empty-thread">
                <span className="tr-empty-mark"><MessageCircle size={22} aria-hidden="true" /></span>
                <h3>Your private thread is ready.</h3>
                <p>Start with a lesson question or a note about the learner’s recitation. This conversation is visible only to you and {selectedName}.</p>
              </div>}
              <form className="tr-compose" onSubmit={sendMessage}>
                <label htmlFor="teacher-message">Message to {selectedName}</label>
                <div className="tr-compose-box">
                  <textarea id="teacher-message" rows={2} maxLength={4000} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a private course reply…" />
                  <button className="tr-send" type="submit"><Send size={16} aria-hidden="true" />Send message</button>
                </div>
                <div className="tr-compose-note"><span>Only you and {selectedName} can read this.</span><span>{draft.length}/4000</span></div>
              </form>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
