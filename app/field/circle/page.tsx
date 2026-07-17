'use client'
import { useEffect, useRef, useState } from 'react'

// the logic of the circle — a coupled-oscillator field (laserbrain's next substrate).
// N rotators on the unit circle, each at its own pace; mean-field Kuramoto coupling.
// raise K and the turns lock into one wave; the red arm is the order parameter r —
// coherence, the moiré of the council. present-only, untrained: it finds rhythm, not
// facts. runs entirely in the browser; keeps nothing.

const N = 28
const TAU = Math.PI * 2
const CX = 160, CY = 160, R = 120

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.38)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, boxShadow: '0 8px 40px rgba(24,24,26,0.06)', padding: '18px 20px' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

export default function Circle() {
  const [Kui, setKui] = useState(0.8)
  const [r, setR] = useState(0)
  const [word, setWord] = useState('scattered')
  const K = useRef(0.8)
  const phase = useRef<number[]>([])
  const freq = useRef<number[]>([])
  const kick = useRef(0)
  const dots = useRef<(SVGCircleElement | null)[]>([])
  const arm = useRef<SVGLineElement | null>(null)
  const tip = useRef<SVGCircleElement | null>(null)

  useEffect(() => {
    const ph: number[] = [], fr: number[] = []
    for (let i = 0; i < N; i++) { ph.push(Math.random() * TAU); fr.push(0.5 + (i / (N - 1) - 0.5) * 1.4) }
    phase.current = ph; freq.current = fr
    let raf = 0, last = performance.now(), tick = 0
    const loop = (now: number) => {
      let dt = (now - last) / 1000; last = now; dt = Math.min(0.05, dt)
      const p = phase.current, f = freq.current
      let re = 0, im = 0
      for (let i = 0; i < N; i++) { re += Math.cos(p[i]); im += Math.sin(p[i]) }
      re /= N; im /= N
      const rr = Math.hypot(re, im), psi = Math.atan2(im, re)
      const k = K.current + kick.current
      for (let i = 0; i < N; i++) p[i] += (f[i] + k * rr * Math.sin(psi - p[i])) * dt * 3
      kick.current *= 0.95
      for (let i = 0; i < N; i++) {
        const d = dots.current[i]; if (!d) continue
        d.setAttribute('cx', (CX + R * Math.cos(p[i])).toFixed(1))
        d.setAttribute('cy', (CY - R * Math.sin(p[i])).toFixed(1))
      }
      const mx = CX + R * re, my = CY - R * im
      if (arm.current) { arm.current.setAttribute('x2', mx.toFixed(1)); arm.current.setAttribute('y2', my.toFixed(1)) }
      if (tip.current) { tip.current.setAttribute('cx', mx.toFixed(1)); tip.current.setAttribute('cy', my.toFixed(1)) }
      if (++tick % 6 === 0) {
        setR(+rr.toFixed(2))
        setWord(rr < 0.25 ? 'scattered' : rr < 0.55 ? 'gathering' : rr < 0.82 ? 'coupling' : 'one wave')
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const feed = (text: string) => {
    const e = Math.min(1, text.length * 0.05)
    const p = phase.current
    for (let i = 0; i < N; i++) p[i] += (Math.random() - 0.5) * e * 2.2
    kick.current = Math.min(2.5, kick.current + e)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8" style={{ color: '#3a3a36' }}>
      <header className="space-y-3">
        <p style={LABEL}>// laserbrain · the next engine</p>
        <h1 style={{ ...H, fontSize: 38, lineHeight: 1.05 }}>the logic of the circle</h1>
        <p style={{ color: '#52524c', fontSize: 16 }}>a coupled-oscillator field. {N} turns on the circle, each at its own pace. raise the coupling and they lock into one — the red arm is the coherence. present-only, untrained: it finds rhythm, not facts. a prototype.</p>
        <p style={{ color: '#52524c', fontSize: 15, marginTop: 8 }}>to consume any specific circle, apply circular logic. that is the role of phronesis in 2026.</p>
        {RULE}
      </header>

      <section style={PANEL}>
        <svg viewBox="0 0 320 320" style={{ width: '100%', maxWidth: 360, display: 'block', margin: '0 auto' }} role="img" aria-label="coupled oscillators on the unit circle, with a coherence arm">
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(24,24,26,0.12)" strokeWidth="1" />
          <line ref={arm} x1={CX} y1={CY} x2={CX} y2={CY} stroke="#db3a2a" strokeWidth="2.5" opacity="0.85" />
          {Array.from({ length: N }).map((_, i) => (
            <circle key={i} ref={(el) => { dots.current[i] = el }} cx={CX} cy={CY} r="5" fill="#3a6fbe" opacity="0.7" />
          ))}
          <circle ref={tip} cx={CX} cy={CY} r="6" fill="#db3a2a" />
          <circle cx={CX} cy={CY} r="3" fill="rgba(24,24,26,0.45)" />
        </svg>
        <div className="space-y-3" style={{ marginTop: 10 }}>
          <div>
            <div className="flex justify-between" style={{ fontSize: 12, color: '#6b6b64' }}><span>coupling K</span><span style={{ fontFamily: 'var(--font-mono), monospace' }}>{Kui.toFixed(2)}</span></div>
            <input type="range" min="0" max="4" step="0.01" value={Kui} onChange={(e) => { const v = parseFloat(e.target.value); setKui(v); K.current = v }} style={{ width: '100%' }} aria-label="coupling strength" />
          </div>
          <p style={{ fontSize: 13, color: '#6b6b64', margin: 0 }}>coherence <span style={{ fontFamily: 'var(--font-mono), monospace', color: '#18181a' }}>r = {r.toFixed(2)}</span> · <span style={{ ...H, fontSize: 18 }}>{word}</span></p>
          <input onChange={(e) => feed(e.target.value)} placeholder="feed it — words kick the field, then it settles back" aria-label="feed the field" style={{ width: '100%', padding: '8px 12px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.12)', background: 'rgba(255,255,255,0.6)', fontSize: 14, color: '#18181a', outline: 'none' }} />
        </div>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// what this is, and isn&apos;t</p>
        <p style={{ margin: 0 }}>A mean-field Kuramoto model — {N} phase oscillators, one coupling constant K, and the red arm is the order parameter r (Kuramoto, 1975). It is a rhythm-finding prototype, not a trained model: it stores nothing, learns nothing, and the words it prints (scattered, gathering, coupling, one wave) are thresholds on r, not judgments. Runs entirely in the browser; keeps nothing.</p>
      </section>
    </div>
  )
}
