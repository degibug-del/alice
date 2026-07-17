'use client'
import { useEffect, useRef, useState } from 'react'

// the grain — a reversible gas on a lattice, drawn to show two mainstream points.
// N non-interacting particles on an L×L grid; integer positions, velocity ±1 per
// axis; specular reflection at the walls. No particle–particle interaction, so
// the dynamics are an exact integer bijection — no floating drift, reversible to
// the site. Start clustered in a corner; run and they fill the box. The displayed
// entropy is the Shannon entropy of the occupancy over cells of side = grain,
// normalized 0..1. Move the grain slider (sim frozen) and the number changes with
// the microstate untouched: entropy is read off your chosen grain. Press reverse
// (flip every velocity) and the gas retraces and re-clusters. Browser-only,
// integer-exact, keeps nothing, no network.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

// lattice + gas parameters
const L = 48 // box side, in lattice sites (0..L-1)
const NP = 500 // particles
const S = 384 // canvas px
const CORNER = 6 // start cluster side, in sites — low coarse-grained entropy
const SITE = S / L // px per lattice site

// grain choices: divisors-ish of L so cells tile cleanly, spanning finest→coarsest.
// grain = 1 → one site per cell (≈ one particle each): entropy stays near-flat.
// grain = L → a single cell: entropy is exactly 0, always.
const GRAINS = [1, 2, 3, 4, 6, 8, 12, 16, 24, 48]

// one exact step of the billiard on a line of sites {0..L-1}, velocity v ∈ {-1,+1}.
// specular half-wall reflection: the wall sits half a site past each edge, so a
// particle reaching site 0 heading out reflects to site 0 heading in. This map is
// a bijection on {0..L-1}×{-1,+1} and satisfies the Loschmidt reverse identity for
// all step counts — brute-force verified over the whole state space. Integer only.
function reflect(p: number, v: number): [number, number] {
  const np = p + v
  if (np === -1) return [0, 1]
  if (np === L) return [L - 1, -1]
  return [np, v]
}

// normalized Shannon entropy of the occupancy over cells of side `grain`.
// H = -Σ p log p over occupied cells, divided by log(cell count) → 0..1.
// Reads the SAME px/py/vx arrays; changing grain alone changes this number.
function entropyAt(px: Int32Array, py: Int32Array, grain: number): number {
  const nc = Math.ceil(L / grain)
  const total = nc * nc
  if (total <= 1) return 0 // one cell → occupancy is certain → entropy 0
  const count = new Float64Array(total)
  for (let i = 0; i < NP; i++) {
    const cx = (px[i] / grain) | 0
    const cy = (py[i] / grain) | 0
    count[cy * nc + cx]++
  }
  let h = 0
  for (let k = 0; k < total; k++) {
    if (count[k] > 0) {
      const p = count[k] / NP
      h -= p * Math.log(p)
    }
  }
  return h / Math.log(total)
}

