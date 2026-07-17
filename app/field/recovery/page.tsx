'use client'
import { useEffect, useRef, useState } from 'react'

// recovery time — critical slowing down, touchable. A ball in a 1D potential well
// under small continuous noise. The well is V(x) = ½·k·x²; the ball follows
// overdamped gradient descent, dx = −k·x·dt + σ·√dt·ξ (an Ornstein–Uhlenbeck
// process). The RESILIENCE slider is k: deep and steep (large k, fast return) down
// to shallow and near-flat (small k, slow return). As k → 0 the return rate falls,
// so after a poke the ball takes longer to settle, wanders wider, and each step
// predicts the next more. That triple — slow recovery, rising variance, rising
// lag-1 autocorrelation — is critical slowing down (Scheffer et al. 2009): a
// generic early-warning signal, real and imperfect. Deterministic per seed; the
// only randomness is a seeded LCG. Browser-only, keeps nothing, no network. Not a
// diagnosis, not a clinical instrument.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

// dynamics constants
const DT = 1.0            // one frame per step
const SIGMA = 0.010       // noise amplitude on the ball
const POKE = 0.9          // displacement injected by a poke (units of x, near the lane edge)
const BAND = 0.05         // "recovered" once |x| stays within this band of the bottom
const HOLD = 6            // consecutive in-band frames required to call it settled
const WINDOW = 200        // samples kept for variance / autocorrelation / the trace
const XMAX = 1.05         // clamp on |x| for drawing the ball in the well

// well geometry (left canvas)
const WV = 300, HV = 260
// trace geometry (right canvas)
const WT = 300, HT = 260

