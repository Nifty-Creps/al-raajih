import "./_group.css";
import "./Compact.css";

const scholars = [
  {
    index: "01",
    field: "QUR’ANIC SCIENCES",
    name: "Sheikh Dr Mustafa al Asar",
    arabic: "الشيخ د. مصطفى الأعصر",
    image: "mustafa-al-asaar-corrected.png",
    description:
      "Professor at Al-Azhar University in Tanta, specialising in Qur’anic and Islamic sciences and Arabic. He holds ijazah in the minor and major ways, supervises postgraduate research, and is an author.",
  },
  {
    index: "02",
    field: "QIRAA’AAT",
    name: "Sheikh Yunus Ghalbaan",
    arabic: "الشيخ محمد يونس غلبان الدسوقي",
    image: "muhammad-yunus-al-ghalban.png",
    description:
      "Known for a short chain of transmission, ijazah in seven qira’at and a high isnad. A student of Sheikh Al-Fadili Abu Layla, he has granted ijazah to notable reciters.",
  },
  {
    index: "03",
    field: "ARABIC & BALAGHAH",
    name: "Dr Abdulrahmaan Fuudah",
    arabic: "الشيخ د. عبدالرحمن فودة",
    image: "abdulrahman-fooda.png",
    description:
      "A scholar of Qur’anic and general balaghah, and professor of Arabic, Literary Criticism and Comparative Literature at Dar El Ulum, Cairo University. He authored Bustan El Huda and an index to Fath Al-Bari.",
  },
];

export function Compact() {
  return (
    <div className="scholar-mobile-preview scholar-mobile-preview--compact">
      <section className="av-scholars" aria-labelledby="compact-scholar-title">
        <div className="av-scholars-heading">
          <p className="av-section-label">
            <span>01</span> KNOWLEDGE &amp; TRANSMISSION
          </p>
          <h2 id="compact-scholar-title">Endorsed by leading scholars<span>.</span></h2>
        </div>
        <div
          className="scholar-compact-track"
          role="region"
          aria-label="Scholar endorsements. Swipe through all three profiles."
        >
          {scholars.map((scholar) => (
            <article className="scholar-compact-card" key={scholar.index}>
              <img
                className="scholar-compact-photo"
                src={`/__mockup/images/scholar-mobile-refresh/${scholar.image}`}
                alt=""
              />
              <span className="scholar-compact-field">
                <span>{scholar.index}</span>
                <i />
                {scholar.field}
              </span>
              <div className="scholar-compact-identity">
                <div className="scholar-compact-profile">
                  <h3>{scholar.name}</h3>
                  <p lang="ar" dir="rtl">{scholar.arabic}</p>
                </div>
              </div>
              <p className="scholar-compact-description">{scholar.description}</p>
              <div className="scholar-compact-footer" aria-hidden="true">
                <span>AL-RAAJIH INSTITUTE</span>
                <span>{scholar.index} / 03</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
