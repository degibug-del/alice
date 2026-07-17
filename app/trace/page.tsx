'use client'

import { useEffect, useRef, useState } from 'react'

// trace — a fascial-awareness practice. follow the line slow and smooth.
// it reads your steadiness (deviation + pace) as groundedness, and tunes your
// bar (same signature the bar calibrates from). attention to the movement is
// the awareness. mobility + awareness are the real claims; not strength.

const VBW = 600, VBH = 300, N = 120
const KEY = 'phronesis_signature'
const D = 'M40 150 C 130 70, 230 70, 300 150 S 470 230, 560 150'

export default function Trace() {
  const wrap = useRef<HTMLDivElement | null>(null)
  const guide = useRef<SVGPathElement | null>(null)
  const prog = useRef<SVGPathElement | null>(null)
  const samples = useRef<[number, number][]>([])
  const total = useRef(0)
  const maxIdx = useRef(0)
  const devs = useRef<number[]>([])
  const speeds = useRef<number[]>([])
  const last = useRef<{ x: number; y: number; t: number } | null>(null)
  const [trail, setTrail] = useState<string>('')
  const trailPts = useRef<[number, number][]>([])
  const [phase, setPhase] = useState<'idle' | 'tracing' | 'done'>('idle')
  const [read, setRead] = useState('')
  const [pct, setPct] = useState(0)

  useEffect(() => {
    const p = guide.current
    if (!p) return
    const len = p.getTotalLength(); total.current = len
    const s: [number, number][] = []
    for (let i = 0; i <= N; i++) { const pt = p.getPointAtLength((len * i) / N); s.push([pt.x, pt.y]) }
    samples.current = s
    if (prog.current) { prog.current.style.strokeDasharray = `${len}`; prog.current.style.strokeDashoffset = `${len}` }
  }, [])

  const toVB = (cx: number, cy: number) => {
    const r = wrap.current!.getBoundingClientRect()
    return [((cx - r.left) / r.width) * VBW, ((cy - r.top) / r.height) * VBH] as [number, number]
  }

  const reset = () => {
    maxIdx.current = 0; devs.current = []; speeds.current = []; last.current = null; trailPts.current = []
    setTrail(''); setPct(0); setRead('')
    if (prog.current) prog.current.style.strokeDashoffset = `${total.current}`
  }

  const onDown = (e: React.PointerEvent) => {
    reset(); setPhase('tracing')
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }

  const onMove = (e: React.PointerEvent) => {
    if (phase !== 'tracing') return
    const [x, y] = toVB(e.clientX, e.clientY)
    const t = performance.now()
    // nearest sample → deviation + progress
    let best = 1e9, bi = 0
    const s = samples.current
    for (let i = 0; i < s.length; i++) { const d = Math.hypot(x - s[i][0], y - s[i][1]); if (d < best) { best = d; bi = i } }
    devs.current.push(best)
    if (bi > maxIdx.current) maxIdx.current = bi
    if (last.current) { const dt = Math.max(8, t - last.current.t); speeds.current.push(Math.hypot(x - last.current.x, y - last.current.y) / dt) }
    last.current = { x, y, t }
    trailPts.current.push([x, y])
    setTrail(trailPts.current.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '))
    const frac = maxIdx.current / N
    setPct(Math.round(frac * 100))
    if (prog.current) prog.current.style.strokeDashoffset = `${total.current * (1 - frac)}`
    if (frac > 0.97) finish()
  }

  const finish = () => {
    if (phase === 'done') return
    setPhase('done')
    const dv = devs.current
    const avgDev = dv.length ? dv.reduce((a, b) => a + b, 0) / dv.length : 99
    const sp = speeds.current
    const meanSp = sp.length ? sp.reduce((a, b) => a + b, 0) / sp.length : 0.3
    const steady = Math.max(0, Math.min(1, 1 - avgDev / 42))     // on the line, smooth = grounded
    const pace = Math.max(0, Math.min(1, meanSp / 1.2))
    setRead(steady > 0.66 ? 'grounded' : steady > 0.42 ? 'steady' : 'settling')
    try { localStorage.setItem(KEY, JSON.stringify({ pace: +pace.toFixed(3), steady: +steady.toFixed(3) })) } catch { /* private */ }
  }

  const onUp = () => { if (phase === 'tracing') finish() }

  return (
    <div className="max-w-2xl mx-auto py-10 px-2 space-y-6 text-center" style={{ color: '#18181a' }}>
      <header className="space-y-1">
        <p style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64' }}>// trace · fascial awareness</p>
        <h1 style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontSize: 34, fontWeight: 400 }}>follow</h1>
      </header>

      <div
        ref={wrap}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        style={{
          position: 'relative', borderRadius: 18, padding: 8, touchAction: 'none', cursor: 'crosshair',
          background: 'rgba(255,255,255,0.4)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
          border: '1px solid rgba(255,255,255,0.65)', boxShadow: '0 8px 40px rgba(24,24,26,0.08)',
        }}
      >
        <svg viewBox={`0 0 ${VBW} ${VBH}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
          <path ref={guide} d={D} fill="none" stroke="#d8d8d2" strokeWidth={4} strokeLinecap="round" />
          <path ref={prog} d={D} fill="none" stroke="url(#rb)" strokeWidth={4} strokeLinecap="round" />
          {trail && <polyline points={trail} fill="none" stroke="#18181a" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.35} />}
          <defs>
            <linearGradient id="rb" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#db3a2a" /><stop offset="25%" stopColor="#f3c03e" /><stop offset="55%" stopColor="#5fbd48" /><stop offset="80%" stopColor="#3a6fbe" /><stop offset="100%" stopColor="#d98cb3" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div style={{ minHeight: 28 }}>
        {phase === 'idle' && <p style={{ color: '#6b6b64', fontSize: 14 }}>press at the left end and trace to the right</p>}
        {phase === 'tracing' && <p style={{ color: '#6b6b64', fontSize: 14 }}>{pct}%</p>}
        {phase === 'done' && (
          <div className="space-y-2">
            <p style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontSize: 22 }}>{read}</p>
            <p style={{ color: '#6b6b64', fontSize: 13 }}>the result is saved in this browser as a pace + steadiness signature. grounded = near your ground state.</p>
            <button onClick={() => { setPhase('idle'); reset() }} style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#6b6b64', background: 'transparent', border: 'none', cursor: 'pointer' }}>↻ again</button>
          </div>
        )}
      </div>

      <p style={{ fontSize: 12, color: '#6b6b64' }}>mobility and attention, not strength. the score reads how steadily and smoothly you follow the line, and reports that as groundedness.</p>
    </div>
  )
}
