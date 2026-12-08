import "./_group.css";
import "./contact-popup.css";

const courses = [
  "Qur’an studies",
  "Arabic studies",
  "Tuhfatul Atfaal",
  "Jazariyyah",
  "Shatibiyya + Durrah",
  "Study plans and fees",
  "Other enquiry",
];

export function Current() {
  return (
    <main className="contact-mockup">
      <section className="cm-hero">
        <p className="cm-kicker">Al-Raajih Institute / Contact</p>
        <h1>Let’s begin<br /><em>with a question.</em></h1>
        <p>Ask us about Qur’an or Arabic study. We’ll help you find the right next step.</p>
      </section>
      <section className="cm-layout">
        <div className="cm-form-panel">
          <p className="cm-kicker">01 / Your enquiry</p>
          <h2>What would you like to study?</h2>
          <form className="cm-current-form">
            <div className="cm-fields">
              <label>Your name <input autoComplete="name" /></label>
              <label>Email address <input type="email" autoComplete="email" /></label>
            </div>
            <label>Course or area of study
              <select defaultValue=""><option value="" disabled>Select an area</option>
                {courses.map((course) => <option key={course}>{course}</option>)}
              </select>
            </label>
            <label>Your message <textarea rows={4} /></label>
            <button type="button" className="cm-primary">Prepare WhatsApp message ↗</button>
            <p className="cm-note">WhatsApp opens with your message prepared. Review and send it there; this form does not send it.</p>
          </form>
        </div>
        <aside className="cm-details">
          <p className="cm-kicker">02 / Direct contact</p>
          <h2>Speak with<br /><em>the institute.</em></h2>
          <p>+44 7300 031267</p>
          <p>info@al-raajih.com</p>
          <p>519–521 Wembley High Road<br />London HA0 2DH</p>
        </aside>
      </section>
    </main>
  );
}
