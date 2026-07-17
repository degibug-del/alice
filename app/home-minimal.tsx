'use client'

import { useState } from 'react'
import LiveBar from './live-bar'
import { MENU } from './menu'
import Alice from './alice'

// minimal homepage — swiss/mono, warmed. everything is clickable (even the text),
// and a live readout line says what you just did. the wordmark + rule breathe.

const SPECTRUM = 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)'
const CONIC = 'conic-gradient(from 118deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c,#db3a2a)'
const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E\")"

const DOORS: [string, string, string, string, string][] = [
  ['01', 'read', '', 'essays & studies', '/papers'],
  ['02', 'explore', '', 'the field — instruments & games', '/field'],
  ['03', 'talk', '· free', 'phronesis ai — no charge', '/field/ai'],
  ['04', 'shop', '', 'the natural bias — plant skincare', '/natural-bias'],
]
const BARS = ['linear-gradient(90deg,#db3a2a,#e87f36)', 'linear-gradient(90deg,#f3c03e,#5fbd48)', 'linear-gradient(90deg,#3a93c9,#2f4f8e)', 'linear-gradient(90deg,#d98cb3,#e84d9c)']

const CSS = `
.hm{position:relative;min-height:100vh;display:grid;grid-template-rows:auto 1fr auto;padding:30px 40px 26px;
  background:#f4f4f1;
  color:#18181a;font-family:var(--font-mono),"SF Mono",ui-monospace,Menlo,monospace;font-size:13px;overflow:hidden}
.hm::after{content:"";position:absolute;inset:0;background-image:${GRAIN};opacity:.26;mix-blend-mode:soft-light;pointer-events:none;z-index:0}
.hm > *{position:relative;z-index:1}
.hm b,.hm t{font-weight:400}
.hm .clk{cursor:pointer;background:none;border:none;font:inherit;color:inherit;letter-spacing:inherit;text-transform:inherit;padding:0;transition:opacity .12s}
.hm .clk:hover{opacity:.62}
.hm .clk:active{opacity:.35;transform:translateY(.5px)}
.hm-mrgn{position:absolute;top:74px;bottom:64px;width:1px;background:#e6e4dc;pointer-events:none;z-index:0}
.hm-top{display:flex;align-items:center;justify-content:space-between;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#6b6b64}
.hm-brand{display:flex;align-items:center;gap:11px}
.hm-dot{width:10px;height:10px;border-radius:50%;background:${CONIC};flex:none}
.hm-brand .n{color:#18181a;letter-spacing:.14em}
.hm-brand .s{color:#9a988f}
.hm-rt{display:flex;align-items:center;gap:26px}
.hm-say{color:#9a988f;min-width:230px;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hm-menu{display:inline-flex;align-items:center;gap:9px;letter-spacing:.16em;text-transform:uppercase;color:#18181a;cursor:pointer;background:none;border:none;font:inherit;padding:4px 0}
.hm-menu .bars{display:inline-flex;flex-direction:column;gap:3px}
.hm-menu .bars i{display:block;width:15px;height:1.5px;background:#18181a;transition:width .2s}
.hm-menu .bars i:last-child{width:9px}
.hm-menu:hover .bars i:last-child{width:15px}
.hm-stage{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.hm-word{display:block;font-family:var(--font-mono),"SF Mono",monospace;font-weight:400;letter-spacing:-.07em;line-height:.9;font-size:clamp(74px,13vw,168px);color:#18181a;text-decoration:none;animation:hm-breath 9s ease-in-out infinite}
.hm-rule{height:3px;width:60%;margin:26px auto 18px;border-radius:2px;background:${SPECTRUM};background-size:200% 100%;animation:hm-flow 14s linear infinite;cursor:pointer}
.hm-sub{display:block;font-size:clamp(12px,2vw,18px);letter-spacing:.12em;color:#9a988f;margin-top:14px;text-transform:uppercase}
.hm-tag{display:inline-block;font-size:12px;letter-spacing:.66em;text-transform:uppercase;color:#6b6b64;padding-left:.66em;text-decoration:none}
.hm-ihead{display:flex;align-items:center;justify-content:space-between;font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:#9a988f;padding:0 0 11px}
.hm-dash{flex:1;height:1px;background:#d8d6cd;margin:0 16px}
.hm-doors{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #d8d6cd}
.hm-door{position:relative;text-decoration:none;color:#18181a;display:flex;flex-direction:column;padding:18px 20px 16px;border-left:1px solid #e6e4dc;min-height:104px;transition:background .2s}
.hm-door:first-child{border-left:none}
.hm-num{font-size:10px;letter-spacing:.14em;color:#9a988f;margin-bottom:12px}
.hm-name{font-size:20px;letter-spacing:-.02em;line-height:1;display:flex;align-items:baseline;gap:8px}
.hm-free{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#9a988f}
.hm-arrow{font-size:13px;color:#6b6b64;transform:translateX(-5px);opacity:0;transition:transform .24s cubic-bezier(.2,.7,.3,1),opacity .24s}
.hm-desc{margin-top:auto;font-size:11px;line-height:1.5;color:#6b6b64}
.hm-bar{position:absolute;left:0;bottom:0;height:3px;width:0;transition:width .3s cubic-bezier(.2,.7,.3,1)}
.hm-door:hover{background:rgba(24,24,26,.028)}
.hm-door:hover .hm-arrow{opacity:1;transform:translateX(0)}
.hm-door:hover .hm-bar{width:100%}
.hm-foot{display:flex;align-items:center;justify-content:space-between;gap:24px;border-top:1px solid #d8d6cd;margin-top:16px;padding-top:15px;font-size:12px}
.hm-links{display:flex;align-items:center;gap:30px}
.hm-links a{text-decoration:none;color:#6b6b64;transition:color .16s}
.hm-links a:hover{color:#18181a}
.hm-links a.work b{color:#18181a;border-bottom:2px solid transparent;border-image:${SPECTRUM} 1;padding-bottom:1px}
.hm-colo{display:inline-flex;align-items:center;gap:11px;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:#9a988f}
.hm-swatch{width:52px;height:8px;border-radius:2px;background:${SPECTRUM};cursor:pointer}
.hm-modal{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;padding:28px;background:rgba(244,243,239,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.hm-sheet{background:rgba(255,255,255,.92);border:1px solid rgba(24,24,26,.08);border-radius:16px;box-shadow:0 20px 60px -30px rgba(24,24,26,.4);padding:30px 34px;max-width:720px;width:100%;max-height:82vh;overflow:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:22px 26px}
.hm-grp p{font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:#9a988f;margin:0 0 8px}
.hm-grp a{display:block;font-size:14px;color:#3a3a36;text-decoration:none;line-height:1.7}
.hm-grp a:hover{color:#18181a}
@keyframes hm-breath{0%,100%{transform:scale(1)}50%{transform:scale(1.008)}}
@keyframes hm-flow{0%{background-position:0% 50%}100%{background-position:200% 50%}}
@media (prefers-reduced-motion:reduce){.hm-word,.hm-rule{animation:none}}
@media (max-width:900px){.hm-mrgn{display:none}.hm-say{display:none}.hm-doors{grid-template-columns:repeat(2,1fr)}.hm-door:nth-child(3){border-left:none}.hm-door:nth-child(-n+2){border-bottom:1px solid #e6e4dc}.hm-foot{flex-direction:column;align-items:flex-start;gap:12px}.hm-sheet{grid-template-columns:repeat(2,1fr)}}
@media (max-height:760px){.hm-word{font-size:clamp(70px,11vw,146px)}.hm-rule{margin:18px auto 14px}.hm-door{min-height:92px}}
`

