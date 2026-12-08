import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, LockKeyhole, MessageCircle, Send } from "lucide-react";
import "./_group.css";

type Message = { id: number; from: "student" | "teacher"; body: string; time: string; unread?: boolean; sent?: boolean };

const initialMessages: Message[] = [
  { id: 1, from: "student", body: "As-salāmu ʿalaykum, Ustadh. I’m reviewing the lesson on iqlāb. Could you help me understand where the nūn sound changes?", time: "2:12 PM" },
  { id: 2, from: "teacher", body: "Wa ʿalaykum as-salām, Aisha. It changes when a nūn sākinah or tanwīn comes before the letter bā’.", time: "2:20 PM" },
  { id: 3, from: "student", body: "So I listen for a light mīm sound, with ghunnah, before the bā’?", time: "2:27 PM" },
  { id: 4, from: "teacher", body: "Exactly. Keep the ghunnah clear for two counts, then move gently into the bā’.", time: "2:31 PM", unread: true },
  { id: 5, from: "teacher", body: "I’ll explain the example step by step in our next lesson.", time: "2:32 PM", unread: true },
];

const styles = `
.sr, .sr * { box-sizing: border-box; }
.sr { --paper:#f5f1e6; --surface:#fffdf7; --forest:#203b2d; --forest-2:#365642; --olive:#687a4e; --brass:#a27d3f; --ink:#263b2f; --muted:#59695c; --line:#ded8c8; --soft:#eae8dc; color:var(--ink); background:var(--paper); min-height:100dvh; padding:26px clamp(16px,3vw,44px) 34px; font-family:'DM Sans',sans-serif; }
.sr button,.sr textarea { font:inherit; }
.sr-frame { max-width:1320px; margin:0 auto; }
.sr-topline { display:flex; align-items:center; justify-content:space-between; gap:20px; margin-bottom:22px; }
.sr-brand { display:flex; align-items:center; gap:12px; }
.sr-seal { width:42px;height:42px;display:grid;place-items:center;border:1px solid #c9b98f;border-radius:14px;background:#e8e5d6;color:var(--forest); }
.sr-brand-name { color:var(--forest);font-size:13px;font-weight:800;letter-spacing:.07em;text-transform:uppercase; }
.sr-brand-course { margin-top:3px;color:#536554;font-size:12px;font-weight:500; }
.sr-top-context { display:flex;align-items:center;gap:8px;padding:9px 13px;border:1px solid #d7d0bd;border-radius:999px;background:#faf7ed;color:#394d3d;font-size:12px;font-weight:600; }
.sr-title-row { display:flex;align-items:end;justify-content:space-between;gap:20px;margin:0 0 18px; }
.sr-eyebrow { color:#6b754e;font-size:11px;font-weight:800;letter-spacing:.13em;text-transform:uppercase; }
.sr-title-row h1 { margin:5px 0 4px;color:#203b2d;font:400 clamp(28px,3vw,38px)/1.1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em; }
.sr-title-row p { margin:0;color:#536354;font-size:14px;line-height:1.55; }
.sr-layout { min-height:590px;display:grid;grid-template-columns:minmax(275px,330px) minmax(0,1fr);overflow:hidden;border:1px solid #d8d1bf;border-radius:20px;background:var(--surface);box-shadow:0 15px 42px rgba(49,58,39,.08); }
.sr-inbox { display:flex;flex-direction:column;min-width:0;border-right:1px solid var(--line);background:#eeeade; }
.sr-inbox-head { padding:21px 21px 15px;display:flex;align-items:center;justify-content:space-between; }
.sr-inbox-head h2 { margin:3px 0 0;color:#273d30;font:400 25px/1.1 'Instrument Serif',Georgia,serif; }
.sr-count { min-width:28px;height:28px;display:grid;place-items:center;border-radius:50%;background:#ded9c8;color:#314638;font:500 12px 'IBM Plex Mono',monospace; }
.sr-teacher-card { margin:0 12px;padding:16px;border:1px solid #d7d0bd;border-radius:15px;background:#faf8ef; }
.sr-teacher-line { display:flex;align-items:center;gap:12px; }
.sr-avatar { width:46px;height:46px;flex:0 0 auto;display:grid;place-items:center;border:1px solid #c3b58f;border-radius:50%;background:#e4e2d3;color:#2b4b35;font:italic 22px 'Instrument Serif',serif; }
.sr-person-name { color:#293e31;font-size:15px;font-weight:750; }
.sr-person-role { display:block;margin-top:3px;color:#516355;font-size:12px;font-weight:600; }
.sr-status { display:flex;align-items:center;gap:6px;margin-top:15px;color:#465b49;font-size:12px;font-weight:600; }
.sr-status:before { width:7px;height:7px;border-radius:50%;background:#6f8552;content:''; }
.sr-open-thread { width:100%;min-height:43px;display:flex;align-items:center;justify-content:space-between;margin-top:14px;padding:0 13px;border:1px solid #294634;border-radius:10px;background:#294634;color:#fff9e9;cursor:pointer;font-size:13px;font-weight:700;transition:background .16s,transform .16s; }
.sr-open-thread:hover { background:#365a41;transform:translateY(-1px); }
.sr-recent { margin:22px 20px 9px;color:#56644e;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase; }
.sr-thread-preview { display:flex;gap:11px;margin:0 10px;padding:12px 10px;border:1px solid #d0d5c4;border-radius:13px;background:#e4e8dc;text-align:left;cursor:pointer; }
.sr-thread-preview .sr-avatar { width:40px;height:40px; }
.sr-preview-copy { min-width:0;flex:1; }
.sr-preview-top { display:flex;justify-content:space-between;gap:8px;align-items:center; }
.sr-preview-top strong { color:#2a3f31;font-size:13px; }
.sr-preview-time { color:#4d5c4d;font-size:11px;font-weight:600;white-space:nowrap; }
.sr-preview-text { display:block;overflow:hidden;margin-top:5px;color:#4e5e50;font-size:12px;line-height:1.45;text-overflow:ellipsis;white-space:nowrap; }
.sr-unread { display:inline-flex;align-items:center;gap:5px;margin-top:8px;color:#354e38;font-size:11px;font-weight:800; }
.sr-unread i { width:7px;height:7px;border-radius:50%;background:#8a7138; }
.sr-inbox-foot { display:flex;align-items:center;gap:8px;margin:auto 18px 18px;padding-top:16px;border-top:1px solid #d9d3c2;color:#4d5b4d;font-size:12px;line-height:1.45; }
.sr-thread { min-width:0;display:flex;flex-direction:column;background:#fffdf7; }
.sr-thread-head { min-height:79px;display:flex;align-items:center;gap:12px;padding:15px 22px;border-bottom:1px solid #e6e0d2;background:#fbf9f1; }
.sr-back { display:none; }
.sr-avatar-large { width:44px;height:44px; }
.sr-thread-person { min-width:0;flex:1; }
.sr-thread-person h2 { margin:2px 0 3px;overflow:hidden;color:#263d30;font:400 22px/1.15 'Instrument Serif',Georgia,serif;text-overflow:ellipsis;white-space:nowrap; }
.sr-thread-person p { margin:0;color:#536354;font-size:12px;font-weight:600; }
.sr-private { display:flex;align-items:center;gap:7px;padding:8px 10px;border:1px solid #d8d2c2;border-radius:999px;background:#f4f1e7;color:#354b39;font-size:12px;font-weight:700;white-space:nowrap; }
.sr-messages { min-height:365px;flex:1;overflow:auto;padding:24px clamp(16px,4vw,48px);background-color:#fbfaf4;background-image:radial-gradient(#dedaca 0.65px,transparent .65px);background-size:18px 18px; }
.sr-day { width:max-content;margin:0 auto 20px;padding:7px 12px;border:1px solid #ded8c9;border-radius:999px;background:#f5f1e7;color:#48594b;font-size:11px;font-weight:700; }
.sr-unread-divider { display:flex;align-items:center;gap:12px;margin:17px 0;color:#6c603c;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase; }
.sr-unread-divider:before,.sr-unread-divider:after { height:1px;flex:1;background:#d8cda9;content:''; }
.sr-message { width:fit-content;max-width:min(76%,560px);margin:0 0 13px;padding:12px 14px 9px;border:1px solid #e4dfd2;border-radius:4px 15px 15px 15px;background:#fffdf8;box-shadow:0 2px 6px rgba(40,48,35,.035); }
.sr-message.mine { margin-left:auto;border-color:#d3dccb;border-radius:15px 4px 15px 15px;background:#e7eddf; }
.sr-message p { margin:0;color:#2c4032;font-size:14px;line-height:1.6;overflow-wrap:anywhere; }
.sr-message time { display:block;margin-top:6px;color:#536253;font:11px 'IBM Plex Mono',monospace;text-align:right; }
.sr-compose { padding:15px 20px 17px;border-top:1px solid #e4dece;background:#f7f4e9; }
.sr-compose label { display:block;margin-bottom:7px;color:#344a38;font-size:12px;font-weight:750; }
.sr-compose-box { display:flex;align-items:flex-end;gap:10px; }
.sr-compose textarea { min-height:53px;max-height:130px;flex:1;resize:vertical;padding:13px 14px;border:1px solid #cfc9b8;border-radius:12px;background:#fffdf8;color:#293e31;font-size:14px;line-height:1.5; }
.sr-compose textarea::placeholder { color:#606b5d; }
.sr-send { min-height:46px;display:flex;align-items:center;gap:9px;padding:0 17px;border:1px solid #294634;border-radius:11px;background:#294634;color:#fff9e9;cursor:pointer;font-size:13px;font-weight:750;transition:background .16s,transform .16s; }
.sr-send:hover { background:#365a41;transform:translateY(-1px); }
.sr-compose-note { display:flex;justify-content:space-between;gap:12px;margin-top:9px;color:#4f5e4e;font-size:11px; }
.sr :focus-visible { outline:3px solid #9a783a;outline-offset:3px; }
@media(max-width:760px) {
 .sr { padding:16px 12px 24px; }
 .sr-topline { margin-bottom:17px; }
 .sr-top-context { font-size:11px;padding:8px 10px; }
 .sr-title-row { align-items:flex-start;margin-bottom:14px; }
 .sr-title-row h1 { font-size:31px; }
 .sr-title-row p { font-size:13px; }
 .sr-layout { display:block;min-height:calc(100dvh - 180px);border-radius:17px; }
 .sr-inbox { min-height:calc(100dvh - 180px);border-right:0; }
 .sr-thread { display:none;min-height:calc(100dvh - 180px); }
 .sr.is-mobile-thread-open .sr-inbox { display:none; }
 .sr.is-mobile-thread-open .sr-thread { display:flex; }
 .sr-back { width:38px;height:38px;display:grid;flex:0 0 auto;place-items:center;border:1px solid #d5cfbe;border-radius:10px;background:#f5f1e6;color:#314835;cursor:pointer; }
 .sr-thread-head { padding:12px;gap:9px; }
 .sr-private { padding:7px 8px;font-size:11px; }
 .sr-messages { min-height:0;padding:18px 13px; }
 .sr-message { max-width:88%; }
 .sr-compose { padding:12px; }
 .sr-send { min-height:48px;padding:0 13px; }
 .sr-compose-note { font-size:10px; }
}
@media(max-width:390px) {
 .sr-brand-name { font-size:11px; }
 .sr-brand-course { font-size:11px; }
 .sr-seal { width:37px;height:37px; }
 .sr-top-context { max-width:125px;line-height:1.3; }
 .sr-private { width:36px;height:36px;justify-content:center;padding:0;font-size:0; }
 .sr-private svg { width:16px;height:16px; }
 .sr-compose-box { align-items:stretch;flex-direction:column; }
 .sr-send { justify-content:center; }
}
`;

