'use client'
import { useCallback, useEffect, useRef, useState } from 'react'

// the criterion — signal detection on yourself. A near-threshold detection task:
// ~60 trials, half signal-present (order seeded), each a brief noise patch that
// sometimes hides a faint target. You answer YES / NO. Afterward two numbers,
// not one: d′ (sensitivity — how sharply you tell signal from noise) and c
// (criterion/bias — which way you lean when unsure). Signal detection theory
// (Green & Swets 1966; computed per Stanislaw & Todorov 1999). Deterministic per
// seed, browser-only, keeps nothing.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

// ── the task ─────────────────────────────────────────────────────────────────
const TRIALS = 60
const PATCH = 224 // px, the noise square
const SHOW_MS = 250 // patch on-screen time
const GAP_MS = 500 // inter-trial gap before the next patch
const NOISE_SD = 34 // grayscale spread of the noise (0..255)
const BASE = 128 // mid-gray background of the patch

// ── probit: inverse standard-normal CDF (Acklam's rational approximation) ──────
// Peter J. Acklam's algorithm. Relative error < 1.15e-9 across the full domain.
// Returns z such that Φ(z) = p, for 0 < p < 1.
function probit(p: number): number {
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239]
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1]
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416]
  const pLow = 0.02425
  const pHigh = 1 - pLow
  let q: number
  let r: number
  if (p < pLow) {
    q = Math.sqrt(-2 * Math.log(p))
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  }
  if (p <= pHigh) {
    q = p - 0.5
    r = q * q
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
  }
  q = Math.sqrt(-2 * Math.log(1 - p))
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
}

// seeded LCG — the trial sequence and noise are fully determined by this seed.
function makeRand(seed: number): () => number {
  let s = (0x9e3779b9 ^ Math.imul(seed + 1, 0x85ebca6b)) >>> 0
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }
}

