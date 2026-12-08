import React from "react";

export default function AtelierNorde() {
  return (
    <div className="raajih-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap');
        .raajih-page{--paper:#f1ecdf;--paper-deep:#e7dfcf;--ink:#24271f;--ink-soft:#56584d;--olive:#6a6c53;--gilt:#9b7852;--line:rgba(50,48,38,.2);position:relative;isolation:isolate;min-height:100vh;min-height:100dvh;overflow:hidden;background:var(--paper);color:var(--ink);font-family:'DM Sans',sans-serif}
        .raajih-page:before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.18;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.84' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.12'/%3E%3C/svg%3E")}
        .raajih-header{height:94px;display:flex;align-items:center;justify-content:space-between;gap:26px;padding:0 clamp(24px,6vw,88px);border-bottom:1px solid var(--line)}
        .raajih-brand{display:flex;align-items:center;min-width:180px;text-decoration:none}
        .raajih-logo{display:block;width:252px;max-width:100%;height:auto;object-fit:contain;object-position:left center;filter:brightness(.38) sepia(.15)}
        .raajih-nav{display:flex;align-items:center;gap:clamp(22px,4vw,54px);margin-left:auto;margin-right:clamp(12px,2vw,28px)}
        .raajih-nav a{position:relative;color:var(--ink-soft);font-size:10px;letter-spacing:.06em;text-decoration:none}
        .raajih-nav a:after{content:"";position:absolute;left:0;right:100%;bottom:-7px;height:1px;background:var(--gilt);transition:right .25s}
        .raajih-nav a:hover:after{right:0}
        .raajih-cta{display:inline-flex;align-items:center;justify-content:center;gap:18px;min-height:46px;padding:0 19px;background:var(--ink);color:var(--paper);font-size:9px;font-weight:600;letter-spacing:.13em;text-decoration:none;text-transform:uppercase;transition:transform .2s,background .2s}
        .raajih-cta:hover{background:#45483a;transform:translateY(-2px)}
        .raajih-cta span{font-size:15px;line-height:1}
        .raajih-hero{position:relative;display:flex;align-items:center;min-height:min(790px,calc(100dvh - 94px));padding:76px clamp(24px,8vw,124px) 104px}
        .raajih-hero:after{content:"";position:absolute;right:0;top:0;bottom:0;width:34%;z-index:-1;background:var(--paper-deep);clip-path:polygon(23% 0,100% 0,100% 100%,0 100%)}
        .raajih-layout{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(370px,.88fr);align-items:center;gap:clamp(46px,8vw,120px);width:100%;max-width:1440px;margin:0 auto}
        .raajih-copy{position:relative;z-index:2;max-width:670px;animation:raajih-rise .65s both}
        .raajih-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 27px;color:var(--olive);font-size:9px;font-weight:600;letter-spacing:.2em;text-transform:uppercase}
        .raajih-eyebrow:before{content:"";width:35px;height:1px;background:var(--gilt)}
        .raajih-title{margin:0;color:var(--ink);font-family:'Playfair Display',Georgia,serif;font-size:clamp(66px,8.1vw,112px);font-weight:400;line-height:.86;letter-spacing:-.065em}
        .raajih-title em{display:block;margin:.12em 0 0 .38em;color:var(--olive);font-weight:400}
        .raajih-description{max-width:420px;margin:32px 0 29px;color:#5b5c52;font-size:14px;line-height:1.9}
        .raajih-guide{display:flex;align-items:center;gap:14px;margin:0;color:var(--ink)}
        .raajih-guide-mark{width:39px;height:39px;display:grid;place-items:center;border:1px solid rgba(155,120,82,.6);border-radius:50%;color:var(--gilt);font-family:'Playfair Display',serif;font-size:17px;font-style:italic}
        .raajih-guide-copy{display:flex;flex-direction:column;gap:4px}
        .raajih-guide-label{color:#737163;font-size:7px;font-weight:600;letter-spacing:.18em;text-transform:uppercase}
        .raajih-guide-name{font-family:'Playfair Display',serif;font-size:17px}
        .raajih-scroll{display:flex;align-items:center;gap:12px;width:max-content;margin-top:37px;padding:0 0 10px;border-bottom:1px solid rgba(155,120,82,.55);color:var(--ink);font-size:9px;font-weight:600;letter-spacing:.15em;text-decoration:none;text-transform:uppercase}
        .raajih-scroll span{font-size:15px;color:var(--gilt);transition:transform .2s}
        .raajih-scroll:hover span{transform:translateY(3px)}
        .raajih-art-wrap{position:relative;display:grid;place-items:center;min-height:550px;animation:raajih-rise .8s .08s both}
        .raajih-art{position:relative;width:min(100%,500px);aspect-ratio:.91;overflow:hidden;border:1px solid rgba(155,120,82,.72);background:#24251f;box-shadow:0 26px 66px rgba(48,41,29,.16)}
        .raajih-art:before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(16,17,14,.1) 0%,rgba(16,17,14,.03) 40%,rgba(16,17,14,.87) 100%);pointer-events:none}
        .raajih-art:after{content:"";position:absolute;inset:13px;z-index:2;border:1px solid rgba(239,225,189,.45);pointer-events:none}
        .raajih-art-image{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:55% center;opacity:.9}
        .raajih-art-kicker{position:absolute;z-index:3;top:31px;left:34px;color:#f0dfba;font-size:8px;letter-spacing:.21em;text-transform:uppercase}
        .raajih-art-content{position:absolute;z-index:3;left:37px;right:33px;bottom:39px}
        .raajih-art-rule{width:36px;height:1px;margin-bottom:15px;background:#c4a776}
        .raajih-arabic{margin:0;color:#f1e5c7;font-family:serif;font-size:clamp(41px,4.5vw,60px);line-height:1.28;text-shadow:0 3px 25px rgba(0,0,0,.5)}
        .raajih-seal{position:absolute;right:-26px;top:48px;z-index:4;width:98px;height:98px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid rgba(155,120,82,.85);border-radius:50%;background:var(--paper);color:var(--ink);text-align:center;box-shadow:0 8px 28px rgba(42,38,30,.12)}
        .raajih-seal strong{font-family:'Playfair Display',serif;font-size:27px;font-weight:400;line-height:1}
        .raajih-seal span{margin-top:6px;color:var(--olive);font-size:7px;letter-spacing:.14em;text-transform:uppercase}
        .raajih-figure-note{position:absolute;bottom:10px;left:0;color:#747163;font-size:8px;letter-spacing:.13em;text-transform:uppercase}
        .raajih-path{position:relative;padding:72px clamp(24px,8vw,124px) 82px;background:#e7dfcf;border-top:1px solid rgba(50,48,38,.15)}
        .raajih-path-inner{max-width:1220px;margin:0 auto}
        .raajih-path-head{display:flex;align-items:flex-end;justify-content:space-between;gap:36px;margin-bottom:34px}
        .raajih-path-kicker{margin:0 0 12px;color:var(--gilt);font-size:8px;font-weight:600;letter-spacing:.22em;text-transform:uppercase}
        .raajih-path-title{max-width:500px;margin:0;font-family:'Playfair Display',Georgia,serif;font-size:clamp(33px,4.2vw,52px);font-weight:400;line-height:1.03;letter-spacing:-.035em}
        .raajih-path-intro{max-width:340px;margin:0 0 3px;color:#5d5c52;font-size:12px;line-height:1.8}
        .raajih-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--line)}
        .raajih-step{position:relative;min-height:144px;padding:22px 28px 0 0}
        .raajih-step+.raajih-step{padding-left:clamp(20px,3vw,46px);border-left:1px solid var(--line)}
        .raajih-step-no{display:block;margin-bottom:18px;color:var(--gilt);font-family:'Playfair Display',serif;font-size:14px;font-style:italic}
        .raajih-step-title{margin:0 0 7px;font-family:'Playfair Display',serif;font-size:23px;font-weight:400}
        .raajih-step-copy{max-width:270px;margin:0;color:#68675d;font-size:11px;line-height:1.7}
        @keyframes raajih-rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @media(max-width:900px){
          .raajih-header{height:80px;padding:0 30px}.raajih-logo{width:220px}.raajih-hero{min-height:calc(100dvh - 80px);padding:60px 38px 82px}
          .raajih-layout{grid-template-columns:minmax(0,1fr) minmax(260px,.82fr);gap:34px}.raajih-title{font-size:clamp(57px,8vw,78px)}
          .raajih-art-wrap{min-height:400px}.raajih-art{width:min(100%,365px)}.raajih-seal{right:-17px;width:82px;height:82px}
          .raajih-path{padding:58px 38px 62px}.raajih-path-head{align-items:flex-start;flex-direction:column;gap:18px}
        }
        @media(max-width:640px){
          .raajih-header{height:72px;padding:0 18px;gap:12px}.raajih-brand{min-width:0}.raajih-logo{width:175px}.raajih-nav{display:none}.raajih-topcta{min-height:40px;padding:0 12px;font-size:8px}
          .raajih-hero{min-height:0;padding:49px 23px 51px}.raajih-hero:after{top:47%;width:58%;clip-path:polygon(27% 0,100% 0,100% 100%,0 100%)}
          .raajih-layout{display:flex;flex-direction:column;align-items:stretch;gap:31px}.raajih-eyebrow{margin-bottom:21px;font-size:8px}
          .raajih-title{font-size:clamp(58px,14vw,82px)}.raajih-description{max-width:420px;margin:24px 0 23px;font-size:13px}
          .raajih-scroll{margin-top:28px}.raajih-art-wrap{min-height:unset;padding:0 8px 19px 0}
          .raajih-art{width:100%;max-width:480px;aspect-ratio:1.02}.raajih-art-kicker{top:26px;left:28px;font-size:7px}
          .raajih-art-content{left:28px;right:24px;bottom:30px}.raajih-arabic{font-size:clamp(38px,10vw,56px)}
          .raajih-seal{right:-3px;top:17px;width:77px;height:77px}.raajih-seal strong{font-size:22px}.raajih-figure-note{bottom:0}
          .raajih-path{padding:49px 23px 47px}.raajih-path-head{margin-bottom:27px}.raajih-path-title{font-size:39px}
          .raajih-steps{grid-template-columns:1fr}.raajih-step{min-height:0;padding:18px 0 20px;display:grid;grid-template-columns:36px 1fr;column-gap:10px}
          .raajih-step+.raajih-step{padding-left:0;border-left:0;border-top:1px solid var(--line)}.raajih-step-no{grid-row:span 2;margin:2px 0 0}
          .raajih-step-title{font-size:21px}.raajih-step-copy{max-width:unset}
        }
        @media(max-width:375px){.raajih-logo{width:148px}.raajih-topcta{gap:8px;padding:0 9px;font-size:7px}.raajih-header{padding:0 14px}.raajih-hero{padding-left:19px;padding-right:19px}.raajih-path{padding-left:19px;padding-right:19px}}
        @media(prefers-reduced-motion:reduce){.raajih-copy,.raajih-art-wrap{animation:none}.raajih-page *{scroll-behavior:auto!important;transition:none!important}}
      `}</style>

      <header className="raajih-header">
        <a className="raajih-brand" href="https://al-raajih.com" aria-label="Al-Raajih Institute home">
          <img className="raajih-logo" src="https://al-raajih.com/images/AR_LOGO.png" alt="Al-Raajih Institute — Arabic language and Qur’anic sciences" />
        </a>
        <nav className="raajih-nav" aria-label="Course navigation">
          <a href="#approach">The approach</a>
          <a href="#investment">Fee</a>
        </nav>
        <a className="raajih-cta raajih-topcta" href="https://al-raajih.com/contact.html" target="_blank" rel="noreferrer">
          Enquire <span aria-hidden="true">↗</span>
        </a>
      </header>

      <main>
        <section className="raajih-hero" aria-labelledby="course-title">
          <div className="raajih-layout">
            <div className="raajih-copy">
              <p className="raajih-eyebrow">A guided study <span>·</span> Al-Raajih Institute</p>
              <h1 className="raajih-title" id="course-title">Tuhfatul<em>Atfaal.</em></h1>
              <p className="raajih-description">
                A considered reading of the celebrated poem, with the essential rules of tajweed brought into focus.
              </p>
              <div className="raajih-guide">
                <span className="raajih-guide-mark" aria-hidden="true">I</span>
                <span className="raajih-guide-copy">
                  <span className="raajih-guide-label">Your guide through the text</span>
                  <span className="raajih-guide-name">Ustadh Ibrahim</span>
                </span>
              </div>
              <a className="raajih-scroll" href="#approach">Discover the course <span aria-hidden="true">↓</span></a>
            </div>

            <figure className="raajih-art-wrap">
              <div className="raajih-art">
                <img className="raajih-art-image" src="/__mockup/images/atelier-ustadh-ibrahim-manuscript.png" alt="An illuminated Arabic manuscript open on a wooden book stand" />
                <span className="raajih-art-kicker">A classical poem · a guided reading</span>
                <div className="raajih-art-content">
                  <div className="raajih-art-rule" aria-hidden="true" />
                  <p className="raajih-arabic" lang="ar" dir="rtl">تُحْفَةُ الأَطْفَال</p>
                </div>
              </div>
              <div className="raajih-seal" id="investment" aria-label="One-off course fee, £45">
                <strong>£45</strong>
                <span>one-off fee</span>
              </div>
              <figcaption className="raajih-figure-note">A study in the foundations of tajweed</figcaption>
            </figure>
          </div>
        </section>

        <section className="raajih-path" id="approach" aria-labelledby="approach-title">
          <div className="raajih-path-inner">
            <div className="raajih-path-head">
              <div>
                <p className="raajih-path-kicker">Inside the study</p>
                <h2 className="raajih-path-title" id="approach-title">A poem, read with purpose.</h2>
              </div>
              <p className="raajih-path-intro">
                Follow the text closely and make space for the rules it carries—one guided reading at a time.
              </p>
            </div>
            <div className="raajih-steps">
              <article className="raajih-step">
                <span className="raajih-step-no">01</span>
                <h3 className="raajih-step-title">Meet the poem</h3>
                <p className="raajih-step-copy">Begin with Tuhfatul Atfaal, a celebrated text in the study of tajweed.</p>
              </article>
              <article className="raajih-step">
                <span className="raajih-step-no">02</span>
                <h3 className="raajih-step-title">Trace the rules</h3>
                <p className="raajih-step-copy">Bring the essential principles of tajweed into clearer focus through the text.</p>
              </article>
              <article className="raajih-step">
                <span className="raajih-step-no">03</span>
                <h3 className="raajih-step-title">Study together</h3>
                <p className="raajih-step-copy">A guided reading with Ustadh Ibrahim, grounded in the words of the poem.</p>
              </article>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}