export function StudentRefined() {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [mobileThreadOpen, setMobileThreadOpen] = useState(true);

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setMessages((current) => [...current, { id: Date.now(), from: "student", body, time: "Now", sent: true }]);
    setDraft("");
  }

  return (
    <>
      <style>{styles}</style>
      <main className={`sr${mobileThreadOpen ? " is-mobile-thread-open" : ""}`}>
        <div className="sr-frame">
          <div className="sr-topline">
            <div className="sr-brand">
              <span className="sr-seal" aria-hidden="true"><BookOpen size={20} /></span>
              <div><div className="sr-brand-name">Al-Raajih Institute</div><div className="sr-brand-course">Tuhfatul Atfaal · Student space</div></div>
            </div>
            <div className="sr-top-context"><LockKeyhole size={15} aria-hidden="true" /> Private academic support</div>
          </div>
          <div className="sr-title-row">
            <div><div className="sr-eyebrow">Course messages</div><h1>Ask your teacher.</h1><p>A private place for questions about your lessons.</p></div>
          </div>
          <div className="sr-layout">
            <aside className="sr-inbox" aria-label="Your private messages">
              <div className="sr-inbox-head"><div><div className="sr-eyebrow">Your inbox</div><h2>Teacher thread</h2></div><span className="sr-count">1</span></div>
              <div className="sr-teacher-card">
                <div className="sr-teacher-line"><span className="sr-avatar" aria-hidden="true">I</span><div><div className="sr-person-name">Ustadh Ibrahim</div><span className="sr-person-role">Your course teacher</span></div></div>
                <div className="sr-status">Assigned teacher for this course</div>
                <button className="sr-open-thread" type="button" onClick={() => setMobileThreadOpen(true)}>Open private thread <ArrowUpRight size={16} aria-hidden="true" /></button>
              </div>
              <div className="sr-recent">Recent conversation</div>
              <button className="sr-thread-preview" type="button" onClick={() => setMobileThreadOpen(true)} aria-label="Reopen conversation with Ustadh Ibrahim, two unread replies">
                <span className="sr-avatar" aria-hidden="true">I</span>
                <span className="sr-preview-copy">
                  <span className="sr-preview-top"><strong>Ustadh Ibrahim</strong><span className="sr-preview-time">2:32 PM</span></span>
                  <span className="sr-preview-text">I’ll explain the example step by step in our next lesson.</span>
                  <span className="sr-unread"><i aria-hidden="true" />2 unread replies</span>
                </span>
              </button>
              <div className="sr-inbox-foot"><LockKeyhole size={16} aria-hidden="true" /> This thread is visible only to you and your teacher.</div>
            </aside>
            <section className="sr-thread" aria-label="Private conversation with Ustadh Ibrahim">
              <header className="sr-thread-head">
                <button className="sr-back" type="button" aria-label="Back to inbox" onClick={() => setMobileThreadOpen(false)}><ArrowLeft size={18} /></button>
                <span className="sr-avatar sr-avatar-large" aria-hidden="true">I</span>
                <div className="sr-thread-person"><div className="sr-eyebrow">Your teacher</div><h2>Ustadh Ibrahim</h2><p>Tuhfatul Atfaal instructor</p></div>
                <span className="sr-private"><LockKeyhole size={14} aria-hidden="true" /> Private</span>
              </header>
              <div className="sr-messages" aria-live="polite">
                <div className="sr-day">Thursday, 16 October</div>
                {messages.map((message, index) => (
                  <div key={message.id}>
                    {message.unread && !messages[index - 1]?.unread && <div className="sr-unread-divider">2 new replies</div>}
                    <article className={`sr-message${message.from === "student" ? " mine" : ""}`}>
                      <p>{message.body}</p><time>{message.time}{message.sent ? " · Sent" : ""}</time>
                    </article>
                  </div>
                ))}
              </div>
              <form className="sr-compose" onSubmit={sendMessage}>
                <label htmlFor="student-message">Your message</label>
                <div className="sr-compose-box">
                  <textarea id="student-message" rows={2} maxLength={4000} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask a question about your lesson…" />
                  <button className="sr-send" type="submit"><Send size={16} aria-hidden="true" />Send message</button>
                </div>
                <div className="sr-compose-note"><span>Only you and Ustadh Ibrahim can read this.</span><span>{draft.length}/4000</span></div>
              </form>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
