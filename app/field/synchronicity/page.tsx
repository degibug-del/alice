'use client'

import { useState, useRef, useEffect } from 'react'

// synchronicity — a simulated adaptive vibration-energy harvester.
// the ground carries several vibration sources at once (footsteps, traffic,
// machinery), and which one dominates SHIFTS over time. a resonant harvester
// only captures well when its resonant frequency matches the source, so
// laserbrain — a bank of probe oscillators reading the LIVE ground spectrum
// (present only, no training) — retunes the harvester continuously to track
// the dominant source. it doesn't make energy: it captures vibration that
// would otherwise dissipate. out ≤ in, always.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const W = 360, H_SCOPE = 168
const TAU = Math.PI * 2
const M = 14            // laserbrain probes
const FMIN = 0.3, FMAX = 2.3
const SOURCES = [0.6, 1.2, 1.9]   // ground signal sources (Hz)

export default function Synchronicity() {
  const x = useRef(0), v = useRef(0)
  const t = useRef(0)
  const f0 = useRef(0.8)                          // harvester resonance (tracked)
  const px = useRef<number[]>(Array(M).fill(0))   // probe positions
  const pv = useRef<number[]>(Array(M).fill(0))   // probe velocities
  const pemax = useRef<number[]>(Array(M).fill(0))// probe energy (present EMA)
  const dom = useRef(1.2)
  const E = useRef(0), peP = useRef(0), pinP = useRef(0)
  const [, setTick] = useState(0)

  const [lb, setLb] = useState(true)      // track with laserbrain
  const [ge, setGe] = useState(0.28)      // electrical load
  const [manualF0, setManualF0] = useState(0.8)

  const pf = Array.from({ length: M }, (_, i) => FMIN + (FMAX - FMIN) * (i / (M - 1)))

  useEffect(() => {
    let raf = 0, last = performance.now()
    const gm = 0.06, gp = 0.13
    const loop = (now: number) => {
      const dt = Math.min(0.02, (now - last) / 1000); last = now
      t.current += dt
      // ground = sum of sources, each slowly waxing/waning so the dominant one shifts
      let ag_t = 0
      for (let s = 0; s < SOURCES.length; s++) {
        const amp = 0.35 + 0.65 * 0.5 * (1 + Math.sin(TAU * 0.05 * t.current + s * 2.1))
        ag_t += amp * Math.sin(TAU * SOURCES[s] * t.current)
      }
      // laserbrain: probe bank reads the present spectrum
      const PX = px.current, PV = pv.current, PE = pemax.current
      let bi = 0, bv = -1
      for (let i = 0; i < M; i++) {
        const w = TAU * pf[i]
        const a = -gp * PV[i] - w * w * PX[i] - ag_t
        PV[i] += a * dt; PX[i] += PV[i] * dt
        PE[i] = PE[i] * 0.96 + PV[i] * PV[i] * 0.04
        if (PE[i] > bv) { bv = PE[i]; bi = i }
      }
      dom.current = pf[bi]
      // retune (or manual)
      if (lb) f0.current += (dom.current - f0.current) * Math.min(1, 2.4 * dt)
      else f0.current = manualF0
      // the harvester
      const w0 = TAU * f0.current
      const acc = -(gm + ge) * v.current - w0 * w0 * x.current - ag_t
      v.current += acc * dt; x.current += v.current * dt
      const pHarv = ge * v.current * v.current
      const pAmb = Math.abs(-ag_t * v.current)
      E.current += pHarv * dt
      peP.current = peP.current * 0.96 + pHarv * 0.04
      pinP.current = pinP.current * 0.96 + pAmb * 0.04
      setTick(n => (n + 1) & 0xffff)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [lb, ge, manualF0]) // eslint-disable-line react-hooks/exhaustive-deps

  const matched = Math.abs(f0.current - dom.current) < 0.08
  const eff = pinP.current > 1e-4 ? Math.min(99, (peP.current / pinP.current) * 100) : 0
  const mass = Math.max(-1.4, Math.min(1.4, x.current))
  const baseY = 118, massY = baseY - 44 - mass * 24
  const cx = W / 2 + Math.sin(TAU * 1.0 * t.current) * 5
  const peMaxNow = Math.max(1e-4, ...pemax.current)

  const meter = (label: string, val: number, max: number, color: string, unit = '') => (
    <div>
      <div className="flex justify-between mb-1">
        <span style={{ ...LABEL, fontSize: 10 }}>{label}</span>
        <span style={{ fontFamily: MONO, fontSize: 12, color: '#18181a' }}>{val.toFixed(2)}{unit}</span>
      </div>
      <div className="h-2 rounded-full" style={{ background: 'rgba(24,24,26,0.08)' }}>
        <div className="h-full rounded-full transition-[width] duration-100" style={{ width: `${Math.min(100, (val / max) * 100)}%`, background: color }} />
      </div>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · synchronicity</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>synchronicity</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>An adaptive vibration-energy harvester, simulated. The ground carries several vibration sources at once; laserbrain&rsquo;s probe bank reads the live spectrum and retunes the harvester&rsquo;s resonant frequency to track whichever source dominates. Out ≤ in, always.</p>
        {RULE}
      </header>

      <section className="space-y-2">
        <p style={LABEL}>// signal chain</p>
        <div style={PANEL}>
          <svg viewBox="0 0 680 326" width="100%" role="img" aria-label="signal chain: ambient base excitation drives a resonant harvester whose tuning laserbrain tracks; the motion is rectified and stored; power out is at most power in.">
            <defs>
              <marker id="ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </marker>
            </defs>
            <text x="340" y="30" textAnchor="middle" fontSize="15" fontWeight="600" fill="#18181a">signal chain</text>
            <text x="340" y="50" textAnchor="middle" fontSize="12" fill="#6b6b64">base excitation → tuned resonance → rectified charge</text>

            {/* ambient vibration in */}
            <path d="M26 144 q9 -16 18 0 q9 16 18 0 q9 -16 18 0 q9 16 18 0" fill="none" stroke="#3a6fbe" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="106" y1="144" x2="150" y2="144" stroke="#6b6b64" strokeWidth="1.6" markerEnd="url(#ar2)" />

            {/* resonant harvester: base, spring, seismic mass */}
            <line x1="185" y1="176" x2="255" y2="176" stroke="#6b6b64" strokeWidth="2" />
            <path d="M220 176 L228 169 L212 161 L228 153 L212 145 L220 139" fill="none" stroke="#6b6b64" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="220" cy="127" r="11" fill="#3a6fbe" />
            <path d="M194 116 A 32 32 0 0 1 210 100" fill="none" stroke="#3a6fbe" strokeWidth="1.4" strokeDasharray="3 3" markerEnd="url(#ar2)" />
            <line x1="262" y1="144" x2="372" y2="144" stroke="#6b6b64" strokeWidth="1.6" markerEnd="url(#ar2)" />

            {/* rectifier / store: diode, then storage cell */}
            <line x1="380" y1="144" x2="398" y2="144" stroke="#6b6b64" strokeWidth="1.6" />
            <polygon points="400,132 400,156 420,144" fill="none" stroke="#6b6b64" strokeWidth="1.6" />
            <line x1="420" y1="132" x2="420" y2="156" stroke="#6b6b64" strokeWidth="1.6" />
            <line x1="420" y1="144" x2="444" y2="144" stroke="#6b6b64" strokeWidth="1.6" />
            <line x1="446" y1="128" x2="446" y2="160" stroke="#3a6fbe" strokeWidth="2.2" />
            <line x1="454" y1="137" x2="454" y2="151" stroke="#3a6fbe" strokeWidth="2.2" />

            {/* power out */}
            <line x1="470" y1="144" x2="590" y2="144" stroke="#18181a" strokeWidth="2" markerEnd="url(#ar2)" />

            <text x="64" y="214" textAnchor="middle" fontSize="14" fontWeight="500" fill="#18181a">vibration in</text>
            <text x="64" y="231" textAnchor="middle" fontSize="12" fill="#6b6b64">base excitation</text>
            <text x="220" y="214" textAnchor="middle" fontSize="14" fontWeight="500" fill="#18181a">resonant harvester</text>
            <text x="220" y="231" textAnchor="middle" fontSize="12" fill="#6b6b64">f₀ tuned by laserbrain</text>
            <text x="420" y="214" textAnchor="middle" fontSize="14" fontWeight="500" fill="#18181a">rectifier / store</text>
            <text x="420" y="231" textAnchor="middle" fontSize="12" fill="#6b6b64">motion → charge</text>
            <text x="530" y="214" textAnchor="middle" fontSize="14" fontWeight="500" fill="#18181a">power out</text>
            <text x="530" y="231" textAnchor="middle" fontSize="12" fill="#6b6b64">out ≤ in</text>

            <rect x="40" y="250" width="600" height="60" rx="10" fill="rgba(255,255,255,0.75)" stroke="rgba(24,24,26,0.1)" strokeWidth="1" />
            <text x="340" y="277" textAnchor="middle" fontSize="14" fontWeight="500" fill="#18181a">captured energy is vibration that would otherwise dissipate</text>
            <text x="340" y="297" textAnchor="middle" fontSize="12" fill="#6b6b64">the source pays the bill — out ≤ in, efficiency under 100%. no over-unity.</text>
          </svg>
        </div>
        <p style={{ fontSize: 13, color: '#6b6b64', textAlign: 'center', margin: 0 }}>base excitation in → resonant harvester (tuned) → rectifier / store → power out. conserving, always.</p>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// the harvester, live</p>
        <div className="rounded-2xl overflow-hidden" style={{ background: '#141417', border: '1px solid rgba(24,24,26,0.12)' }}>
          <svg viewBox={`0 0 ${W} ${H_SCOPE}`} className="w-full select-none">
            <rect x={cx - 78} y={baseY} width={156} height={22} rx={3} fill="rgba(255,255,255,0.08)" />
            <text x={cx} y={baseY + 15} textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.45)">ground · sources {SOURCES.join(' / ')} Hz</text>
            <line x1={cx} y1={baseY} x2={W / 2} y2={massY} stroke={matched ? '#5fbd48' : 'rgba(255,255,255,0.3)'} strokeWidth={matched ? 2.5 : 1.5} opacity={0.85} />
            <circle cx={W / 2} cy={massY} r={16} fill="#3a6fbe" opacity={0.2} />
            <circle cx={W / 2} cy={massY} r={8} fill="#7fb0ea" />
            <text x={W / 2} y={18} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.7)">
              harvester {f0.current.toFixed(2)} Hz → dominant {dom.current.toFixed(2)} Hz {matched ? '· locked' : ''}
            </text>
          </svg>

          {/* laserbrain — the probe bank reading the live ground spectrum */}
          <div className="px-4 pt-1 pb-3">
            <p className="text-[10px] mb-1" style={{ fontFamily: MONO, color: 'rgba(255,255,255,0.5)' }}>laserbrain probe bank · live spectrum {lb ? '· retuning the harvester' : '· (tracking off)'}</p>
            <div className="flex items-end gap-1" style={{ height: 34 }}>
              {pemax.current.map((e, i) => {
                const isDom = pf[i] === dom.current
                return <div key={i} className="flex-1 rounded-sm" style={{ height: `${Math.max(4, (Math.sqrt(e) / Math.sqrt(peMaxNow)) * 100)}%`, background: isDom ? '#7fb0ea' : 'rgba(255,255,255,0.22)', opacity: isDom ? 1 : 0.8 }} />
              })}
            </div>
          </div>
        </div>

        <div style={PANEL} className="space-y-3">
          {meter('harvested power', peP.current, 1.2, '#3a6fbe')}
          {meter('ambient power in', pinP.current, 1.2, '#6b6b64')}
          {meter('charge stored', E.current, Math.max(4, E.current * 1.1), 'linear-gradient(90deg,#3a93c9,#44b08a,#5fbd48)')}
          <p style={{ fontSize: 12, color: '#6b6b64', margin: 0, paddingTop: 2 }}>efficiency {eff.toFixed(0)}% — out ≤ in, always.</p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 items-center">
          <button onClick={() => setLb(v => !v)}
            style={{ padding: '7px 16px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.14)', cursor: 'pointer', fontFamily: MONO, fontSize: 13,
              background: lb ? '#18181a' : 'rgba(255,255,255,0.6)', color: lb ? '#fcfcfa' : '#18181a' }}>
            {lb ? 'laserbrain: tracking' : 'laserbrain: off'}
          </button>
          <label style={{ fontSize: 13, color: '#3a3a36' }}>
            electrical load <span style={{ fontFamily: MONO, color: '#6b6b64' }}>{ge.toFixed(2)}</span>
            <input type="range" min="0.02" max="1" step="0.01" value={ge} onChange={e => setGe(parseFloat(e.target.value))} className="w-40 ml-2 align-middle" style={{ accentColor: '#18181a' }} />
          </label>
          {!lb && (
            <label style={{ fontSize: 13, color: '#3a3a36' }}>
              tune resonance <span style={{ fontFamily: MONO, color: '#6b6b64' }}>{manualF0.toFixed(2)}</span>
              <input type="range" min="0.3" max="2.3" step="0.01" value={manualF0} onChange={e => setManualF0(parseFloat(e.target.value))} className="w-40 ml-2 align-middle" style={{ accentColor: '#18181a' }} />
            </label>
          )}
        </div>
        <p className="text-center max-w-md mx-auto" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
          Turn laserbrain off and watch: as the dominant source drifts, a fixed harvester falls out of tune and the charge slows.
          Turn it on and the resonance follows the live spectrum — captured power stays high.
        </p>
      </section>

      <section className="space-y-2">
        <p style={LABEL}>// what the tracker does</p>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: '#3a3a36' }}>laserbrain reads the live ambient spectrum, retunes the harvester to the loudest source, and captures more of the vibration that would otherwise be lost.</p>
      </section>

      <section className="space-y-4">
        <h2 style={{ ...H, fontSize: 24 }}>what it is</h2>
        <p style={{ fontSize: 15, lineHeight: 1.65, margin: 0 }}>
          The ground carries many vibration sources at once — footsteps, traffic, machinery — and which one is loudest <strong>changes</strong>. A resonant harvester
          only captures well when its resonant frequency matches the source, so a fixed harvester is mistuned most of the time.
          <strong> laserbrain</strong> fixes that: a bank of probe oscillators reads the modeled ground, finds the dominant
          frequency in the <em>present</em>, and retunes the harvester to it — continuously, with no training and no memory.
          The free energy lever is coherence. Laserbrain tracks the live spectrum and tunes the harvester in real time. This is the lever. Out ≤ in. No over-unity. Just leverage.
        </p>
        <p style={{ fontSize: 15, lineHeight: 1.65, margin: 0 }}>
          Still the honest ledger: out ≤ in, efficiency under 100%, no charge without motion. Synchronicity here just means the
          harvester and the source moving in step — frequency match, nothing more. This <strong>simulates</strong> adaptive
          vibration harvesting — the same idea as <a href="/field/locus" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">locus</a>,
          with <a href="/field/laserbrain" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">laserbrain</a> doing the tuning. A model, not a built harvester.
        </p>
        <div style={PANEL}>
          <p style={{ ...LABEL, marginBottom: 6 }}>// prototype</p>
          <p style={{ fontSize: 13, color: '#3a3a36', lineHeight: 1.6, margin: 0 }}>Base-excited resonant harvester with a live probe-bank frequency tracker driving the resonance. Models adaptive harvesting; not an over-unity device.</p>
        </div>
      </section>
    </div>
  )
}
