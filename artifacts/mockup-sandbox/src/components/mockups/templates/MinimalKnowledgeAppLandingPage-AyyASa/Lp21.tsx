import "./Lp21.css";
import React from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check, Circle, Feather } from "lucide-react";

const ink = "#28332B";
const sage = "#647565";
const paper = "#F5F3EB";

export default function Lp21() {
  return (
    <div
      id="top"
      className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-[#F5F3EB] font-['DM_Sans'] text-[#28332B]"
      style={{ backgroundColor: paper, color: ink }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.035]" aria-hidden="true">
        <div className="h-full w-full" style={{ backgroundImage: "linear-gradient(#28332B 1px, transparent 1px), linear-gradient(90deg, #28332B 1px, transparent 1px)", backgroundSize: "72px 72px" }} />
      </div>
      <div className="pointer-events-none absolute bottom-0 left-[6.25%] top-0 hidden w-px bg-[#28332B]/10 md:block" />
      <div className="pointer-events-none absolute bottom-0 right-[6.25%] top-0 hidden w-px bg-[#28332B]/10 md:block" />

      <div className="relative z-10 border-b border-[#28332B]/10">
        <div className="mx-auto flex h-8 max-w-[1440px] items-center justify-center bg-[#647565] px-4 text-[9px] font-medium tracking-[0.22em] text-[#F5F3EB] sm:text-[10px]">
          AL-RAAJIH LEARNING <span className="mx-2 opacity-50">·</span> STUDY WITH PURPOSE
        </div>
        <header className="mx-auto flex min-h-[76px] max-w-[1440px] items-center justify-between gap-4 px-5 md:px-[6.25%]">
          <a href="#top" aria-label="Al-Raajih home" className="flex shrink-0 items-center gap-3 no-underline" style={{ color: ink }}>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#28332B]/25">
              <span className="font-['Instrument_Serif'] text-lg italic leading-none">ر</span>
            </span>
            <span className="text-[11px] font-semibold tracking-[0.2em]">AL-RAAJIH</span>
          </a>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Course navigation">
            <a href="#course" className="text-xs transition-opacity hover:opacity-60" style={{ color: ink }}>The course</a>
            <a href="#study" className="text-xs transition-opacity hover:opacity-60" style={{ color: ink }}>What you’ll study</a>
            <a href="#investment" className="text-xs transition-opacity hover:opacity-60" style={{ color: ink }}>Course fee</a>
          </nav>
          <a
            href="https://al-raajih.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-[#647565] px-4 py-3 text-[9px] font-medium tracking-[0.14em] text-[#F5F3EB] no-underline transition-colors hover:bg-[#4E5E50] sm:px-5 sm:text-[10px]"
          >
            ENQUIRE NOW <ArrowUpRight size={13} />
          </a>
        </header>
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 py-9 sm:px-10 sm:py-12 md:px-[6.25%] md:py-14">
        <div className="grid items-center gap-10 lg:grid-cols-[1.04fr_.96fr] lg:gap-12">
          <section id="course" className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-3 text-[9px] font-medium tracking-[0.24em] text-[#8B6557] sm:mb-7 sm:text-[10px]">
              <span className="h-px w-8 bg-[#8B6557]" />
              TAJWEED STUDIES <span className="opacity-50">·</span> AL-RAAJIH
            </div>
            <h1 className="max-w-[780px] font-['Instrument_Serif'] text-[clamp(3.45rem,8vw,7.5rem)] leading-[0.83] tracking-[-0.045em]">
              Explanation of
              <br />
              <em className="font-normal text-[#647565]">Tuhfatul Atfaal.</em>
            </h1>
            <p className="mt-7 max-w-[460px] text-[14px] leading-[1.85] text-[#5D625B] sm:mt-9 sm:text-[15px]">
              A considered study of the celebrated poem on the foundational rules of tajweed—explained with clarity, so its lessons can live in your recitation.
            </p>

            <div className="mt-8 flex flex-col items-start gap-4 sm:mt-10 sm:flex-row sm:items-center sm:gap-6">
              <a
                href="https://al-raajih.com"
                target="_blank"
                rel="noreferrer"
                className="group inline-flex h-12 items-center gap-3 bg-[#647565] px-5 text-[10px] font-medium tracking-[0.15em] text-[#F5F3EB] no-underline transition-colors hover:bg-[#4E5E50] sm:h-14 sm:px-7 sm:text-[11px]"
              >
                ENQUIRE ABOUT THE COURSE
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </a>
              <a href="#study" className="inline-flex items-center gap-2 border-b border-[#28332B]/20 pb-2 text-[10px] font-medium tracking-[0.16em] text-[#28332B] no-underline transition-colors hover:border-[#647565] sm:text-[11px]">
                DISCOVER THE COURSE <ArrowDown size={13} />
              </a>
            </div>

            <div className="mt-10 grid max-w-[600px] grid-cols-3 border-y border-[#28332B]/15 py-4 sm:mt-14 sm:py-5">
              <div className="pr-3">
                <p className="mb-2 text-[8px] tracking-[0.18em] text-[#888A80] sm:text-[9px]">SUBJECT</p>
                <p className="text-[11px] sm:text-xs">Qur’anic recitation</p>
              </div>
              <div className="border-l border-[#28332B]/15 px-3 sm:px-6">
                <p className="mb-2 text-[8px] tracking-[0.18em] text-[#888A80] sm:text-[9px]">CLASSICAL TEXT</p>
                <p className="text-[11px] sm:text-xs">Tuhfatul Atfaal</p>
              </div>
              <div id="investment" className="border-l border-[#28332B]/15 pl-3 sm:pl-6">
                <p className="mb-2 text-[8px] tracking-[0.18em] text-[#888A80] sm:text-[9px]">COURSE FEE</p>
                <p className="text-[11px] sm:text-xs">£45 · one-off</p>
              </div>
            </div>
          </section>

          <aside id="study" className="relative mx-auto flex min-h-[320px] w-full max-w-[560px] items-center justify-center sm:min-h-[390px] lg:min-h-[470px]" aria-label="Tuhfatul Atfaal course overview">
            <div className="absolute inset-3 border border-[#28332B]/10 sm:inset-5" />
            <div className="absolute inset-7 border border-[#28332B]/[0.06] sm:inset-10" />
            <div className="absolute right-8 top-6 text-[8px] tracking-[0.22em] text-[#8B6557] sm:right-12 sm:top-10 sm:text-[9px]">A STUDY IN TAJWEED</div>
            <div className="absolute bottom-7 left-8 text-[8px] tracking-[0.2em] text-[#888A80] sm:bottom-11 sm:left-12 sm:text-[9px]">AL-RAAJIH · LEARNING</div>
            <div className="relative z-10 flex w-[82%] flex-col items-center border border-[#28332B]/10 bg-[#F5F3EB]/90 px-5 py-7 text-center shadow-[0_18px_55px_rgba(40,51,43,0.07)] sm:px-10 sm:py-10">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#647565]/30 text-[#647565] sm:mb-6 sm:h-12 sm:w-12">
                <BookOpen size={19} strokeWidth={1.2} />
              </div>
              <p lang="ar" dir="rtl" className="font-['Instrument_Serif'] text-[clamp(2.4rem,6vw,4.5rem)] leading-none text-[#647565]">
                تُحْفَةُ الأَطْفَال
              </p>
              <div className="my-5 flex items-center gap-3 text-[#A18976] sm:my-7">
                <span className="h-px w-8 bg-current opacity-40" />
                <Circle size={5} fill="currentColor" />
                <span className="h-px w-8 bg-current opacity-40" />
              </div>
              <p className="font-['Instrument_Serif'] text-2xl italic text-[#28332B] sm:text-3xl">A poem, explained</p>
              <p className="mt-3 max-w-[250px] text-[11px] leading-[1.7] text-[#73766F] sm:text-xs">
                Explore the text and its essential tajweed principles, with a clear path through the learning.
              </p>
              <div className="mt-6 flex items-center gap-2 border-t border-[#28332B]/10 pt-4 text-[8px] tracking-[0.15em] text-[#647565] sm:mt-8 sm:pt-5 sm:text-[9px]">
                <Feather size={13} strokeWidth={1.4} />
                CLASSICAL KNOWLEDGE · CLEARLY TAUGHT
              </div>
            </div>
            <div className="absolute -left-1 top-[30%] z-20 hidden w-[190px] items-start gap-3 border border-[#28332B]/[0.08] bg-[#FBFAF6] p-3 shadow-[0_10px_30px_rgba(40,51,43,0.07)] sm:flex md:-left-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#E9E9DF] text-[#647565]"><BookOpen size={15} /></span>
              <span><span className="block text-[11px] font-medium">The poem</span><span className="mt-1 block text-[9px] leading-relaxed text-[#777A72]">A guided look at Tuhfatul Atfaal.</span></span>
            </div>
            <div className="absolute -right-1 bottom-[22%] z-20 hidden w-[190px] items-start gap-3 border border-[#28332B]/[0.08] bg-[#FBFAF6] p-3 shadow-[0_10px_30px_rgba(40,51,43,0.07)] sm:flex md:-right-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#E9E9DF] text-[#647565]"><Check size={15} /></span>
              <span><span className="block text-[11px] font-medium">Clear principles</span><span className="mt-1 block text-[9px] leading-relaxed text-[#777A72]">Build understanding for recitation.</span></span>
            </div>
          </aside>
        </div>
        <div className="mt-8 flex items-center justify-between border-t border-[#28332B]/10 pt-4 text-[8px] tracking-[0.15em] text-[#888A80] sm:mt-10 sm:pt-5 sm:text-[9px]">
          <span>EXPLANATION OF TUHFATUL ATFAAL · TAJWEED COURSE</span>
          <a href="https://al-raajih.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#647565] no-underline hover:opacity-70">
            AL-RAAJIH.COM <ArrowUpRight size={12} />
          </a>
        </div>
      </main>
    </div>
  );
}