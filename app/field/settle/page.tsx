'use client'
import { useEffect, useRef, useState } from 'react'

// the settling — a displaced damped harmonic oscillator returning to its ground
// state. x'' + 2ζω₀x' + ω₀²x = 0. One number, the damping ratio ζ, sets the
// manner of return: ζ<1 under-damped rings, ζ=1 critical returns fastest with no
// overshoot, ζ>1 over-damped crawls back. A faint ghost holds the ζ=1 return for
// comparison. Semi-implicit integration with the damping term implicit,
// stable across the whole ζ range at this small ω₀·dt. Idealized, linear, clinically nothing.
// Runs in the browser; keeps nothing; no network.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

// canvas geometry
const N = 320        // history samples across the trace
const W0 = 0.09      // ω₀, small fixed natural frequency (rad/frame)
const DT = 1.0       // one frame per step
const AMP = 78       // pixels per unit displacement, clamped in the lane

// one implicit velocity-form step of x'' + 2ζω₀x' + ω₀²x = 0.
// v ← (v − dt·ω₀²·x) / (1 + 2ζω₀·dt); x ← x + dt·v. Stable here: the spring term
// is explicit but ω₀·dt=0.09 sits well inside the stability region, so it never rings up.
const step = (s: { x: number; v: number }, zeta: number) => {
  const vNew = (s.v - DT * W0 * W0 * s.x) / (1 + 2 * zeta * W0 * DT)
  s.v = vNew
  s.x = s.x + DT * vNew
}

type Regime = 'under-damped' | 'critical' | 'over-damped'
const regimeOf = (z: number): Regime => (z < 0.985 ? 'under-damped' : z > 1.015 ? 'over-damped' : 'critical')

