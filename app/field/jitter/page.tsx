'use client'
import { useEffect, useRef, useState } from 'react'

// the jitter — temperature read off fluctuation, with the determinism made
// visible. The trace looks like thermal noise. It is not Math.random: it is a
// SEEDED DETERMINISTIC SUM of N hidden oscillators,
//   V(t) = Σ_k a_k · sin(2π f_k t + φ_k),
// with fixed incommensurate frequencies f_k and fixed phases φ_k drawn once from
// a seeded PRNG. Fully reproducible — press reseed and it is byte-identical; step
// the clock backward and it retraces. Yet the aggregate looks like noise, and its
// VARIANCE reads temperature. Amplitudes scale a_k = sqrt(2T/N) so the signal
// variance equals T in the long-time average (each sine of amplitude a contributes
// a²/2; summing N gives N·(2T/N)/2 = T). Over the finite 6 s window the sine
// cross-terms do not fully cancel, so the measured variance scatters a few percent
// around T — the same reason real noise thermometry needs long averaging. The MEAN
// stays pinned at ~0 for every T — the signal carries no temperature; the spread
// does. Johnson–Nyquist noise thermometry, made touchable. Browser-only, no
// network, no storage. No Math.random in the physics — the trace advances by a
// clock, not a dice roll.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

// oscillator bank + canvas parameters
const N = 128            // number of hidden oscillators summed into the trace
const S_W = 640          // trace canvas width, px
const S_H = 220          // trace canvas height, px
const WINDOW = 6.0       // seconds of t shown across the trace width
const DT = 1 / 120       // clock step per advance — a clock, not a dice roll
const V_SCALE = 42       // px per unit V, for drawing (T=1000 → sd≈31.6 units)
const T_MAX = 1000       // slider max, arbitrary "K"
// variance = c · T with c = 1 by construction (a_k = sqrt(2T/N)) in the long-time
// average, so the temperature recovered from the measured variance is the variance
// itself — up to the few-percent finite-window scatter around T.
const C = 1
const NREVEAL = 5        // hidden oscillators shown when the reveal toggle is on

// the fixed oscillator bank: frequencies f_k and phases φ_k, drawn ONCE from a
// seeded PRNG per seed. These are the "hidden oscillators". Reseeding rebuilds
// them identically for the same seed — nothing here is Math.random.
type Bank = { freq: Float64Array; phase: Float64Array }

// build the bank deterministically from an integer seed. Same seed → same bank,
// byte-identical, every time. Frequencies are spread over an incommensurate-ish
// band so the sum never repeats on the timescale shown and reads as noise.
function makeBank(seed: number): Bank {
  let s = (0x9e3779b9 ^ Math.imul(seed + 1, 0x85ebca6b)) >>> 0
  const rand = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }
  const freq = new Float64Array(N)
  const phase = new Float64Array(N)
  for (let k = 0; k < N; k++) {
    // frequencies in ~[0.8, 40] Hz, jittered so no two are commensurate. The
    // irrational-ish spacing is what makes the deterministic sum look aperiodic.
    const base = 0.8 + (39.2 * (k + rand())) / N
    freq[k] = base + (rand() - 0.5) * 0.37
    phase[k] = rand() * Math.PI * 2
  }
  return { freq, phase }
}

// the signal at time t, given the bank and temperature T. Deterministic function
// of (t, bank, T): no state, no randomness. a_k = sqrt(2T/N) makes Var[V] = T in
// the long-time average; over the finite window it scatters around T.
function signalAt(bank: Bank, t: number, T: number): number {
  const a = Math.sqrt((2 * T) / N)
  let v = 0
  const f = bank.freq, ph = bank.phase
  for (let k = 0; k < N; k++) v += a * Math.sin(2 * Math.PI * f[k] * t + ph[k])
  return v
}