export default function HomeMinimal() {
  const [open, setOpen] = useState(false)
  const [msg, setMsg] = useState('wisdom in determining ends & the means by which they may be attained')
  const say = (m: string) => setMsg(m)

  return (
    <>
    <main className="hm">
      <style>{CSS}</style>
      <LiveBar />
      <span className="hm-mrgn" style={{ left: 40 }} aria-hidden />
      <span className="hm-mrgn" style={{ right: 40 }} aria-hidden />

      <header className="hm-top">
        <div className="hm-brand">
          <span className="hm-dot" role="button" tabIndex={0} aria-label="the spectrum" style={{ cursor: 'pointer' }} onClick={() => say('◐ the spectrum — every color, one turn')} />
          <a className="clk n" href="/" onClick={() => say('› phronesis — you are home')}>phronesis</a>
        </div>
        <div className="hm-rt">
          <span className="hm-say" aria-live="polite">{msg}</span>
          <button className="hm-menu" type="button" aria-label={open ? 'close menu' : 'open menu'} aria-expanded={open}
            onClick={() => { setOpen(o => !o); say(open ? '› menu closed' : '› menu opened') }}>
            {open ? 'close' : 'menu'}
            <span className="bars" aria-hidden><i /><i /></span>
          </button>
        </div>
      </header>

      <section className="hm-stage">
        <div>
          <a className="hm-word" href="/" onClick={() => say('› phronesis — practical wisdom')}>phronesis</a>
          <div className="hm-rule" role="button" tabIndex={0} aria-label="the spectrum" onClick={() => say('◐ the one ornament')} />
          <span className="hm-sub" onClick={() => say('dynamic multifaceted emotional integration — body + mind')}>increasing collective intelligence thru dynamic multifaceted emotional integration systems</span>
        </div>
      </section>

      <nav className="hm-index" aria-label="Sections">
        <div className="hm-ihead">
          <button className="clk" onClick={() => say('four doors, below')}>four doors</button>
          <span className="hm-dash" aria-hidden />
          <button className="clk" onClick={() => say('01 — 04, four ways in')}>01 — 04</button>
        </div>
        <div className="hm-doors">
          {DOORS.map(([num, name, free, desc, href], i) => (
            <a key={href} className="hm-door" href={href} onClick={() => say(`→ ${href} — ${name}, ${desc}`)}>
              <span className="hm-num">{num}</span>
              <span className="hm-name">{name}{free && <span className="hm-free" aria-hidden>{free}</span>} <span className="hm-arrow" aria-hidden>→</span></span>
              <span className="hm-desc">{desc}</span>
              <span className="hm-bar" aria-hidden style={{ background: BARS[i] }} />
            </a>
          ))}
        </div>
      </nav>

      <footer className="hm-foot">
        <div className="hm-links">
          <a href="/about" onClick={() => say('→ /about — what we do')}>about →</a>
          <a href="/map" onClick={() => say('→ /map — see the whole thing')}>see the whole thing →</a>
          <a className="work" href="/work/build" onClick={() => say('→ /work/build — one feature, $3,500')}>work with me · <b>$3,500</b> →</a>
        </div>
        <button className="hm-colo clk" onClick={() => say('practical wisdom, made into things')}><span className="hm-swatch" aria-hidden />practical wisdom, applied</button>
      </footer>

      {open && (
        <div className="hm-modal" onClick={() => { setOpen(false); say('› menu closed') }}>
          <div className="hm-sheet" onClick={e => e.stopPropagation()}>
            {MENU.map(g => (
              <div key={g.label} className="hm-grp">
                <p>{g.label}</p>
                {g.links.map(([n, href]) => (
                  <a key={href} href={href} onClick={() => say(`→ ${href} — ${n}`)} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{n}</a>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
    <Alice />
    </>
  )
}
