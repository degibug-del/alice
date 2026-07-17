'use client'
import { useState } from 'react'

// a garden of gardens — the one sim world. a royal garden laid out formally, with
// venues at the ends of its avenues: plant your own parterre, walk the menagerie,
// watch the works rise, take in the sporting grounds, play the arcade. one garden,
// many gardens. browser-only, keeps nothing but the parterres you save.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />
const MONO = 'var(--font-mono), monospace'

type Venue = { key: string; name: string; href: string; blurb: string; x: number; y: number; kind?: 'fountain' | 'grand'; sport?: boolean }
const VENUES: Venue[] = [
  { key: 'parterre', name: 'the parterre', href: '/field/garden-of-gardens/plant', blurb: 'plant your own garden — keep the ones you like, share one by link', x: 400, y: 300, kind: 'fountain' },
  { key: 'moneysport', name: 'the moneysport pavilion', href: '/moneysport', blurb: 'a play-money prediction parlor — back a garden runner, grow your purse. points, not dollars, nothing to cash out', x: 400, y: 66, kind: 'grand' },
  { key: 'menagerie', name: 'the menagerie', href: '/field/spidro', blurb: 'walk the grounds as a spider on six legs, family trailing behind' , x: 150, y: 178 },
  { key: 'works', name: 'the works', href: '/field/ant-towne', blurb: 'the anthill — mounds rise with no foreman, no plan (stigmergy)', x: 150, y: 430 },
  { key: 'arena', name: 'the arena', href: '/field/spiderville', blurb: 'a friendly spider match; the score can only be played, not computed', x: 650, y: 150, sport: true },
  { key: 'ring', name: 'the ring', href: '/field/halo', blurb: 'soccer through one hoop in the middle', x: 650, y: 300, sport: true },
  { key: 'platter', name: 'the platter', href: '/field/five-team-platter', blurb: 'five teams, one shared goal, six balls so it never gridlocks', x: 650, y: 450, sport: true },
  { key: 'arcade', name: 'the arcade', href: '/drift', blurb: 'drift — one line through the turns, one score to beat', x: 400, y: 528 },
]

// formal quadrant parterres (decorative hedge knots)
const PARTERRES = [
  { x: 250, y: 175 }, { x: 550, y: 175 }, { x: 250, y: 425 }, { x: 550, y: 425 },
]

