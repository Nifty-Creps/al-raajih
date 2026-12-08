import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check, Menu, X } from 'lucide-react';

const INK = '#24271F';
const PAPER = '#F5F2E9';
const SOFT = '#E9E6DA';
const GREEN = '#52624E';
const RUST = '#A85C42';
const LINE = 'rgba(36,39,31,.17)';

const learningPoints = [
  ['01', 'The poem, carefully explained', 'Follow the verses of Tuhfatul Atfaal with clear, guided commentary.'],
  ['02', 'Rules of noon sākinah & tanwīn', 'Understand the foundations of iẓhār, idghām, iqlāb and ikhfāʾ.'],
  ['03', 'Mīm sākinah & related rules', 'Build confidence with the core rulings and their application.'],
  ['04', 'A stronger recitation', 'Connect the principles to the way you read and listen to the Qur’an.'],
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen w-full" style={{ background: PAPER, color: INK, fontFamily: "'DM Sans', sans-serif" }}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet" />
      <style>{`
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; }
        ::selection { background: ${GREEN}; color: ${PAPER}; }
        .serif { font-family: 'Instrument Serif', Georgia, serif; }
        .hairline { border-color: ${LINE}; }
        .navlink { transition: color .2s ease; }
        .navlink:hover { color: ${RUST}; }
        .primary-cta { transition: background .24s ease, transform .24s ease; }
        .primary-cta:hover { background: ${RUST} !important; transform: translateY(-2px); }
        .course-row { transition: background .25s ease, padding-left .25s ease; }
        .course-row:hover { background: rgba(82,98,78,.06); padding-left: 1rem; }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; } }
      `}</style>

      <div className="flex min-h-8 items-center justify-center px-4 py-2 text-center text-[10px] tracking-[.22em] uppercase" style={{ background: INK, color: PAPER }}>
        Al-Raajih Learning · Study with purpose
      </div>

      <header className="relative z-20 flex items-center justify-between border-b px-5 py-5 md:px-12 hairline">
        <a href="#top" onClick={closeMenu} className="flex items-center gap-3 no-underline" style={{ color: INK }}>
          <span className="flex h-9 w-9 items-center justify-center rounded-full text-sm" style={{ border: `1px solid ${LINE}`, color: GREEN }}>ر</span>
          <span className="text-[11px] font-semibold tracking-[.2em] uppercase">Al-Raajih</span>
        </a>
        <nav className={`${menuOpen ? 'flex' : 'hidden'} absolute left-0 right-0 top-full flex-col gap-5 border-b px-6 py-6 md:static md:flex md:flex-row md:items-center md:gap-9 md:border-0 md:p-0`} style={{ background: PAPER, borderColor: LINE }}>
          <a className="navlink text-[12px] no-underline" style={{ color: INK }} href="#course" onClick={closeMenu}>The course</a>
          <a className="navlink text-[12px] no-underline" style={{ color: INK }} href="#what-youll-learn" onClick={closeMenu}>What you’ll learn</a>
          <a className="navlink text-[12px] no-underline" style={{ color: INK }} href="#investment" onClick={closeMenu}>Investment</a>
          <a className="primary-cta inline-flex items-center justify-center gap-2 px-5 py-3 text-[10px] tracking-[.15em] uppercase no-underline md:hidden" style={{ background: GREEN, color: PAPER }} href="https://al-raajih.com" target="_blank" rel="noreferrer" onClick={closeMenu}>Enquire now <ArrowUpRight size={13} /></a>
        </nav>
        <a className="primary-cta hidden items-center gap-2 px-5 py-3 text-[10px] tracking-[.15em] uppercase no-underline md:inline-flex" style={{ background: GREEN, color: PAPER }} href="https://al-raajih.com" target="_blank" rel="noreferrer">
          Enquire now <ArrowUpRight size={13} />
        </a>
        <button className="flex h-10 w-10 items-center justify-center md:hidden" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)} style={{ color: INK }}>
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </header>

      <main id="top">
        <section className="relative overflow-hidden border-b px-6 pb-16 pt-16 md:px-12 md:pb-24 md:pt-24 hairline">
          <div className="pointer-events-none absolute -right-4 top-3 select-none opacity-[.075] md:right-8 md:top-5" aria-hidden="true">
            <span className="serif leading-none" style={{ fontSize: 'clamp(210px, 31vw, 440px)', color: GREEN }}>ت</span>
          </div>
          <div className="relative max-w-6xl">
            <p className="mb-7 flex items-center gap-3 text-[10px] tracking-[.26em] uppercase" style={{ color: RUST }}>
              <span className="h-px w-8" style={{ background: RUST }} /> Tajweed studies · Al-Raajih
            </p>
            <h1 className="serif max-w-5xl text-[clamp(60px,10vw,136px)] leading-[.91] tracking-[-.045em]">
              Explanation of<br />
              <em style={{ color: GREEN }}>Tuhfatul Atfaal.</em>
            </h1>
            <div className="mt-10 flex flex-col justify-between gap-8 md:mt-14 md:flex-row md:items-end">
              <p className="max-w-md text-[15px] leading-[1.8] opacity-75">
                A considered study of the celebrated poem on the foundational rules of tajweed — explained with clarity, so its lessons can live in your recitation.
              </p>
              <a href="#course" className="group inline-flex w-fit items-center gap-3 border-b pb-2 text-[10px] tracking-[.2em] uppercase no-underline" style={{ color: INK, borderColor: LINE }}>
                Discover the course <ArrowDown size={14} className="transition-transform group-hover:translate-y-1" />
              </a>
            </div>
          </div>
          <div className="relative mt-16 grid grid-cols-2 gap-y-5 border-t pt-5 md:mt-20 md:flex md:items-center md:gap-14 hairline">
            <div><p className="mb-1 text-[9px] tracking-[.2em] uppercase opacity-50">Subject</p><p className="text-[12px]">Qur’anic recitation</p></div>
            <div><p className="mb-1 text-[9px] tracking-[.2em] uppercase opacity-50">Text</p><p className="text-[12px]">Tuhfatul Atfaal</p></div>
            <div><p className="mb-1 text-[9px] tracking-[.2em] uppercase opacity-50">Course fee</p><p className="text-[12px]">£45 · one-off</p></div>
            <div className="hidden h-8 w-px md:block" style={{ background: LINE }} />
            <p className="col-span-2 text-[10px] tracking-[.14em] uppercase opacity-55 md:ml-auto md:col-span-1">A focused course from Al-Raajih</p>
          </div>
        </section>

        <section id="course" className="grid border-b md:grid-cols-[.8fr_1.2fr] hairline">
          <div className="border-b px-6 py-12 md:border-b-0 md:border-r md:px-12 md:py-16 hairline">
            <p className="mb-6 text-[10px] tracking-[.24em] uppercase" style={{ color: RUST }}>The course</p>
            <h2 className="serif max-w-sm text-5xl leading-[.98] md:text-6xl">A timeless text.<br /><em style={{ color: GREEN }}>Made clear.</em></h2>
            <p className="mt-7 max-w-sm text-[13px] leading-[1.85] opacity-70">
              Tuhfatul Atfaal is a concise classical poem introducing key tajweed rulings. This course guides you through its meaning and principles, verse by verse.
            </p>
            <button onClick={() => setShowDetails(!showDetails)} className="mt-7 inline-flex items-center gap-2 border-b pb-2 text-[10px] tracking-[.16em] uppercase" style={{ color: INK, borderColor: LINE }}>
              {showDetails ? 'Hide study outline' : 'View study outline'} <ArrowRight size={13} className={showDetails ? 'rotate-90' : ''} />
            </button>
            {showDetails && <p className="mt-5 max-w-sm text-[12px] leading-[1.8] opacity-65">Explore the structure and meaning of the poem, core tajweed terminology, and how the rules relate to careful Qur’anic recitation.</p>}
          </div>
          <div className="px-6 py-12 md:px-12 md:py-16">
            <div className="mb-8 flex items-end justify-between">
              <div><p className="mb-2 text-[10px] tracking-[.24em] uppercase" style={{ color: RUST }}>Learning journey</p><h2 className="serif text-4xl">What you’ll explore</h2></div>
              <BookOpen size={22} strokeWidth={1.2} style={{ color: GREEN }} />
            </div>
            <div id="what-youll-learn">
              {learningPoints.map(([n, title, description]) => (
                <article key={n} className="course-row grid grid-cols-[36px_1fr] gap-4 border-t py-5 hairline md:grid-cols-[42px_1fr]">
                  <span className="serif pt-0.5 text-xl" style={{ color: RUST }}>{n}</span>
                  <div><h3 className="mb-1 text-[13px] font-semibold">{title}</h3><p className="max-w-xl text-[12px] leading-[1.7] opacity-65">{description}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="investment" className="grid overflow-hidden md:grid-cols-[1fr_1fr]">
          <div className="relative flex min-h-[380px] flex-col justify-between overflow-hidden px-6 py-12 md:px-12 md:py-16" style={{ background: GREEN, color: PAPER }}>
            <span className="serif absolute -right-2 -top-16 select-none opacity-[.1]" style={{ fontSize: 300 }} aria-hidden="true">هـ</span>
            <div className="relative">
              <p className="mb-7 text-[10px] tracking-[.24em] uppercase opacity-75">Simple, one-off access</p>
              <div className="serif flex items-start gap-3 leading-none"><span className="mt-2 text-3xl">£</span><span className="text-[104px] tracking-[-.06em]">45</span></div>
              <p className="mt-3 text-[12px] tracking-[.12em] uppercase opacity-75">One-time course fee</p>
            </div>
            <div className="relative mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xs text-[11px] leading-[1.7] opacity-75">No subscription. One clear fee for your study of Tuhfatul Atfaal.</p>
              <a className="primary-cta inline-flex shrink-0 items-center gap-3 px-6 py-4 text-[10px] tracking-[.16em] uppercase no-underline" style={{ background: PAPER, color: INK }} href="https://al-raajih.com" target="_blank" rel="noreferrer">
                Enquire / enrol <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
          <div className="flex flex-col justify-center px-6 py-12 md:px-14 md:py-16">
            <p className="mb-5 text-[10px] tracking-[.24em] uppercase" style={{ color: RUST }}>Begin with the words</p>
            <h2 className="serif max-w-lg text-5xl leading-[1.02] md:text-6xl">Learn the rules.<br /><em style={{ color: GREEN }}>Refine your recitation.</em></h2>
            <p className="mt-7 max-w-md text-[13px] leading-[1.85] opacity-70">
              Take a thoughtful step towards understanding the rules behind beautiful, accurate recitation.
            </p>
            <div className="mt-8 flex items-center gap-3 text-[11px] opacity-65"><Check size={15} style={{ color: GREEN }} /> One-off £45 fee · no recurring payments</div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-5 border-t px-6 py-7 md:flex-row md:items-center md:justify-between md:px-12 hairline">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full text-xs" style={{ border: `1px solid ${LINE}`, color: GREEN }}>ر</span>
          <span className="text-[10px] font-semibold tracking-[.2em] uppercase">Al-Raajih Learning</span>
        </div>
        <p className="text-[10px] opacity-55">Explanation of Tuhfatul Atfaal · Tajweed course</p>
        <a className="navlink inline-flex items-center gap-2 text-[10px] tracking-[.14em] uppercase no-underline" style={{ color: INK }} href="https://al-raajih.com" target="_blank" rel="noreferrer">Visit al-raajih.com <ArrowUpRight size={12} /></a>
      </footer>
    </div>
  );
}