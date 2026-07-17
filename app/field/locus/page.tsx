'use client'

import { useState, useRef, useEffect, useCallback } from 'react'

// locus — an energy oscillator. a field sits in a potential well; displace it
// and energy trades between motion (kinetic) and position (potential) as it
// swings, and damping carries it back to the ground state. an honest ledger:
// energy only rises when the drive does work, and only falls through damping.
// the total always balances — which is exactly why return is always possible,
// and why there's no free lunch.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const W = 360, VH = 200
const X0 = 20, X1 = 340, YTOP = 24, YFLOOR = 168
const XMIN = -2.6, XMAX = 2.6

export default function Locus() {
  const x = useRef(0.001)
  const v = useRef(0)
  const t = useRef(0)
  const [, setTick] = useState(0)
  const [k, setK] = useState(3)            // stiffness
  const [gamma, setGamma] = useState(0.25) // damping
  const [drive, setDrive] = useState(false)
  const [doubleWell, setDoubleWell] = useState(false)
  const [eMax, setEMax] = useState(4)

  // potential and force
  const V = useCallback((xx: number) =>
    doubleWell ? 0.6 * xx ** 4 - 1.4 * xx ** 2 + 0.82 : 0.5 * k * xx ** 2
  , [doubleWell, k])
  const F = useCallback((xx: number) =>
    doubleWell ? -(2.4 * xx ** 3 - 2.8 * xx) : -k * xx
  , [doubleWell, k])

  const displace = useCallback(() => { v.current += 3.2 }, [])
  const settle = useCallback(() => { v.current = 0; x.current = doubleWell ? -1.08 : 0 }, [doubleWell])

  useEffect(() => {
    let raf = 0, last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.03, (now - last) / 1000); last = now
      t.current += dt
      // F = restoring − damping + drive(work in)
      const fd = drive ? 2.6 * Math.sin(2.2 * t.current) : 0
      const a = F(x.current) - gamma * v.current + fd
      v.current += a * dt
      x.current += v.current * dt
      // keep it on stage
      if (x.current < XMIN) { x.current = XMIN; v.current = Math.abs(v.current) * 0.6 }
      if (x.current > XMAX) { x.current = XMAX; v.current = -Math.abs(v.current) * 0.6 }
      setTick(n => (n + 1) & 0xffff)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [F, gamma, drive])

  // scaling for the well curve
  const samples = 80
  let vmin = Infinity, vmax = -Infinity
  const pts: [number, number][] = []
  for (let i = 0; i <= samples; i++) {
    const xx = XMIN + (XMAX - XMIN) * (i / samples)
    const vv = V(xx)
    vmin = Math.min(vmin, vv); vmax = Math.max(vmax, vv)
    pts.push([xx, vv])
  }
  const sx = (xx: number) => X0 + (X1 - X0) * ((xx - XMIN) / (XMAX - XMIN))
  const sy = (vv: number) => YFLOOR - (YFLOOR - YTOP) * ((vv - vmin) / (vmax - vmin + 1e-6))
  const path = pts.map(([xx, vv], i) => `${i ? 'L' : 'M'}${sx(xx).toFixed(1)} ${sy(vv).toFixed(1)}`).join(' ')

  const ke = 0.5 * v.current ** 2
  const pe = V(x.current) - vmin            // above ground
  const total = ke + pe
  const ground = doubleWell ? Math.min(-1.08, -1.08) : 0
  const disp = Math.abs(x.current - ground)
  // auto-scale the energy meter
  if (total > eMax) setEMax(Math.ceil(total + 1))

  const px = sx(x.current), py = sy(V(x.current))
  const bar = (label: string, val: number, color: string) => (
    <div>
      <div className="flex justify-between text-xs mb-0.5" style={{ color: '#fbbf24' }}>
        <span>{label}</span><span className="font-mono">{val.toFixed(2)}</span>
      </div>
      <div className="h-2 rounded-full" style={{ background: '#2a1a05' }}>
        <div className="h-full rounded-full transition-[width] duration-75"
          style={{ width: `${Math.min(100, (val / eMax) * 100)}%`, background: color }} />
      </div>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-4">
      <header className="space-y-2">
        <p style={LABEL}>{'// instruments · locus'}</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>locus</h1>
        <p style={{ ...H, fontSize: 17, color: '#4a4a45' }}>An energy oscillator — displace it, and watch energy move and return.</p>
        {RULE}
      </header>

      <section className="space-y-4">
        <div className="rounded-lg overflow-hidden border-2 border-amber-200" style={{ background: '#140d02' }}>
          <svg viewBox={`0 0 ${W} ${VH}`} className="w-full select-none">
            <line x1={X0} y1={YFLOOR} x2={X1} y2={YFLOOR} stroke="#3a2a08" strokeWidth="1" />
            <path d={path} fill="none" stroke="#f59e0b" strokeWidth="2" opacity="0.7" />
            {/* ground markers */}
            <line x1={sx(ground)} y1={YTOP} x2={sx(ground)} y2={YFLOOR} stroke="#7c5a12" strokeWidth="1" strokeDasharray="2 4" opacity="0.5" />
            {/* the locus */}
            <circle cx={px} cy={py} r="18" fill="#f59e0b" opacity="0.18" />
            <circle cx={px} cy={py} r="8" fill="#fbbf24" />
            <text x={W / 2} y={16} textAnchor="middle" fontSize="10" fill="#fde68a" opacity="0.7">
              displacement {disp.toFixed(2)} · total energy {total.toFixed(2)}
            </text>
          </svg>
          <div className="px-4 pb-4 pt-2 space-y-2">
            {bar('kinetic — motion', ke, '#fbbf24')}
            {bar('potential — position', pe, '#b45309')}
            {bar('total', total, 'linear-gradient(90deg,#7c2d12,#f59e0b,#fde047)')}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={displace} className="px-5 py-2 rounded-lg font-bold border-2 border-amber-400 text-amber-700 hover:bg-amber-50">displace</button>
          <button onClick={settle} className="px-4 py-2 rounded-lg border-2 border-amber-200 text-amber-700 hover:bg-amber-50">return to ground</button>
          <button onClick={() => setDrive(d => !d)} className={`px-4 py-2 rounded-lg border-2 ${drive ? 'border-amber-500 bg-amber-500 text-white' : 'border-amber-200 text-amber-700 hover:bg-amber-50'}`}>
            {drive ? 'drive on (pumping work in)' : 'drive'}
          </button>
          <button onClick={() => setDoubleWell(d => !d)} className={`px-4 py-2 rounded-lg border-2 ${doubleWell ? 'border-amber-500 bg-amber-500 text-white' : 'border-amber-200 text-amber-700 hover:bg-amber-50'}`}>
            {doubleWell ? 'double well' : 'single well'}
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="text-sm">
            stiffness <span className="font-mono text-gray-500">{k.toFixed(1)}</span>
            <input type="range" min="0.5" max="6" step="0.1" value={k} onChange={e => setK(parseFloat(e.target.value))} className="w-full" disabled={doubleWell} />
          </label>
          <label className="text-sm">
            damping <span className="font-mono text-gray-500">{gamma.toFixed(2)}</span>
            <input type="range" min="0" max="1.2" step="0.01" value={gamma} onChange={e => setGamma(parseFloat(e.target.value))} className="w-full" />
          </label>
        </div>
      </section>

      <section className="space-y-4">
        <p style={LABEL}>{'// what it is'}</p>
        <p>
          A <strong>locus</strong> is a point held by a potential — a field with a ground state it wants to return to.
          Displace it and it oscillates: energy pours from <strong>position</strong> (potential) into <strong>motion</strong> (kinetic)
          and back, swing after swing. With <strong>damping</strong>, each swing loses a little to the surroundings and the
          locus settles home. With <strong>drive</strong>, you do work on it and the energy climbs.
        </p>
        <p>
          The ledger is the honest part. Total energy only rises when the drive puts work in, and only falls through
          damping. It never makes more than it's given. That balance is not a limitation — it's the same fact that
          guarantees a displaced system can always find its way back to ground. The math here is the engine under{' '}
          <a href="/field/redtooth" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">redtooth</a> and{' '}
          <a href="/sheet" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">the displacement framework</a>:
          a ground state, a distance from it, and the cost of the path back.
        </p>
        <div className="p-4 border-l-4 border-amber-500 pl-4 bg-[#fbfbf9]">
          <p className="text-sm">
            Prototype. A real, energy-conserving oscillator simulation — single or double well, with damping and drive.
            It models how energy moves; it does not create it.
          </p>
        </div>
      </section>
    </div>
  )
}