export default function GardenOfGardens() {
  const [hover, setHover] = useState<string | null>(null)

  const card: React.CSSProperties = { display: 'block', textDecoration: 'none', background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 14, padding: '13px 16px' }

  return (
    <div className="max-w-3xl mx-auto space-y-7" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// the garden of gardens</p>
        <h1 style={{ ...H, fontSize: 38, lineHeight: 1.05 }}>a garden of gardens</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>One garden, laid out like a royal one — a long central avenue, four hedge parterres, a fountain, and pavilions at the ends of the paths. Each pavilion is a way to play. Wander the grounds, or plant a garden of your own at the fountain.</p>
        {RULE}
      </header>

      {/* the formal garden plan */}
      <section aria-hidden="true" style={{ background: 'rgba(255,255,255,0.4)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: 12 }}>
        <svg viewBox="0 0 800 580" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <defs>
            <radialGradient id="ground" cx="0.5" cy="0.42" r="0.75">
              <stop offset="0" stopColor="#eef3e6" /><stop offset="1" stopColor="#e3ecd6" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="800" height="580" rx="12" fill="url(#ground)" />
          {/* avenues */}
          <rect x="384" y="40" width="32" height="500" fill="#e8e2d0" />
          <rect x="120" y="284" width="560" height="26" fill="#e8e2d0" />
          {/* quadrant parterres — hedge knots */}
          {PARTERRES.map((p, i) => (
            <g key={i} transform={`translate(${p.x} ${p.y})`}>
              <rect x="-78" y="-78" width="156" height="156" rx="8" fill="#dfe9cf" stroke="#a9bd88" strokeWidth="2" />
              <circle cx="0" cy="0" r="46" fill="none" stroke="#9fb47c" strokeWidth="2" />
              <rect x="-46" y="-46" width="92" height="92" fill="none" stroke="#9fb47c" strokeWidth="2" transform="rotate(45)" />
              <circle cx="0" cy="0" r="10" fill="#c6d6a6" />
            </g>
          ))}
          {/* tree dots along the grande allée */}
          {[70, 140, 380, 450, 520].map(y => (
            <g key={y}>
              <circle cx="372" cy={y} r="7" fill="#6f9a55" /><circle cx="428" cy={y} r="7" fill="#6f9a55" />
            </g>
          ))}
          {/* venues */}
          {VENUES.map(v => {
            const on = hover === v.key
            const r = v.kind === 'fountain' ? 34 : v.kind === 'grand' ? 30 : 24
            return (
              <a key={v.key} href={v.href} onMouseEnter={() => setHover(v.key)} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }}>
                {v.kind === 'fountain' ? (
                  <>
                    <circle cx={v.x} cy={v.y} r={r + 8} fill="#cfe0ef" stroke="#7fa8cf" strokeWidth="2" />
                    <circle cx={v.x} cy={v.y} r={r - 10} fill="#8fc0e6" />
                    <circle cx={v.x} cy={v.y} r={on ? 6 : 4} fill="#fff" />
                  </>
                ) : (
                  <>
                    <rect x={v.x - r} y={v.y - r * 0.7} width={r * 2} height={r * 1.4} rx="6"
                      fill={v.sport ? '#f3d9a0' : v.kind === 'grand' ? '#e9c9a0' : '#e7d7bf'}
                      stroke={on ? '#18181a' : '#b39b6f'} strokeWidth={on ? 2.5 : 1.8} />
                    <path d={`M${v.x - r - 3} ${v.y - r * 0.7} L${v.x} ${v.y - r * 0.7 - 14} L${v.x + r + 3} ${v.y - r * 0.7} Z`} fill={v.sport ? '#e0a94a' : '#c9a86f'} />
                  </>
                )}
                <text x={v.x} y={v.kind === 'fountain' ? v.y + r + 22 : v.y + r * 0.7 + 18} textAnchor="middle"
                  fontFamily="var(--font-mono), monospace" fontSize="13" fontWeight={on ? 600 : 400} fill="#3a3a36">{v.name}</text>
              </a>
            )
          })}
          {/* a banner advertising the sporting grounds */}
          <g>
            <rect x="600" y="512" width="180" height="30" rx="6" fill="#db3a2a" />
            <text x="690" y="532" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="13" fontWeight="600" fill="#fff" letterSpacing="1">⚑ SPORTS! →</text>
          </g>
        </svg>
      </section>

      {/* the venues, as accessible cards (also the real navigation) */}
      <section className="space-y-3">
        <p style={LABEL}>// the venues</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {VENUES.map(v => (
            <a key={v.key} href={v.href} style={{ ...card, borderColor: v.sport ? 'rgba(219,58,42,0.35)' : 'rgba(255,255,255,0.6)' }} className="transition hover:-translate-y-0.5">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ ...H, fontSize: 17 }}>{v.name}</span>
                {v.sport && <span style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: '0.1em', color: '#db3a2a', border: '1px solid #db3a2a', borderRadius: 999, padding: '2px 7px' }}>SPORT</span>}
                {v.key === 'moneysport' && <span style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: '0.1em', color: '#2f5aa8', border: '1px solid #2f5aa8', borderRadius: 999, padding: '2px 7px' }}>PLAY-MONEY</span>}
              </div>
              <p style={{ fontSize: 13, color: '#6b6b64', margin: '4px 0 0', lineHeight: 1.45 }}>{v.blurb}</p>
            </a>
          ))}
        </div>
        <p style={{ fontSize: 12.5, color: '#6b6b64', margin: 0, lineHeight: 1.6 }}>Every pavilion is its own game, kept in the browser. The sporting grounds hold three matches, always playing. The parterre is where you plant and keep gardens of your own.</p>
      </section>

      {/* how to play */}
      <section className="space-y-3">
        <p style={LABEL}>// how to play</p>
        <div style={card}>
          <div style={{ display: 'grid', gap: 9, fontSize: 13, lineHeight: 1.55, color: '#3a3a36' }}>
            <p style={{ margin: 0 }}>this is the hub of the garden: a plan with pavilions, each one a small game. click a pavilion on the plan, or its card above, to enter.</p>
            <p style={{ margin: 0 }}>each pavilion carries its own how-to-play section — the controls and rules for a game live on that game&apos;s page.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
