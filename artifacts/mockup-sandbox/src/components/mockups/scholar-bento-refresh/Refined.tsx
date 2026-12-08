import "./_group.css";
import "./Refined.css";
import { ArrowUpRight } from "lucide-react";

const scholars = [
  {
    index: "01",
    field: "QUR’ANIC SCIENCES",
    name: "Sheikh Dr Mustafa al Asar",
    arabic: "الشيخ د. مصطفى الأعصر",
    image: "/__mockup/images/mustafa-al-asaar.png",
    description:
      "Professor at Al-Azhar University in Tanta, specialising in Qur’anic and Islamic sciences and Arabic. He holds ijazah in the minor and major ways, supervises postgraduate research, and is an author.",
  },
  {
    index: "02",
    field: "QIRAA’AAT",
    name: "Sheikh Yunus Ghalbaan",
    arabic: "الشيخ محمد يونس غلبان الدسوقي",
    image: "/__mockup/images/muhammad-yunus-al-ghalban.png",
    description:
      "Known for a short chain of transmission, ijazah in seven qira’at and a high isnad. A student of Sheikh Al-Fadili Abu Layla, he has granted ijazah to notable reciters.",
  },
  {
    index: "03",
    field: "ARABIC & BALAGHAH",
    name: "Dr Abdulrahmaan Fuudah",
    arabic: "الشيخ د. عبدالرحمن فودة",
    image: "/__mockup/images/abdulrahman-fooda.png",
    description:
      "A scholar of Qur’anic and general balaghah, and professor of Arabic, Literary Criticism and Comparative Literature at Dar El Ulum, Cairo University. He authored Bustan El Huda and an index to Fath Al-Bari.",
  },
];

export function Refined() {
  return (
    <div className="scholar-preview scholar-preview--bento">
      <section className="av-scholars" aria-labelledby="refined-scholars-title">
        <div className="av-scholars-heading">
          <p className="av-section-label"><span>03</span> KNOWLEDGE &amp; TRANSMISSION</p>
          <h2 id="refined-scholars-title">Endorsed by leading scholars<span>.</span></h2>
        </div>
        <div className="av-scholar-showcase">
          <article className="av-scholar av-scholar-primary">
            <img className="av-scholar-photo" src={scholars[0].image} alt="" />
            <span className="av-scholar-field">{scholars[0].index} <i />{scholars[0].field}</span>
            <div className="av-scholar-name"><h3>{scholars[0].name}</h3><p lang="ar" dir="rtl">{scholars[0].arabic}</p></div>
            <p className="av-scholar-description">{scholars[0].description}</p>
          </article>
          {scholars.slice(1).map((scholar, index) => (
            <article className={`av-scholar av-scholar-secondary av-scholar-tertiary-${index + 1}`} key={scholar.index}>
              <img className="av-scholar-photo" src={scholar.image} alt="" />
              <span className="av-scholar-field">{scholar.index} <i />{scholar.field}</span>
              <div className="av-scholar-name"><h3>{scholar.name}</h3><p lang="ar" dir="rtl">{scholar.arabic}</p></div>
              <p className="av-scholar-description">{scholar.description}</p>
              {index === 1 && (
                <a className="av-scholar-action" href="/about" aria-label="Meet our scholars and advisors">
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