export default function Settle() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [zui, setZui] = useState(0.3)
  const zeta = useRef(0.3)
  const jitter = useRef(false)
  const [jit, setJit] = useState(false)
  const kickRef = useRef<() => void>(() => {})

  const zEl = useRef<HTMLSpanElement | null>(null)
  const regEl = useRef<HTMLSpanElement | null>(null)
  const overEl = useRef<HTMLSpanElement | null>(null)
  const settleEl = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = 560, Hpx = 300
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = W * dpr
    canvas.height = Hpx * dpr
    ctx.scale(dpr, dpr)

    const CY = Hpx / 2
    const primary = { x: 0, v: 0 }
    const ghost = { x: 0, v: 0 }           // the ζ=1 reference return
    const hp = new Array<number>(N).fill(0)
    const hg = new Array<number>(N).fill(0)

    // settling-time tracking for the primary lane
    let settledFrames = 0                  // frames since |x| last exceeded the band
    let settleReport = -1                  // frozen settling time once inside the band and quiet
    const BAND = 0.02                      // within 2% of ground counts as settled

    kickRef.current = () => {
      const kick = (Math.random() < 0.5 ? -1 : 1) * 1.0
      primary.v += kick
      ghost.v += kick
      settledFrames = 0
      settleReport = -1
    }

    let raf = 0
    const loop = () => {
      const z = zeta.current

      if (jitter.current) {
        const n = (Math.random() - 0.5) * 0.012
        primary.v += n
        ghost.v += n
      }

      step(primary, z)
      step(ghost, 1.0)

      hp.push(primary.x); hp.shift()
      hg.push(ghost.x); hg.shift()

      // settling-time bookkeeping (band-based, jitter off)
      if (!jitter.current) {
        if (Math.abs(primary.x) > BAND) {
          settledFrames = 0
        } else {
          settledFrames++
          if (settleReport < 0 && settledFrames > 24) {
            // count back over the trace to the last band exit
            let t = 0
            for (let i = N - 1; i >= 0; i--) { if (Math.abs(hp[i]) > BAND) { t = N - 1 - i; break } }
            settleReport = t
          }
        }
      }

      // overshoot detection over the visible trace: any sign flip of a settling trace
      const overshot = detectOvershoot(hp)

      // paint
      ctx.clearRect(0, 0, W, Hpx)
      // ground line
      ctx.strokeStyle = 'rgba(24,24,26,0.16)'
      ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(0, CY); ctx.lineTo(W, CY); ctx.stroke()

      // ghost: the ζ=1 clean return, faint
      trace(ctx, hg, CY, W, 'rgba(92,106,74,0.28)', 1.5)
      // primary: the current ζ
      trace(ctx, hp, CY, W, '#c8102e', 2)

      if (zEl.current) zEl.current.textContent = z.toFixed(2)
      const reg = regimeOf(z)
      if (regEl.current) regEl.current.textContent = reg
      if (overEl.current) overEl.current.textContent = overshot ? 'present' : 'none'
      if (settleEl.current) {
        settleEl.current.textContent = jitter.current
          ? 'jittering'
          : settleReport >= 0 ? settleReport + ' frames' : '—'
      }

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  // detect whether the trace crosses ground (a sign flip away from the current sign) — overshoot.
  function detectOvershoot(h: number[]): boolean {
    let peak = 0, peakSign = 0
    for (let i = 0; i < N; i++) { if (Math.abs(h[i]) > Math.abs(peak)) { peak = h[i]; peakSign = Math.sign(h[i]) } }
    if (Math.abs(peak) < 0.05) return false
    for (let i = 0; i < N; i++) { if (Math.sign(h[i]) === -peakSign && Math.abs(h[i]) > 0.02) return true }
    return false
  }

  function trace(ctx: CanvasRenderingContext2D, h: number[], cy: number, w: number, color: string, lw: number) {
    ctx.strokeStyle = color
    ctx.lineWidth = lw
    ctx.beginPath()
    for (let i = 0; i < N; i++) {
      const x = (i / (N - 1)) * w
      const y = cy + Math.max(-cy + 6, Math.min(cy - 6, -h[i] * AMP))
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  const readout = (label: string, ref: React.RefObject<HTMLSpanElement | null>) => (
    <div>
      <p style={{ ...LABEL, fontSize: 10 }}>{label}</p>
      <p style={{ margin: 0, fontFamily: MONO, fontSize: 15, color: '#18181a' }}>
        <span ref={ref}>—</span>
      </p>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · the settling</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the settling</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>A displaced system returning to its ground state. Shove it; watch it come back. The manner of return is set by one number — the damping ratio ζ.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="A displacement trace settling back to a ground line; a faint green ghost holds the critically-damped return for comparison"
          style={{ width: '100%', maxWidth: 560, display: 'block', margin: '0 auto', borderRadius: 10 }}
        />

        <div className="flex gap-6 flex-wrap">
          {readout('ζ · damping ratio', zEl)}
          {readout('regime', regEl)}
          {readout('overshoot', overEl)}
          {readout('time to settle', settleEl)}
        </div>

        <div>
          <div className="flex justify-between" style={{ fontSize: 12, color: '#6b6b64' }}>
            <span>damping ratio ζ</span>
            <span style={{ fontFamily: MONO, color: '#18181a' }}>{zui.toFixed(2)}</span>
          </div>
          <input
            type="range" min="0.1" max="2.5" step="0.01" value={zui}
            onChange={(e) => { const v = parseFloat(e.target.value); setZui(v); zeta.current = v }}
            aria-label="damping ratio ζ, from 0.1 under-damped through 1 critical to 2.5 over-damped"
            style={{ width: '100%' }}
          />
          <div className="flex justify-between" style={{ fontSize: 10.5, color: '#6b6b64', fontFamily: MONO, marginTop: 2 }}>
            <span>0.1 · rings</span>
            <button
              onClick={() => { setZui(1); zeta.current = 1 }}
              style={{ border: 'none', background: 'none', padding: 0, cursor: 'pointer', color: '#5c6a4a', fontFamily: MONO, fontSize: 10.5, borderBottom: '1px solid #5c6a4a' }}
              aria-label="set ζ to 1, critical damping"
            >
              1 · critical
            </button>
            <span>2.5 · crawls</span>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={() => kickRef.current()}
            style={{ border: 'none', borderRadius: 11, padding: '11px 22px', fontSize: 15, fontFamily: MONO, color: '#fcfcfa', background: '#18181a', cursor: 'pointer' }}>
            shove →
          </button>
          <button onClick={() => { const v = !jit; setJit(v); jitter.current = v }}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: jit ? 'rgba(92,106,74,0.16)' : 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            {jit ? 'jitter on' : 'jitter off'}
          </button>
        </div>

        <p style={{ fontSize: 12, color: '#6b6b64', margin: 0, lineHeight: 1.6 }}>
          Red is the current ζ. The faint green ghost is the ζ=1 return, held for comparison — the fastest return to ground with no overshoot, the mark every other ζ falls short of.
        </p>
      </section>

      <section className="space-y-2">
        <p style={LABEL}>// the one number</p>
        <p style={{ ...H, fontSize: 19, lineHeight: 1.5, margin: 0 }}>under ζ=1 it overshoots and rings. at ζ=1 it returns fastest, clean. over ζ=1 it crawls back with no overshoot.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13.5, color: '#52524c', lineHeight: 1.65 }}>
        <p style={LABEL}>// what this is</p>
        <p style={{ margin: 0 }}>The settling is an idealized linear second-order system — a damped harmonic oscillator, x&apos;&apos; + 2ζω₀x&apos; + ω₀²x = 0. Displace it and it returns to ground, and the damping ratio ζ decides how. Critical damping, ζ=1, is the fastest return to ground without overshoot — a textbook result of classical mechanics. In the mass-spring form that is c = 2√(km): the exact damping where two decay rates meet. Real systems are messier — nonlinear, noisy, coupled. This is the clean skeleton, and it models nothing clinical. laserbrain runs on the same drift-then-return principle; this canvas is not the hub, only the bare mechanism drawn plainly.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// kin</p>
        <p style={{ margin: 0 }}>
          <a href="/papers/anxiety" style={{ borderBottom: '1px solid #6b6b64' }}>anxiety</a> — reversible displacement from a ground state; the return is what recovery looks like ·{' '}
          <a href="/sheet" style={{ borderBottom: '1px solid #6b6b64' }}>the sheet</a> — displacement ·{' '}
          <a href="/papers/coherence-and-irreducibility" style={{ borderBottom: '1px solid #6b6b64' }}>coherence &amp; irreducibility</a> — the settling ·{' '}
          <a href="/papers/stress-cloud" style={{ borderBottom: '1px solid #6b6b64' }}>stress cloud</a> and{' '}
          <a href="/field/sandpile" style={{ borderBottom: '1px solid #6b6b64' }}>the sandpile</a> — the load-and-discharge side of the same family
        </p>
      </section>
    </div>
  )
}