export default function Grain() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // integer state, held in refs so the animation loop reads/writes without re-render
  const px = useRef(new Int32Array(NP))
  const py = useRef(new Int32Array(NP))
  const vx = useRef(new Int32Array(NP))
  const vy = useRef(new Int32Array(NP))

  const grainRef = useRef(6)
  const running = useRef(true)
  const stepOnce = useRef(false)
  const dirRef = useRef<1 | -1>(1) // +1 forward, -1 after a velocity flip (label only)
  const seedRef = useRef(1)

  // UI-facing readouts
  const [grain, setGrain] = useState(6)
  const [step, setStep] = useState(0)
  const [ent, setEnt] = useState(0)
  const [play, setPlay] = useState(true)
  const [dirLabel, setDirLabel] = useState<'forward' | 'reversed'>('forward')

  // live-updating refs the loop writes every frame
  const stepCounter = useRef(0)

  // (re)seed the gas into the corner cluster with varied velocity directions
  const seed = () => {
    let s = (0x9e3779b9 ^ Math.imul(seedRef.current, 0x85ebca6b)) >>> 0
    const rand = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }
    const X = px.current, Y = py.current, VX = vx.current, VY = vy.current
    for (let i = 0; i < NP; i++) {
      X[i] = (rand() * CORNER) | 0
      Y[i] = (rand() * CORNER) | 0
      VX[i] = rand() < 0.5 ? -1 : 1
      VY[i] = rand() < 0.5 ? -1 : 1
    }
    stepCounter.current = 0
    dirRef.current = 1
    setStep(0)
    setDirLabel('forward')
    setEnt(entropyAt(X, Y, grainRef.current))
  }

  // recompute entropy from the current (frozen) microstate — used when the grain
  // slider moves. No physics advances: the number changes from description alone.
  const recomputeEntropy = (g: number) => {
    setEnt(entropyAt(px.current, py.current, g))
  }

  useEffect(() => {
    seed()

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = S * dpr
    canvas.height = S * dpr
    ctx.scale(dpr, dpr)

    const advance = () => {
      const X = px.current, Y = py.current, VX = vx.current, VY = vy.current
      for (let i = 0; i < NP; i++) {
        const rx = reflect(X[i], VX[i]); X[i] = rx[0]; VX[i] = rx[1]
        const ry = reflect(Y[i], VY[i]); Y[i] = ry[0]; VY[i] = ry[1]
      }
      stepCounter.current++
    }

    let raf = 0
    let frame = 0
    const loop = () => {
      const advancing = running.current || stepOnce.current
      if (advancing) {
        advance()
        stepOnce.current = false
      }

      // draw the microstate: one soft dot per particle. occupancy over the current
      // grain cells is drawn as a faint blue wash so the coarse view is visible too.
      ctx.clearRect(0, 0, S, S)

      const g = grainRef.current
      const nc = Math.ceil(L / g)
      if (nc > 1) {
        const count = new Float64Array(nc * nc)
        const X = px.current, Y = py.current
        let maxc = 1
        for (let i = 0; i < NP; i++) {
          const cx = (X[i] / g) | 0, cy = (Y[i] / g) | 0
          const idx = cy * nc + cx
          count[idx]++
          if (count[idx] > maxc) maxc = count[idx]
        }
        const cellPx = (g * SITE)
        for (let cy = 0; cy < nc; cy++) {
          for (let cx = 0; cx < nc; cx++) {
            const c = count[cy * nc + cx]
            if (c > 0) {
              const a = 0.06 + 0.32 * (c / maxc)
              ctx.fillStyle = `rgba(58,111,190,${a.toFixed(3)})`
              ctx.fillRect(cx * cellPx, cy * cellPx, cellPx, cellPx)
            }
          }
        }
        // grain gridlines, faint
        ctx.strokeStyle = 'rgba(24,24,26,0.06)'
        ctx.lineWidth = 1
        for (let k = 0; k <= nc; k++) {
          const o = Math.min(S, k * cellPx)
          ctx.beginPath(); ctx.moveTo(o, 0); ctx.lineTo(o, S); ctx.stroke()
          ctx.beginPath(); ctx.moveTo(0, o); ctx.lineTo(S, o); ctx.stroke()
        }
      }

      // particles
      const X = px.current, Y = py.current
      ctx.fillStyle = 'rgba(24,24,26,0.72)'
      const r = Math.max(1.1, SITE * 0.34)
      for (let i = 0; i < NP; i++) {
        const cx = (X[i] + 0.5) * SITE
        const cy = (Y[i] + 0.5) * SITE
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.fill()
      }

      // throttle React state writes to ~every 4 frames (entropy + step readouts)
      if (advancing && (frame & 3) === 0) {
        setStep(stepCounter.current)
        setEnt(entropyAt(X, Y, grainRef.current))
      }
      frame++

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // controls
  const onGrain = (g: number) => {
    grainRef.current = g
    setGrain(g)
    recomputeEntropy(g) // update the number with the sim frozen
  }

  const togglePlay = () => {
    running.current = !running.current
    setPlay(running.current)
  }

  const stepFrame = () => {
    stepOnce.current = true
    // let the loop advance one step, then reflect it in the readouts next frame
    setPlay(false)
    running.current = false
  }

  const reverse = () => {
    // Loschmidt's demon: flip every velocity. Exact reversibility means the gas
    // retraces its path and re-clusters. The law is unchanged; only the sign of v.
    const VX = vx.current, VY = vy.current
    for (let i = 0; i < NP; i++) { VX[i] = -VX[i]; VY[i] = -VY[i] }
    dirRef.current = (dirRef.current === 1 ? -1 : 1)
    setDirLabel(dirRef.current === 1 ? 'forward' : 'reversed')
  }

  const reset = () => {
    seedRef.current += 1
    running.current = true
    setPlay(true)
    seed()
  }

  const readout = (label: string, value: string, mono = true) => (
    <div key={label}>
      <p style={{ ...LABEL, fontSize: 10 }}>{label}</p>
      <p style={{ margin: 0, fontFamily: mono ? MONO : undefined, fontSize: 15, color: '#18181a' }}>{value}</p>
    </div>
  )

  const grainSites = grain
  const cellsPerSide = Math.ceil(L / grain)
  const approxPerCell = (NP / (cellsPerSide * cellsPerSide)).toFixed(2)

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · the grain</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the grain</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>
          A gas of {NP} particles on a lattice, started in one corner. The law that moves them is exactly reversible. The entropy you read off it is not one number — it depends on the grain you measure with. This is a proposal about what entropy is: a description-relative reading, not a fundamental substance.
        </p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`A ${L} by ${L} lattice holding ${NP} particles. They start clustered in one corner and disperse across the box; a faint blue wash shows the occupancy over the current grain cells.`}
          style={{ width: '100%', maxWidth: S, display: 'block', margin: '0 auto', borderRadius: 8, background: '#fff', border: '1px solid rgba(24,24,26,0.1)' }}
        />

        <div className="flex gap-6 flex-wrap">
          {readout('particles', String(NP))}
          {readout('grain', `${grainSites} site${grainSites === 1 ? '' : 's'} · ${cellsPerSide}×${cellsPerSide} cells`)}
          {readout('coarse-grained entropy', ent.toFixed(3) + ' / 1')}
          {readout('step', String(step))}
          {readout('direction', dirLabel)}
        </div>

        <div>
          <div className="flex justify-between" style={{ fontSize: 12, color: '#6b6b64' }}>
            <span>grain — cell side, in lattice sites</span>
            <span style={{ fontFamily: MONO, color: '#18181a' }}>{grain} · ≈{approxPerCell}/cell</span>
          </div>
          <input
            type="range" min={0} max={GRAINS.length - 1} step={1}
            value={GRAINS.indexOf(grain)}
            onChange={(e) => onGrain(GRAINS[parseInt(e.target.value, 10)])}
            aria-label="grain — cell side in lattice sites, from 1 (finest, entropy near-flat) to 48 (one cell, entropy always zero)"
            style={{ width: '100%' }}
          />
          <div className="flex justify-between" style={{ fontSize: 10.5, color: '#6b6b64', fontFamily: MONO, marginTop: 2 }}>
            <span>1 · finest — near-flat</span>
            <span>48 · one cell — zero</span>
          </div>
        </div>

        <p style={{ margin: 0, fontSize: 12.5, color: '#6b6b64', lineHeight: 1.6 }}>
          Move the grain with the sim paused — the entropy number changes while the microstate stays exactly the same. Coarser cells see the mixing as a big rise; the finest grain barely moves. The gas didn&apos;t change; your description did.
        </p>

        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={reverse}
            style={{ border: 'none', borderRadius: 11, padding: '11px 22px', fontSize: 15, fontFamily: MONO, color: '#fcfcfa', background: '#18181a', cursor: 'pointer' }}>
            reverse ⇋
          </button>
          <button onClick={togglePlay}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            {play ? 'pause' : 'play'}
          </button>
          <button onClick={stepFrame}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            step
          </button>
          <button onClick={reset}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            reset
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 12.5, color: '#6b6b64', lineHeight: 1.6 }}>
          Let it run, then press reverse: it flips every particle&apos;s velocity, and the gas un-mixes back into the corner. The microscopic law has no arrow. Reverse every velocity and the gas un-mixes. The arrow came from the starting condition, not the law.
        </p>
      </section>

      <section className="space-y-2">
        <p style={LABEL}>// two points, made physical</p>
        <p style={{ ...H, fontSize: 19, lineHeight: 1.5, margin: 0 }}>
          entropy is read off a grain, not stored in the gas. the arrow of time is in the low-entropy start, not in the reversible law.
        </p>
        <p style={{ margin: 0, fontSize: 13.5, color: '#52524c', lineHeight: 1.65 }}>
          Same identical microstate, two different entropies, because entropy counts how many microstates share your coarse description — coarsen the description and the count rises. And the dynamics that mix the gas will just as exactly un-mix it: nothing in the law prefers forward.
        </p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13.5, color: '#52524c', lineHeight: 1.65 }}>
        <p style={LABEL}>// what this is, and isn&apos;t</p>
        <p style={{ margin: 0 }}>
          This is a toy showing two established points. First: coarse-grained (Gibbs–Boltzmann) entropy depends on the grain you measure with — the microscopic Gibbs entropy is conserved under the exact dynamics (Liouville&apos;s theorem); any rise you see lives in the coarse-graining (standard Gibbs–Tolman reading), and which number you read is description-relative (Jaynes 1965). Second: the reversible law has no built-in arrow — flip the velocities and the gas retraces (Loschmidt 1876). The arrow of the everyday world comes from a special low-entropy starting condition, the Past Hypothesis.
        </p>
        <p style={{ margin: 0 }}>
          Real systems cannot be reversed in practice. You would need to flip about 10²³ velocities perfectly, and the tiniest error explodes under chaotic amplification, which is why reversals are never seen in practice. The arrow itself comes from the special low-entropy start, the Past Hypothesis. This page reverses only because it is small, integer-exact, and non-interacting. It is a simulation, not a measurement, and it does not challenge the second law: the second law is robust, and coarse-grained entropy really does rise for any grain you would actually use. The claim here is narrow, and it is a proposal — that entropy&apos;s status is a description-relative relation, not a fundamental substance in the gas. Cites: Jaynes 1965; Loschmidt 1876; Liouville&apos;s theorem.
        </p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// kin</p>
        <p style={{ margin: 0 }}>
          <a href="/papers/entropy-exist" style={{ borderBottom: '1px solid #6b6b64' }}>does entropy exist</a> — the ontological question, written up ·{' '}
          <a href="/papers/love-entropy" style={{ borderBottom: '1px solid #6b6b64' }}>love &amp; entropy</a> — that paper reads the thermodynamic, coarse-grained entropy, which is real and rises; this page asks the separate question of whether entropy is fundamental, and the two are compatible
        </p>
      </section>
    </div>
  )
}