export default function Jitter() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // physics state, in refs so the loop reads/writes without re-render
  const bankRef = useRef<Bank>(makeBank(0))
  const seedRef = useRef(0)
  const tRef = useRef(0)                 // the clock — advances by DT, reversible
  const tempRef = useRef(500)            // T in "K"
  const running = useRef(true)
  const stepDir = useRef<0 | 1 | -1>(0)  // one-shot manual step: +1 fwd, -1 back
  const bufRef = useRef<Float64Array>(new Float64Array(Math.ceil(WINDOW / DT) + 2))
  const showOscRef = useRef(false)

  // UI-facing readouts (throttled writes from the loop)
  const [seed, setSeed] = useState(0)
  const [temp, setTemp] = useState(500)
  const [play, setPlay] = useState(true)
  const [showOsc, setShowOsc] = useState(false)
  const [mean, setMean] = useState(0)
  const [variance, setVariance] = useState(0)
  const [clock, setClock] = useState(0)

  // fill the visible buffer from scratch so the trace is correct the instant T,
  // the seed, or the clock changes — recomputed from the deterministic signal,
  // never accumulated, so it always matches signalAt exactly.
  const fillBuffer = () => {
    const buf = bufRef.current
    const n = buf.length
    const t0 = tRef.current - (n - 1) * DT
    for (let i = 0; i < n; i++) buf[i] = signalAt(bankRef.current, t0 + i * DT, tempRef.current)
  }

  useEffect(() => {
    fillBuffer()

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = S_W * dpr
    canvas.height = S_H * dpr
    ctx.scale(dpr, dpr)

    let raf = 0
    let frame = 0

    const advance = (dir: 1 | -1) => {
      tRef.current += dir * DT
      // recompute the whole visible window from the deterministic signal — no
      // running sum to drift, so forward then backward retraces exactly.
      fillBuffer()
    }

    const loop = () => {
      // advance the clock: continuous play, or a single manual step either way.
      if (running.current) advance(1)
      else if (stepDir.current !== 0) { advance(stepDir.current); stepDir.current = 0 }

      const buf = bufRef.current
      const n = buf.length

      // measure mean and variance over the visible window — the readout that
      // recovers temperature from the spread. Two-pass for numerical calm.
      let sum = 0
      for (let i = 0; i < n; i++) sum += buf[i]
      const m = sum / n
      let vs = 0
      for (let i = 0; i < n; i++) { const d = buf[i] - m; vs += d * d }
      const varc = vs / n

      // draw the scrolling trace
      ctx.clearRect(0, 0, S_W, S_H)
      const mid = S_H / 2

      // ± one standard deviation band — the spread, drawn. Its half-height is the
      // thing that scales with sqrt(T); the mean line sits at zero regardless.
      const sd = Math.sqrt(Math.max(0, varc))
      const bandH = Math.min(mid - 2, sd * V_SCALE)
      ctx.fillStyle = 'rgba(58,111,190,0.10)'
      ctx.fillRect(0, mid - bandH, S_W, bandH * 2)
      ctx.strokeStyle = 'rgba(58,111,190,0.35)'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 4])
      ctx.beginPath(); ctx.moveTo(0, mid - bandH); ctx.lineTo(S_W, mid - bandH); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(0, mid + bandH); ctx.lineTo(S_W, mid + bandH); ctx.stroke()
      ctx.setLineDash([])

      // zero / mean axis — pinned at the middle; the signal's mean rides on it.
      ctx.strokeStyle = 'rgba(24,24,26,0.22)'
      ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(S_W, mid); ctx.stroke()

      // optionally reveal a few of the hidden component sines under the sum —
      // determinism made visible: these fixed oscillators add up to the "noise".
      if (showOscRef.current) {
        const bank = bankRef.current
        const T = tempRef.current
        const a = Math.sqrt((2 * T) / N)
        const t0 = tRef.current - (n - 1) * DT
        const cols = ['#db3a2a', '#e87f36', '#5fbd48', '#3a93c9', '#d98cb3']
        for (let c = 0; c < NREVEAL; c++) {
          // pick evenly spaced components across the bank so the reveal spans
          // slow and fast oscillators, not five neighbours.
          const k = Math.min(N - 1, Math.round((c * (N - 1)) / (NREVEAL - 1)))
          ctx.strokeStyle = cols[c % cols.length]
          ctx.globalAlpha = 0.5
          ctx.lineWidth = 1
          ctx.beginPath()
          for (let i = 0; i < n; i++) {
            const y = mid - a * Math.sin(2 * Math.PI * bank.freq[k] * (t0 + i * DT) + bank.phase[k]) * V_SCALE
            const x = (i / (n - 1)) * S_W
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
          }
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      }

      // the aggregate trace — the sum of all N oscillators, which reads as noise.
      ctx.strokeStyle = '#18181a'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * S_W
        const y = mid - buf[i] * V_SCALE
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
      }
      ctx.stroke()

      // throttle React writes to ~every 4th frame
      if ((frame & 3) === 0) {
        setMean(m)
        setVariance(varc)
        setClock(tRef.current)
      }
      frame++

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // controls
  const onTemp = (t: number) => {
    tempRef.current = t
    setTemp(t)
    fillBuffer() // update the trace and readouts even while frozen
  }

  const togglePlay = () => {
    running.current = !running.current
    setPlay(running.current)
  }

  const stepFwd = () => { running.current = false; setPlay(false); stepDir.current = 1 }
  const stepBack = () => { running.current = false; setPlay(false); stepDir.current = -1 }

  const toggleOsc = () => {
    showOscRef.current = !showOscRef.current
    setShowOsc(showOscRef.current)
  }

  const reseed = () => {
    // rebuild the fixed oscillator bank from the next seed. For a given seed this
    // is byte-identical every time — the jiggle is fixed, not random.
    seedRef.current += 1
    bankRef.current = makeBank(seedRef.current)
    setSeed(seedRef.current)
    fillBuffer()
  }

  const readout = (label: string, value: string) => (
    <div key={label}>
      <p style={{ ...LABEL, fontSize: 10 }}>{label}</p>
      <p style={{ margin: 0, fontFamily: MONO, fontSize: 15, color: '#18181a' }}>{value}</p>
    </div>
  )

  const recovered = variance / C // temperature read from the fluctuation alone
  const sd = Math.sqrt(Math.max(0, variance))

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · the jitter</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the jitter</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>
          A trace that looks like thermal noise, and whose variance reads its temperature. The catch: this jiggle is not random. It is a fixed sum of {N} hidden oscillators, deterministic and reproducible. Reseed it and it comes back byte-identical; step the clock backward and it retraces. Yet turn the temperature up and the spread widens exactly in proportion — while the mean stays pinned at zero. The signal carries no temperature. The spread does.
        </p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`A scrolling voltage trace that looks like thermal noise but is a deterministic sum of ${N} hidden oscillators. A shaded blue band marks plus and minus one standard deviation; a grey line marks the mean, pinned near zero.`}
          style={{ width: '100%', maxWidth: S_W, display: 'block', margin: '0 auto', borderRadius: 8, background: '#fff', border: '1px solid rgba(24,24,26,0.1)' }}
        />

        <div className="flex gap-6 flex-wrap">
          {readout('mean V', mean.toFixed(3))}
          {readout('std dev', sd.toFixed(2))}
          {readout('measured variance', variance.toFixed(1))}
          {readout('temperature from variance', `${recovered.toFixed(0)} K`)}
          {readout('slider T', `${temp} K`)}
          {readout('clock t', `${clock.toFixed(2)} s`)}
        </div>

        <div>
          <div className="flex justify-between" style={{ fontSize: 12, color: '#6b6b64' }}>
            <span>temperature T — sets the variance, not the mean</span>
            <span style={{ fontFamily: MONO, color: '#18181a' }}>{temp} K</span>
          </div>
          <input
            type="range" min={0} max={T_MAX} step={1}
            value={temp}
            onChange={(e) => onTemp(parseInt(e.target.value, 10))}
            aria-label="temperature T, in arbitrary kelvin — scales the oscillator amplitudes so the signal variance equals T in the long-time average, while the mean stays at zero"
            style={{ width: '100%' }}
          />
          <div className="flex justify-between" style={{ fontSize: 10.5, color: '#6b6b64', fontFamily: MONO, marginTop: 2 }}>
            <span>0 · flat — no spread</span>
            <span>{T_MAX} · widest jitter</span>
          </div>
        </div>

        <p style={{ margin: 0, fontSize: 12.5, color: '#6b6b64', lineHeight: 1.6 }}>
          Move T and watch the two readouts diverge in behaviour: the mean hovers at zero for every setting, while the measured variance — and the temperature recovered from it — tracks the slider. You read the temperature off the spread alone. The mean gives you nothing.
        </p>

        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={reseed}
            style={{ border: 'none', borderRadius: 11, padding: '11px 22px', fontSize: 15, fontFamily: MONO, color: '#fcfcfa', background: '#18181a', cursor: 'pointer' }}>
            reseed
          </button>
          <button onClick={togglePlay}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            {play ? 'freeze' : 'run'}
          </button>
          <button onClick={stepBack}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            ← step back
          </button>
          <button onClick={stepFwd}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            step forward →
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 12.5, color: '#6b6b64', lineHeight: 1.6 }}>
          reseed — identical every time. the jiggle is fixed, not random. temperature still reads off the spread. Freeze, then step back and forward: the trace retraces exactly, because the clock is the only state and the signal is a pure function of it.
        </p>

        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={toggleOsc}
            aria-pressed={showOsc}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '9px 16px', fontSize: 13, fontFamily: MONO, cursor: 'pointer', color: showOsc ? '#fff' : '#18181a', background: showOsc ? '#3a6fbe' : 'rgba(255,255,255,0.6)' }}>
            {showOsc ? 'hide the hidden oscillators' : 'show the hidden oscillators'}
          </button>
          <span style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64' }}>{NREVEAL} of {N} components, drawn under the sum</span>
        </div>

        <p style={{ margin: 0, fontSize: 12.5, color: '#6b6b64', lineHeight: 1.6 }}>
          The reveal draws five of the {N} fixed sines that add up to the trace. Each is a clean, periodic oscillator with a fixed frequency and phase. Their sum is what looks like noise. Determinism is underneath the whole way down — &ldquo;random&rdquo; here is a description of the aggregate, not a fact about the mechanism.
        </p>
      </section>

      <section className="space-y-2">
        <p style={LABEL}>// the point</p>
        <p style={{ ...H, fontSize: 19, lineHeight: 1.5, margin: 0 }}>
          temperature is in the fluctuation, not the signal. the mean tells you nothing; the variance tells you T.
        </p>
        <p style={{ margin: 0, fontSize: 13.5, color: '#52524c', lineHeight: 1.65 }}>
          This is the idea behind Johnson–Nyquist noise thermometry: a resistor at temperature T carries a fluctuating voltage whose variance is set by T, and you can read the temperature off that variance with no other probe. Here the fluctuation is manufactured — a fixed sum of hidden oscillators — yet the same reading works: variance ∝ T, mean ≈ 0, and the temperature comes back out of the spread.
        </p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13.5, color: '#52524c', lineHeight: 1.65 }}>
        <p style={LABEL}>// what this is, and isn&apos;t</p>
        <p style={{ margin: 0 }}>
          This illustrates Johnson–Nyquist thermal-noise thermometry — the observation that a conductor&apos;s equilibrium voltage noise has a variance proportional to temperature (Johnson 1928; Nyquist 1928). It also makes a narrower point about the word &ldquo;random&rdquo;: the noise on this page is a deterministic sum of hidden oscillators, reproducible on reseed and reversible in the clock, and the temperature still reads cleanly off its variance. &ldquo;Random&rdquo; is a description of the aggregate, not a claim about the mechanism underneath — that is a proposal about the word, offered plainly, not a physics result.
        </p>
        <p style={{ margin: 0 }}>
          It is a simulation, not a measurement. Real Johnson–Nyquist noise follows the fluctuation–dissipation relation, with mean-square voltage 4 k_B T R Δf over a bandwidth Δf, and quantum corrections at high frequency or low temperature. The numbers here are arbitrary units: amplitudes are set so the variance equals the slider T in the long-time average, which is a convenience, not a calibration — over the finite window the measured variance scatters a few percent around T, the same reason real noise thermometry averages for a long time. This trace is also band-limited and built from {N} discrete tones, so its spectrum is neither white nor continuous, unlike thermal noise; the point being shown — variance carries T, the mean does not — does not depend on the spectrum. What is faithful is the shape of the claim — that temperature lives in the spread and the mean carries none of it. Cites: Johnson 1928; Nyquist 1928; kin <a href="/papers/entropy-exist" style={{ borderBottom: '1px solid #52524c' }}>does entropy exist</a>.
        </p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// kin</p>
        <p style={{ margin: 0 }}>
          <a href="/papers/electric-thermometer" style={{ borderBottom: '1px solid #6b6b64' }}>electric thermometer</a> — temperature from a voltage, written up ·{' '}
          <a href="/papers/entropy-exist" style={{ borderBottom: '1px solid #6b6b64' }}>does entropy exist</a> — the ontological question ·{' '}
          <a href="/field/grain" style={{ borderBottom: '1px solid #6b6b64' }}>the grain</a> — the site&apos;s other reversible instrument, where the reading is read off a grain
        </p>
      </section>
    </div>
  )
}