// Box–Muller on the seeded stream → standard-normal draws for the noise field.
function makeGauss(rand: () => number): () => number {
  return () => {
    let u = rand()
    let v = rand()
    if (u < 1e-9) u = 1e-9
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
}

type Phase = 'idle' | 'patch' | 'gap' | 'answer' | 'done'
type Answer = 'yes' | 'no'
// per-trial record: was signal present, and did the user say yes
type Rec = { signal: boolean; said: Answer }

type Result = {
  hits: number; misses: number; fa: number; cr: number
  dPrime: number; c: number; hitRate: number; faRate: number
}

// Compute d′ and c per Stanislaw & Todorov (1999), with the Hautus (1995)
// log-linear correction so z stays finite at extreme rates (H=1 or FA=0).
function score(recs: Rec[]): Result {
  let hits = 0, misses = 0, fa = 0, cr = 0
  for (const r of recs) {
    if (r.signal) { if (r.said === 'yes') hits++; else misses++ }
    else { if (r.said === 'yes') fa++; else cr++ }
  }
  const sig = hits + misses // signal trials
  const noi = fa + cr // noise trials
  // log-linear correction: +0.5 to each response cell, +1 to each trial total
  const hitRate = (hits + 0.5) / (sig + 1)
  const faRate = (fa + 0.5) / (noi + 1)
  const zH = probit(hitRate)
  const zF = probit(faRate)
  const dPrime = zH - zF
  const c = -0.5 * (zH + zF)
  return { hits, misses, fa, cr, dPrime, c, hitRate, faRate }
}

// one-line plain glosses
function glossD(d: number): string {
  if (d < 0.5) return 'near chance — the target and the noise looked the same'
  if (d < 1) return 'weak discrimination'
  if (d < 1.6) return 'moderate discrimination'
  if (d < 2.4) return 'clear discrimination'
  return 'sharp — signal and noise pulled well apart'
}
function glossC(c: number): string {
  const m = Math.abs(c)
  if (m < 0.15) return 'roughly even — you didn’t lean either way'
  if (c > 0) return m < 0.5 ? 'you leaned toward “no” — cautious' : 'you leaned hard toward “no” — reluctant to call it'
  return m < 0.5 ? 'you leaned toward “yes” — quick to call it' : 'you leaned hard toward “yes” — liberal'
}

export default function Criterion() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rocRef = useRef<HTMLCanvasElement | null>(null)
  const recsRef = useRef<Rec[]>([])
  const seqRef = useRef<boolean[]>([]) // signal-present flag per trial, seeded
  const timerRef = useRef<number | null>(null)

  const [seed, setSeed] = useState(0)
  const [contrast, setContrast] = useState(26) // target increment (0..255 scale), pre-scaled by /255
  const [phase, setPhase] = useState<Phase>('idle')
  const [trial, setTrial] = useState(0) // index of the current/next trial
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [live, setLive] = useState({ hits: 0, fa: 0 }) // running tally shown mid-run

  const clearTimer = () => {
    if (timerRef.current !== null) { window.clearTimeout(timerRef.current); timerRef.current = null }
  }

  // Draw a seeded noise patch for a given trial; add the faint target on signal trials.
  const drawPatch = useCallback((trialIdx: number, signal: boolean) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    // a fresh seeded stream per trial → same seed reproduces the exact patches
    const rand = makeRand(seed * 100003 + trialIdx + 1)
    const gauss = makeGauss(rand)
    const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1)
    if (canvas.width !== PATCH * dpr) { canvas.width = PATCH * dpr; canvas.height = PATCH * dpr }
    const img = ctx.createImageData(PATCH * dpr, PATCH * dpr)
    const data = img.data
    // target: a soft gaussian blob near center, its peak = contrast increment
    const cx = PATCH * dpr * (0.35 + rand() * 0.3)
    const cy = PATCH * dpr * (0.35 + rand() * 0.3)
    const sigma = 9 * dpr
    const inc = signal ? contrast : 0
    for (let y = 0; y < PATCH * dpr; y++) {
      for (let x = 0; x < PATCH * dpr; x++) {
        let v = BASE + gauss() * NOISE_SD
        if (inc > 0) {
          const dx = x - cx, dy = y - cy
          v += inc * Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma))
        }
        const g = v < 0 ? 0 : v > 255 ? 255 : v
        const o = (y * PATCH * dpr + x) * 4
        data[o] = g; data[o + 1] = g; data[o + 2] = g; data[o + 3] = 255
      }
    }
    ctx.putImageData(img, 0, 0)
  }, [seed, contrast])

  // Blank the patch to a flat mid-gray during the gap / answer window.
  const drawBlank = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1)
    if (canvas.width !== PATCH * dpr) { canvas.width = PATCH * dpr; canvas.height = PATCH * dpr }
    ctx.fillStyle = `rgb(${BASE},${BASE},${BASE})`
    ctx.fillRect(0, 0, PATCH * dpr, PATCH * dpr)
  }, [])

  // Begin a run: build the seeded signal/noise order, reset tallies.
  const start = () => {
    clearTimer()
    const rand = makeRand(seed + 777)
    // exactly half signal, half noise, then Fisher–Yates shuffle on the seeded stream
    const seq: boolean[] = []
    for (let i = 0; i < TRIALS; i++) seq.push(i < TRIALS / 2)
    for (let i = seq.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      const t = seq[i]; seq[i] = seq[j]; seq[j] = t
    }
    seqRef.current = seq
    recsRef.current = []
    setResult(null)
    setLive({ hits: 0, fa: 0 })
    setTrial(0)
    setRunning(true)
    beginTrial(0, seq)
  }

  // Show trial n: flash the patch for SHOW_MS, then blank and wait for an answer.
  const beginTrial = (n: number, seq: boolean[]) => {
    if (n >= TRIALS) return
    setTrial(n)
    setPhase('patch')
    drawPatch(n, seq[n])
    clearTimer()
    timerRef.current = window.setTimeout(() => {
      drawBlank()
      setPhase('answer')
      timerRef.current = null
    }, SHOW_MS)
  }

  // Record an answer, advance after a short gap; finish on the last trial.
  const answer = useCallback((said: Answer) => {
    if (phase !== 'answer') return
    const seq = seqRef.current
    const n = recsRef.current.length
    if (n >= TRIALS) return
    const signal = seq[n]
    recsRef.current.push({ signal, said })
    if (signal && said === 'yes') setLive(l => ({ ...l, hits: l.hits + 1 }))
    if (!signal && said === 'yes') setLive(l => ({ ...l, fa: l.fa + 1 }))
    const next = n + 1
    setPhase('gap')
    drawBlank()
    clearTimer()
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      if (next >= TRIALS) {
        setPhase('done')
        setRunning(false)
        setResult(score(recsRef.current))
      } else {
        beginTrial(next, seq)
      }
    }, GAP_MS)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, drawBlank])

  // keyboard: Y / N (and arrows) answer; only while awaiting a response
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'answer') return
      const k = e.key.toLowerCase()
      if (k === 'y' || k === 'arrowright') { e.preventDefault(); answer('yes') }
      else if (k === 'n' || k === 'arrowleft') { e.preventDefault(); answer('no') }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, answer])

  // draw the flat patch once on mount / reseed so the canvas is never blank
  useEffect(() => {
    drawBlank()
  }, [drawBlank, seed])

  // clean up any pending timeout on unmount
  useEffect(() => () => clearTimer(), [])

  // ROC plot: the single (FA rate, hit rate) point on a unit square + chance line
  useEffect(() => {
    const canvas = rocRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1)
    const D = 200
    if (canvas.width !== D * dpr) { canvas.width = D * dpr; canvas.height = D * dpr }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const pad = 26
    const span = D - pad * 2
    const X = (x: number) => pad + x * span
    const Y = (y: number) => D - pad - y * span
    ctx.clearRect(0, 0, D, D)
    // frame
    ctx.strokeStyle = 'rgba(24,24,26,0.28)'
    ctx.lineWidth = 1
    ctx.strokeRect(X(0), Y(1), span, span)
    // chance diagonal
    ctx.strokeStyle = 'rgba(24,24,26,0.22)'
    ctx.setLineDash([4, 4])
    ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1), Y(1)); ctx.stroke()
    ctx.setLineDash([])
    // axis ticks
    ctx.fillStyle = '#6b6b64'
    ctx.font = `10px ${MONO}`
    ctx.fillText('0', X(0) - 4, Y(0) + 14)
    ctx.fillText('1', X(1) - 4, Y(0) + 14)
    ctx.fillText('1', X(0) - 14, Y(1) + 4)
    if (result) {
      ctx.fillStyle = '#db3a2a'
      ctx.beginPath()
      ctx.arc(X(result.faRate), Y(result.hitRate), 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(219,58,42,0.35)'
      ctx.setLineDash([3, 3])
      ctx.beginPath()
      ctx.moveTo(X(result.faRate), Y(0)); ctx.lineTo(X(result.faRate), Y(result.hitRate))
      ctx.lineTo(X(0), Y(result.hitRate))
      ctx.stroke()
      ctx.setLineDash([])
    }
  }, [result])

  const pct = ((contrast / 255) * 100).toFixed(1)
  const fmt = (n: number) => (n >= 0 ? '+' : '') + n.toFixed(2)

  const btn = (bg: string): React.CSSProperties => ({
    border: 'none', borderRadius: 11, padding: '13px 26px', fontSize: 16, fontFamily: MONO,
    color: '#fcfcfa', background: bg, cursor: 'pointer', minWidth: 96,
  })

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · the criterion</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the criterion</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>Signal detection, on yourself. A patch of noise flashes; sometimes a faint target hides inside it. You say yes or no, sixty times. Afterward, two numbers: how sharply you told signal from noise, and which way you leaned when unsure.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <canvas
          ref={canvasRef}
          aria-label="a flashing noise patch — say yes if a faint target was present, no if not"
          style={{ width: '100%', maxWidth: PATCH, display: 'block', margin: '0 auto', borderRadius: 8, background: `rgb(${BASE},${BASE},${BASE})`, border: '1px solid rgba(24,24,26,0.12)', imageRendering: 'pixelated' }}
        />

        <div aria-live="polite" style={{ textAlign: 'center', minHeight: 22, fontFamily: MONO, fontSize: 13, color: '#6b6b64' }}>
          {phase === 'idle' && 'set a difficulty, then start. watch the patch — a target may be inside.'}
          {phase === 'patch' && `trial ${trial + 1} / ${TRIALS} — watch`}
          {phase === 'gap' && `trial ${trial + 1} / ${TRIALS}`}
          {phase === 'answer' && `trial ${recsRef.current.length + 1} / ${TRIALS} — was a target present?`}
          {phase === 'done' && 'run complete — read the two numbers below.'}
        </div>

        {(phase === 'answer' || phase === 'gap' || phase === 'patch') && (
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => answer('no')} disabled={phase !== 'answer'}
              style={btn(phase === 'answer' ? '#2f4f8e' : '#9a9a90')}>no · N</button>
            <button onClick={() => answer('yes')} disabled={phase !== 'answer'}
              style={btn(phase === 'answer' ? '#18181a' : '#9a9a90')}>yes · Y</button>
          </div>
        )}

        {running && (
          <p style={{ margin: 0, textAlign: 'center', fontFamily: MONO, fontSize: 12, color: '#6b6b64' }}>
            said &ldquo;yes&rdquo; on {live.hits} signals · {live.fa} noise so far · keys: Y / N or ← / →
          </p>
        )}

        {!running && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="contrast" style={{ ...LABEL, display: 'block' }}>// difficulty — target contrast {pct}% (lower = harder)</label>
              <input id="contrast" type="range" min={8} max={60} step={1} value={contrast}
                onChange={e => setContrast(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#3a6fbe' }} />
              <p style={{ margin: 0, fontSize: 12.5, color: '#6b6b64' }}>aim for a level where you get roughly 70–85% right. too easy and d&prime; pins high; too hard and it collapses to guessing. screen brightness matters — turn it up, sit still.</p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <button onClick={start}
                style={{ border: 'none', borderRadius: 11, padding: '12px 24px', fontSize: 15, fontFamily: MONO, color: '#fcfcfa', background: '#18181a', cursor: 'pointer' }}>
                {result ? 'run again →' : 'start →'}
              </button>
              <button onClick={() => { setSeed(v => v + 1); setResult(null); setPhase('idle') }}
                style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '11px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
                reseed
              </button>
              <span style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64' }}>seed {seed} · same seed, same patches &amp; order</span>
            </div>
          </div>
        )}
      </section>

      {result && (
        <section style={{ ...PANEL, borderColor: 'rgba(58,111,190,0.3)' }} className="space-y-4">
          <p style={{ ...LABEL, color: '#3a6fbe' }}>// readout</p>

          <div className="flex gap-6 flex-wrap" style={{ fontFamily: MONO }}>
            <div><p style={{ ...LABEL, fontSize: 10 }}>trials</p><p style={{ margin: 0, fontSize: 15, color: '#18181a' }}>{TRIALS}</p></div>
            <div><p style={{ ...LABEL, fontSize: 10 }}>hits (H)</p><p style={{ margin: 0, fontSize: 15, color: '#18181a' }}>{result.hits} / {result.hits + result.misses}</p></div>
            <div><p style={{ ...LABEL, fontSize: 10 }}>false alarms (FA)</p><p style={{ margin: 0, fontSize: 15, color: '#18181a' }}>{result.fa} / {result.fa + result.cr}</p></div>
            <div><p style={{ ...LABEL, fontSize: 10 }}>correct rejections</p><p style={{ margin: 0, fontSize: 15, color: '#18181a' }}>{result.cr}</p></div>
          </div>

          <div className="flex flex-wrap gap-6" style={{ alignItems: 'flex-start' }}>
            <div className="space-y-3" style={{ flex: '1 1 240px', minWidth: 220 }}>
              <div>
                <p style={{ ...LABEL, fontSize: 10 }}>d&prime; — sensitivity</p>
                <p style={{ margin: 0, fontFamily: MONO, fontSize: 26, color: '#18181a' }}>{result.dPrime.toFixed(2)}</p>
                <p style={{ margin: '2px 0 0', fontSize: 13, color: '#52524c' }}>d&prime; {result.dPrime.toFixed(1)} — {glossD(result.dPrime)}</p>
              </div>
              <div>
                <p style={{ ...LABEL, fontSize: 10 }}>c — criterion / bias</p>
                <p style={{ margin: 0, fontFamily: MONO, fontSize: 26, color: '#18181a' }}>{fmt(result.c)}</p>
                <p style={{ margin: '2px 0 0', fontSize: 13, color: '#52524c' }}>c {fmt(result.c)} — {glossC(result.c)}</p>
              </div>
            </div>
            <div style={{ flex: '0 0 auto' }}>
              <p style={{ ...LABEL, fontSize: 10, marginBottom: 4 }}>// ROC point (FA, hit)</p>
              <canvas ref={rocRef} aria-label={`ROC unit square; your point sits at false-alarm rate ${result.faRate.toFixed(2)}, hit rate ${result.hitRate.toFixed(2)}, above the chance diagonal`}
                style={{ width: 200, height: 200, maxWidth: '100%', display: 'block', background: '#fff', borderRadius: 8 }} />
              <p style={{ margin: '4px 0 0', fontFamily: MONO, fontSize: 11, color: '#6b6b64' }}>x = FA {result.faRate.toFixed(2)} · y = hit {result.hitRate.toFixed(2)} · dashed = chance</p>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-2">
        <p style={LABEL}>// the point</p>
        <p style={{ ...H, fontSize: 19, lineHeight: 1.5, margin: 0 }}>Two numbers, not one.</p>
        <p style={{ margin: 0, fontSize: 14, color: '#52524c', lineHeight: 1.65 }}>d&prime; is how sharply you tell signal from noise. c is which way you lean when unsure — it is not error, it is a stance. c&nbsp;&gt;&nbsp;0 is cautious, biased toward &ldquo;no&rdquo;; c&nbsp;&lt;&nbsp;0 is liberal, biased toward &ldquo;yes.&rdquo; A cautious person and a sharp-eyed person are different measurements. You can raise one without touching the other.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// what this is</p>
        <p style={{ margin: 0 }}>This is signal detection theory — Green &amp; Swets (1966), computed per Stanislaw &amp; Todorov (1999): d&prime;&nbsp;=&nbsp;z(H)&nbsp;&minus;&nbsp;z(FA) and c&nbsp;=&nbsp;&minus;0.5·(z(H)&nbsp;+&nbsp;z(FA)), where z is the inverse standard-normal CDF (probit, via Acklam&apos;s approximation). Rates of 0 or 1 make z infinite, so the log-linear correction (Hautus 1995) adds 0.5 to hits and false alarms and 1 to the trial totals before forming the rates. It measures your sensitivity and bias on <em>this</em> task, <em>this</em> session — not a personality, not a diagnosis. Screen brightness and effort move the numbers.</p>
        <p style={{ margin: 0 }}>If something heavier is going on, <a href="/dangers" style={{ borderBottom: '1px solid #6b6b64' }}>/dangers</a>.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// kin</p>
        <p style={{ margin: 0 }}>
          <a href="/field/ceiling" style={{ borderBottom: '1px solid #6b6b64' }}>ceiling</a> — self-knowledge, marked honestly ·{' '}
          <a href="/papers/introspection-ceiling" style={{ borderBottom: '1px solid #6b6b64' }}>introspection-ceiling</a> — the limit, written up
        </p>
      </section>
    </div>
  )
}