export default function Recovery() {
  const wellRef = useRef<HTMLCanvasElement | null>(null)
  const traceRef = useRef<HTMLCanvasElement | null>(null)

  const [kui, setKui] = useState(0.10)
  const k = useRef(0.10)
  const [seed, setSeed] = useState(0)
  const pokeRef = useRef<() => void>(() => {})

  const depthEl = useRef<HTMLSpanElement | null>(null)
  const recovEl = useRef<HTMLSpanElement | null>(null)
  const varEl = useRef<HTMLSpanElement | null>(null)
  const acEl = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    const well = wellRef.current
    const trace = traceRef.current
    if (!well || !trace) return
    const wc = well.getContext('2d')
    const tc = trace.getContext('2d')
    if (!wc || !tc) return

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    well.width = WV * dpr; well.height = HV * dpr; wc.scale(dpr, dpr)
    trace.width = WT * dpr; trace.height = HT * dpr; tc.scale(dpr, dpr)

    // seeded LCG — the only randomness in the instrument; same seed, same jostling
    let s = (0x9e3779b9 ^ Math.imul(seed + 1, 0x85ebca6b)) >>> 0
    const u = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }
    // box–muller for gaussian noise
    const gauss = () => {
      const a = Math.max(1e-9, u())
      const b = u()
      return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b)
    }

    let x = 0
    const hist = new Array<number>(WINDOW).fill(0)
    let recovering = false          // a poke is in flight, timing its return
    let sincePoke = 0               // frames since the current poke
    let inBand = 0                  // consecutive in-band frames
    let lastRecovery = -1           // frozen recovery time (frames) of the last poke

    pokeRef.current = () => {
      const dir = u() < 0.5 ? -1 : 1
      x = dir * POKE
      recovering = true
      sincePoke = 0
      inBand = 0
    }

    // running variance and lag-1 autocorrelation over the window
    const stats = () => {
      let m = 0
      for (let i = 0; i < WINDOW; i++) m += hist[i]
      m /= WINDOW
      let c0 = 0, c1 = 0
      for (let i = 0; i < WINDOW; i++) {
        const d = hist[i] - m
        c0 += d * d
        if (i > 0) c1 += d * (hist[i - 1] - m)
      }
      const variance = c0 / WINDOW
      const ac1 = c0 > 1e-9 ? c1 / c0 : 0
      return { variance, ac1 }
    }

    let raf = 0
    const loop = () => {
      const kk = k.current

      // one overdamped Langevin step: dx = −k·x·dt + σ·√dt·ξ
      x += -kk * x * DT + SIGMA * Math.sqrt(DT) * gauss()
      if (x > XMAX) x = XMAX
      if (x < -XMAX) x = -XMAX

      hist.push(x); hist.shift()

      // recovery-time bookkeeping — count frames from poke to sustained in-band
      if (recovering) {
        sincePoke++
        if (Math.abs(x) <= BAND) {
          inBand++
          if (inBand >= HOLD) { lastRecovery = sincePoke; recovering = false }
        } else {
          inBand = 0
        }
      }

      const { variance, ac1 } = stats()

      // ---- paint the well (left) ----
      wc.clearRect(0, 0, WV, HV)
      const cx = WV / 2
      const topPad = 28, botPad = 30
      // draw the parabola V(x)=½·k·x², scaled so a fixed reference depth fills the lane;
      // small k → a shallow, near-flat bowl; large k → a steep, deep bowl.
      const halfW = WV / 2 - 18
      const depthScale = (HV - topPad - botPad)
      const vAt = (xx: number) => 0.5 * kk * xx * xx           // potential value
      const vRef = 0.5 * 1.4 * 1.0                              // reference (k=1.4 at x=1) → full lane
      const yOfV = (v: number) => topPad + depthScale * (1 - Math.min(1, v / vRef))
      wc.strokeStyle = 'rgba(24,24,26,0.32)'
      wc.lineWidth = 2
      wc.beginPath()
      for (let px = -halfW; px <= halfW; px++) {
        const xx = (px / halfW) * XMAX
        const y = yOfV(vAt(xx))
        const sx = cx + px
        px === -halfW ? wc.moveTo(sx, y) : wc.lineTo(sx, y)
      }
      wc.stroke()
      // the bottom line (ground of the well)
      const yBottom = yOfV(0)
      wc.strokeStyle = 'rgba(24,24,26,0.12)'
      wc.lineWidth = 1
      wc.beginPath(); wc.moveTo(cx - halfW, yBottom); wc.lineTo(cx + halfW, yBottom); wc.stroke()
      // the recovery band around the bottom
      const yb1 = yOfV(vAt(BAND)), yb2 = yOfV(vAt(-BAND))
      wc.fillStyle = 'rgba(92,106,74,0.10)'
      const bandTop = Math.min(yb1, yb2)
      wc.fillRect(cx - halfW, bandTop, halfW * 2, yBottom - bandTop + 1)
      // the ball, sitting on the curve at its current x
      const bx = cx + (x / XMAX) * halfW
      const by = yOfV(vAt(x)) - 6
      wc.fillStyle = recovering ? '#c8102e' : '#3a6fbe'
      wc.beginPath(); wc.arc(bx, by, 6, 0, Math.PI * 2); wc.fill()

      // ---- paint the trace (right): position over time ----
      tc.clearRect(0, 0, WT, HT)
      const cyT = HT / 2
      tc.strokeStyle = 'rgba(24,24,26,0.16)'
      tc.lineWidth = 1
      tc.beginPath(); tc.moveTo(0, cyT); tc.lineTo(WT, cyT); tc.stroke()
      // band lines on the trace
      const ampT = (HT / 2 - 10)
      tc.strokeStyle = 'rgba(92,106,74,0.35)'
      tc.setLineDash([3, 4])
      const yBand = (BAND / XMAX) * ampT
      tc.beginPath(); tc.moveTo(0, cyT - yBand); tc.lineTo(WT, cyT - yBand); tc.stroke()
      tc.beginPath(); tc.moveTo(0, cyT + yBand); tc.lineTo(WT, cyT + yBand); tc.stroke()
      tc.setLineDash([])
      // the position trace
      tc.strokeStyle = '#3a6fbe'
      tc.lineWidth = 1.75
      tc.beginPath()
      for (let i = 0; i < WINDOW; i++) {
        const sx = (i / (WINDOW - 1)) * WT
        const yy = cyT - Math.max(-ampT, Math.min(ampT, (hist[i] / XMAX) * ampT))
        i === 0 ? tc.moveTo(sx, yy) : tc.lineTo(sx, yy)
      }
      tc.stroke()

      // ---- readouts ----
      if (depthEl.current) depthEl.current.textContent = kk.toFixed(2)
      if (recovEl.current) recovEl.current.textContent = lastRecovery >= 0 ? lastRecovery + ' frames' : '—'
      if (varEl.current) varEl.current.textContent = variance.toExponential(2)
      if (acEl.current) acEl.current.textContent = ac1.toFixed(3)

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [seed])

  const readout = (label: string, ref: React.RefObject<HTMLSpanElement | null>, suffix?: string) => (
    <div>
      <p style={{ ...LABEL, fontSize: 10 }}>{label}</p>
      <p style={{ margin: 0, fontFamily: MONO, fontSize: 15, color: '#18181a' }}>
        <span ref={ref}>—</span>{suffix ? <span style={{ fontSize: 12, color: '#6b6b64' }}>{suffix}</span> : null}
      </p>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · recovery time</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>recovery time</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>A ball in a valley, jostled by small noise. Poke it and watch it settle back. Flatten the valley with the resilience slider and the return slows — the plainest picture of critical slowing down.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
          <div>
            <p style={{ ...LABEL, fontSize: 10, textAlign: 'center', marginBottom: 6 }}>the well</p>
            <canvas
              ref={wellRef}
              role="img"
              aria-label="A ball resting in a parabolic potential well; the slider flattens the well from steep to near-flat. A green band marks the recovery zone around the bottom."
              style={{ width: '100%', maxWidth: WV, display: 'block', borderRadius: 8, background: '#fff', border: '1px solid rgba(24,24,26,0.1)' }}
            />
          </div>
          <div>
            <p style={{ ...LABEL, fontSize: 10, textAlign: 'center', marginBottom: 6 }}>position over time</p>
            <canvas
              ref={traceRef}
              role="img"
              aria-label="A trace of the ball's position over time; dashed green lines mark the recovery band around the bottom."
              style={{ width: '100%', maxWidth: WT, display: 'block', borderRadius: 8, background: '#fff', border: '1px solid rgba(24,24,26,0.1)' }}
            />
          </div>
        </div>

        <div className="flex gap-6 flex-wrap">
          {readout('well depth · k', depthEl)}
          {readout('last recovery', recovEl)}
          {readout('variance', varEl)}
          {readout('lag-1 autocorr', acEl)}
        </div>

        <div>
          <div className="flex justify-between" style={{ fontSize: 12, color: '#6b6b64' }}>
            <span>resilience — well depth k</span>
            <span style={{ fontFamily: MONO, color: '#18181a' }}>{kui.toFixed(2)}</span>
          </div>
          <input
            type="range" min="0.01" max="0.40" step="0.005" value={kui}
            onChange={(e) => { const v = parseFloat(e.target.value); setKui(v); k.current = v }}
            aria-label="resilience — well depth k, from 0.01 near-flat and slow through 0.40 steep and fast"
            style={{ width: '100%' }}
          />
          <div className="flex justify-between" style={{ fontSize: 10.5, color: '#6b6b64', fontFamily: MONO, marginTop: 2 }}>
            <span>0.01 · shallow, slow</span>
            <span>0.40 · deep, fast</span>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={() => pokeRef.current()}
            style={{ border: 'none', borderRadius: 11, padding: '11px 22px', fontSize: 15, fontFamily: MONO, color: '#fcfcfa', background: '#18181a', cursor: 'pointer' }}>
            poke →
          </button>
          <button onClick={() => setSeed(v => v + 1)}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            reseed
          </button>
          <span style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64' }}>seed {seed} · same seed, same jostling</span>
        </div>

        <p style={{ fontSize: 12, color: '#6b6b64', margin: 0, lineHeight: 1.6 }}>
          Red ball is recovering from a poke; blue is settled and only jostling. Slide toward shallow and poke again — the recovery time grows, the trace widens, the autocorrelation climbs.
        </p>
      </section>

      <section className="space-y-2">
        <p style={LABEL}>// what to notice</p>
        <p style={{ ...H, fontSize: 19, lineHeight: 1.5, margin: 0 }}>flatten the valley and the ball takes longer to settle — and wanders wider, and each moment predicts the next more. slow recovery, rising variance, rising autocorrelation: the signs a basin is getting shallow. a thing to notice by, not a diagnosis.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13.5, color: '#52524c', lineHeight: 1.65 }}>
        <p style={LABEL}>// what this is</p>
        <p style={{ margin: 0 }}>This is critical slowing down: as a system&apos;s basin flattens, its return rate falls, so recovery after a disturbance lengthens and noise-driven fluctuations grow slower and wider. Scheffer et al. (2009) collect it as a generic early-warning signal — one that shows up ahead of tipping points across ecosystems, climate records, and other dynamical systems. Critical slowing down itself is established. Reading resilience from the wobble this way is the proposal, and it is real but imperfect: the same signs have ordinary causes, false alarms and missed warnings both happen, and the ball here is an idealized linear model, not any particular system. It measures a tendency, not an outcome; it is not a prediction. This is not therapy and not a diagnosis — a way to notice by, nothing clinical. <a href="/dangers" style={{ borderBottom: '1px solid #6b6b64' }}>where this misleads</a>.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// kin</p>
        <p style={{ margin: 0 }}>
          <a href="/papers/recovery-time" style={{ borderBottom: '1px solid #6b6b64' }}>recovery-time</a> — the same early-warning signal, written up ·{' '}
          <a href="/field/settle" style={{ borderBottom: '1px solid #6b6b64' }}>the settling</a> — displacement and return, with the manner of return set by one number
        </p>
      </section>
    </div>
  )
}
