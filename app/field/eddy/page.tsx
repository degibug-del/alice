'use client'
import { useEffect, useRef, useState } from 'react'

// the eddy — a dissipative structure, touchable. A scalar field on a grid is
// pushed by a convection velocity field whose roll amplitude scales with the
// flow you set; diffusion (mixing) always runs and always erases. Turn up the
// flow and rolls form — order climbs. Cut it and noise wins — order melts.
// Two meters carry the point: ORDER (an order parameter, rises and falls) and
// TOTAL ENTROPY EXPORTED (a monotone counter, never falls, and rises
// faster while order is held). A toy of Bénard convection, in the spirit of
// Prigogine and Schrödinger. Browser-only, deterministic per seed, keeps
// nothing. It models no emotion; it is a simulation, not a measurement.

const GX = 64 // cells across
const GY = 40 // cells down
const CELLS = GX * GY
const S = 384 // css px (square-ish; drawn to canvas aspect)
const CW = 480 // canvas px width
const CH = 300 // canvas px height
const ROLLS = 4 // number of convection rolls across the box
const DIFF = 0.14 // diffusion (mixing) coefficient — always on
const DT = 1.0

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

type Readout = { order: number; exported: number; rate: number }

export default function Eddy() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const field = useRef(new Float32Array(CELLS)) // the advected scalar, 0..1
  const next = useRef(new Float32Array(CELLS))
  const driveRef = useRef(0.55) // flow / throughput, 0..1 — read live inside the loop
  const pausedRef = useRef(false)
  const exportedRef = useRef(0) // total entropy exported — monotone
  const orderRef = useRef(0)
  const rateRef = useRef(0)
  const orderEl = useRef<HTMLDivElement | null>(null)
  const expEl = useRef<HTMLSpanElement | null>(null)
  const rateEl = useRef<HTMLSpanElement | null>(null)

  const [drive, setDrive] = useState(0.55)
  const [paused, setPaused] = useState(false)
  const [seed, setSeed] = useState(0)
  const [readout, setReadout] = useState<Readout>({ order: 0, exported: 0, rate: 0 })

  // precomputed roll target: the ordered pattern the flow pushes toward.
  // sinusoidal convection cells — the classic Bénard roll geometry.
  const target = useRef(new Float32Array(CELLS))
  useEffect(() => {
    const T = target.current
    for (let y = 0; y < GY; y++) {
      for (let x = 0; x < GX; x++) {
        const rx = Math.sin((Math.PI * ROLLS * (x + 0.5)) / GX)
        const ry = Math.sin((Math.PI * (y + 0.5)) / GY)
        T[y * GX + x] = 0.5 + 0.5 * rx * ry // 0..1 roll pattern
      }
    }
  }, [])

  useEffect(() => {
    driveRef.current = drive
  }, [drive])
  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    // seeded LCG — the only randomness in the instrument; same seed, same start
    let s = (0x9e3779b9 ^ Math.imul(seed + 1, 0x85ebca6b)) >>> 0
    const rand = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0
      return s / 4294967296
    }
    const A = field.current
    for (let i = 0; i < CELLS; i++) A[i] = rand() * 0.4 + 0.3 // start near uniform, faint noise
    exportedRef.current = 0
    orderRef.current = 0
    rateRef.current = 0
    setReadout({ order: 0, exported: 0, rate: 0 })

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = CW * dpr
    canvas.height = CH * dpr
    ctx.scale(dpr, dpr)

    const img = ctx.createImageData(GX, GY)
    const T = target.current

    // one small offscreen buffer, created once — the field is drawn at grid
    // resolution then scaled up, so we never allocate per frame.
    const tmp = document.createElement('canvas')
    tmp.width = GX
    tmp.height = GY
    const tctx = tmp.getContext('2d')

    let raf = 0
    let uiTick = 0
    const loop = () => {
      const drv = driveRef.current
      if (!pausedRef.current) {
        const F = field.current
        const N = next.current
        // one step: ordering pull toward the roll target (scaled by flow) +
        // diffusion that always mixes. diffusion is the entropy source.
        const pull = 0.12 * drv // ordering strength ∝ flow; zero flow → no ordering
        let mixWork = 0 // Σ squared local gradient smoothed away this step ~ entropy produced by mixing
        for (let y = 0; y < GY; y++) {
          for (let x = 0; x < GX; x++) {
            const i = y * GX + x
            const v = F[i]
            // 4-neighbour Laplacian (clamped edges = insulating walls)
            const l = F[i - (x > 0 ? 1 : 0)]
            const r = F[i + (x < GX - 1 ? 1 : 0)]
            const u = F[i - (y > 0 ? GX : 0)]
            const d = F[i + (y < GY - 1 ? GX : 0)]
            const lap = l + r + u + d - 4 * v
            // diffusion always runs; its magnitude is the mixing (entropy) work
            const dDiff = DIFF * lap
            mixWork += dDiff * dDiff
            // ordering: relax toward roll target, only when flow drives it
            const dOrder = pull * (T[i] - v)
            let nv = v + DT * (dDiff + dOrder)
            if (nv < 0) nv = 0
            else if (nv > 1) nv = 1
            N[i] = nv
          }
        }
        field.current = N
        next.current = F

        // ORDER: correlation of the field with the roll target, mapped to 0..1.
        // high when the pattern has locked into rolls; low when uniform/noisy.
        const G = field.current
        let sa = 0, st = 0
        for (let i = 0; i < CELLS; i++) { sa += G[i]; st += T[i] }
        const ma = sa / CELLS, mt = st / CELLS
        let cov = 0, va = 0, vt = 0
        for (let i = 0; i < CELLS; i++) {
          const da = G[i] - ma, dt = T[i] - mt
          cov += da * dt; va += da * da; vt += dt * dt
        }
        const denom = Math.sqrt(va * vt) || 1e-9
        const corr = cov / denom // -1..1
        const order = corr < 0 ? 0 : corr // structure vs disorder, 0..1
        orderRef.current = order

        // TOTAL ENTROPY EXPORTED: monotone. every step the mixing does work
        // (mixWork ≥ 0), and holding order against that mixing costs an extra
        // export proportional to flow × order. so the counter never falls,
        // and rises FASTER exactly when order is high and the flow is on.
        const mixTerm = 3.2 * mixWork // entropy from unavoidable mixing
        const holdTerm = 0.9 * drv * order // extra export spent to hold the pattern
        const dS = mixTerm + holdTerm + 0.02 * drv // + baseline throughput cost
        exportedRef.current += dS
        rateRef.current = dS
      }

      // draw the scalar field as a blue heatmap (deeper = higher)
      const data = img.data
      const G = field.current
      for (let i = 0; i < CELLS; i++) {
        const v = G[i]
        const a = Math.min(1, Math.max(0, v))
        // interpolate white → phronesis blue (#3a6fbe)
        data[i * 4] = Math.round(255 + (58 - 255) * a)
        data[i * 4 + 1] = Math.round(255 + (111 - 255) * a)
        data[i * 4 + 2] = Math.round(255 + (190 - 255) * a)
        data[i * 4 + 3] = 255
      }
      // stamp the grid-res field into the offscreen buffer, then scale it up
      // (putImageData ignores the context transform, so we route through drawImage)
      ctx.imageSmoothingEnabled = true
      if (tctx) {
        tctx.putImageData(img, 0, 0)
        ctx.clearRect(0, 0, CW, CH)
        ctx.drawImage(tmp, 0, 0, GX, GY, 0, 0, CW, CH)
      }

      // update the meter DOM cheaply (text nodes), and React state a few times/sec
      if (orderEl.current) orderEl.current.style.width = `${(orderRef.current * 100).toFixed(1)}%`
      if (expEl.current) expEl.current.textContent = exportedRef.current.toFixed(1)
      if (rateEl.current) rateEl.current.textContent = rateRef.current.toFixed(3)
      if (++uiTick % 12 === 0) {
        setReadout({ order: orderRef.current, exported: exportedRef.current, rate: rateRef.current })
      }

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [seed])

  // touch: dab energy in — nudge the field toward the local roll target, as if
  // you fed the flow there. no physics is bypassed; you only add drive locally.
  const dab = (cx: number, cy: number) => {
    const F = field.current
    const T = target.current
    const R = 4
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const x = cx + dx, y = cy + dy
        if (x < 0 || x >= GX || y < 0 || y >= GY) continue
        const d2 = dx * dx + dy * dy
        if (d2 > R * R) continue
        const w = 1 - Math.sqrt(d2) / R
        const i = y * GX + x
        F[i] += 0.5 * w * (T[i] - F[i])
      }
    }
  }

  const onCanvas = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const r = canvas.getBoundingClientRect()
    const cx = Math.floor(((e.clientX - r.left) / r.width) * GX)
    const cy = Math.floor(((e.clientY - r.top) / r.height) * GY)
    dab(cx, cy)
  }
  const onKey = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    dab(GX >> 1, GY >> 1)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · the eddy</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the eddy</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>
          A dissipative structure, touchable. Turn up the flow and the field organizes into rolls — a standing pattern.
          Cut the flow and the pattern melts back to noise. The order you see is held open by the throughput, and paid
          for in entropy the box exports the whole time.
        </p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <canvas
          ref={canvasRef}
          onClick={onCanvas}
          onKeyDown={onKey}
          tabIndex={0}
          aria-label="a convection field — raise the flow to form rolls, cut it to let them melt; click to feed the flow at a spot; Enter or Space feeds the center"
          style={{ width: '100%', maxWidth: S * 1.25, display: 'block', margin: '0 auto', cursor: 'crosshair', borderRadius: 8, background: '#fff', border: '1px solid rgba(24,24,26,0.1)', aspectRatio: `${CW} / ${CH}` }}
        />
        <p style={{ margin: 0, fontSize: 12.5, color: '#6b6b64' }}>
          drag the flow slider — watch rolls appear as it rises, melt as it drops. click the field to feed the flow at a spot.
        </p>

        <div className="space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            <span style={{ ...LABEL, fontSize: 10 }}>flow</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={drive}
              onChange={e => setDrive(parseFloat(e.target.value))}
              aria-label="flow, throughput driving the pattern, zero to one"
              style={{ flex: 1, minWidth: 160, accentColor: '#3a6fbe' }}
            />
            <span style={{ fontFamily: MONO, fontSize: 13, color: '#18181a', width: 44, textAlign: 'right' }}>{drive.toFixed(2)}</span>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: '#6b6b64' }}>flow 0 — the ordering term vanishes; only mixing runs, and the pattern relaxes to uniform.</p>
        </div>

        {/* ORDER meter — rises and falls with flow */}
        <div className="space-y-1.5">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <p style={LABEL}>// order — how locked into rolls the field is</p>
            <span style={{ fontFamily: MONO, fontSize: 13, color: '#18181a' }}>{readout.order.toFixed(2)}</span>
          </div>
          <div style={{ height: 10, borderRadius: 5, background: 'rgba(24,24,26,0.06)', overflow: 'hidden' }}>
            <div ref={orderEl} style={{ width: '0%', height: '100%', borderRadius: 5, background: '#3a6fbe' }} />
          </div>
          <p style={{ margin: 0, fontSize: 12, color: '#6b6b64' }}>0 disordered · 1 fully structured. it rises while flow runs, falls when you cut it.</p>
        </div>

        {/* TOTAL ENTROPY EXPORTED — monotone counter */}
        <div className="space-y-1.5">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
            <p style={LABEL}>// total entropy exported — never falls</p>
            <span style={{ fontFamily: MONO, fontSize: 15, color: '#18181a' }}>
              <span ref={expEl}>0.0</span>
              <span style={{ fontSize: 11, color: '#6b6b64' }}> {' '}·{' '} +<span ref={rateEl}>0.000</span>/step</span>
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: '#6b6b64' }}>
            this counter never falls. it climbs faster exactly when flow is high and order is being held — holding the pattern is the cost.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => setPaused(p => !p)}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            {paused ? 'resume' : 'pause'}
          </button>
          <button
            onClick={() => setSeed(v => v + 1)}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            reseed
          </button>
          <span style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64' }}>seed {seed} · same seed, same start — the flow is what differs</span>
        </div>
      </section>

      <section className="space-y-2">
        <p style={LABEL}>// the point</p>
        <p style={{ ...H, fontSize: 19, lineHeight: 1.5, margin: 0 }}>
          order appears only while energy flows through. cut the flow and it melts.
        </p>
        <p style={{ margin: 0, fontSize: 13.5, color: '#52524c', lineHeight: 1.65 }}>
          The order meter can rise — but only by pushing the total-entropy meter up faster. The pattern is rented from the
          flow, never owned. Watch the two together: every gain in order is bought, and the receipt is the counter that
          never falls.
        </p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// what this is</p>
        <p style={{ margin: 0 }}>
          A toy of a dissipative structure — order sustained by throughput, in the spirit of Prigogine&apos;s work on
          non-equilibrium thermodynamics (dissipative structures) and Schrödinger&apos;s <em>What Is Life?</em> (1944).
          Bénard convection is the classic real example: heat a fluid layer from below and, past a threshold, it self-organizes
          into rolls that persist only while the heat flows. This page makes that idiom touchable. It is a simulation, not a
          measurement, and it models no emotion. The second law is not violated here — the local order is bought with a larger
          global entropy increase, which the total-entropy meter is the ledger for.
        </p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// on the metaphor</p>
        <p style={{ margin: 0 }}>
          One reading treats love, and living order generally, as a class of bonding process — structure that a body or a bond
          holds open only while energy keeps flowing through it. That is a proposal, a metaphor made precise through established
          non-equilibrium thermodynamics and evolutionary biology, not a physical law about the emotion. Love does not violate
          the second law; there is no energy-of-emotion, no vibration or frequency at work, no consciousness ordering the universe.
          Displacement and ground state are terms from the framework&apos;s published papers — referenced here, not redefined; the
          dissipative-ground reading is a proposal.
        </p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// kin</p>
        <p style={{ margin: 0 }}>
          <a href="/papers/love-entropy" style={{ borderBottom: '1px solid #6b6b64' }}>love &amp; entropy</a> — order held open by throughput, written up ·{' '}
          <a href="/papers/coherence-and-irreducibility" style={{ borderBottom: '1px solid #6b6b64' }}>coherence &amp; irreducibility</a> — the settling of a whole
        </p>
      </section>
    </div>
  )
}
