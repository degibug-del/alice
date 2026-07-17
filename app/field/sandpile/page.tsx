'use client'
import { useEffect, useRef, useState } from 'react'

// the sandpile — self-organized criticality, touchable. A Bak–Tang–Wiesenfeld
// lattice under slow uniform "plate" loading (the drive of Olami–Feder–
// Christensen's earthquake variant). Cells past threshold shed to four
// neighbors; edges dissipate; avalanche sizes come out heavy-tailed. The point
// made physical: placements tip, the slow loading pays. A toy. It forecasts
// nothing. Browser-only, deterministic per seed, keeps nothing.

const GRID = 24
const CELLS = GRID * GRID
const THRESH = 4
const PLATE_RATE = 0.0035 // load per cell per tick — the tectonic budget
const CAP = 128 // max topples processed per frame — a wide front stages across frames instead of landing at once
const S = 384
const CELL = S / GRID

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const BIN_LABELS = ['1', '2–3', '4–7', '8–15', '16–31', '32–63', '64–127', '128+']

type Trigger = 'plates' | 'placed' | '—'
type Stats = { events: number; last: number; largest: number; trigger: Trigger; bins: number[] }
const ZERO: Stats = { events: 0, last: 0, largest: 0, trigger: '—', bins: [0, 0, 0, 0, 0, 0, 0, 0] }

// ── two-board mode ──────────────────────────────────────────────────────────
// A second display over the SAME engine. Two piles that differ only in the load
// they carry: board A near-empty, board B pre-loaded near threshold. Both
// receive an identical drop — same cell, same order — so the trigger is held
// constant and only the accumulated load varies. Makes the blaming-the-grain
// claim observable: same grain, different avalanche, and the grain is not what
// changed. Cite /papers/blame-the-grain (kin). Forecasts nothing.
const PRELOAD_STEPS = 1400 // silent plate ticks that leave board B sitting near threshold
type BoardState = {
  L: Float32Array   // load per cell
  F: Float32Array   // topple flash, decays for drawing
  active: boolean   // a cascade is running
  size: number      // topples counted in the running cascade
  last: number      // size of the most recent finished cascade (0 = none yet)
}
// A fresh board: cheap, holds only its own arrays. The engine below steps it.
const makeBoard = (): BoardState => ({ L: new Float32Array(CELLS), F: new Float32Array(CELLS), active: false, size: 0, last: 0 })

export default function Sandpile() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const load = useRef(new Float32Array(CELLS))
  const flash = useRef(new Float32Array(CELLS))
  const casc = useRef<{ active: boolean; size: number; trigger: Trigger }>({ active: false, size: 0, trigger: '—' })
  const pending = useRef<Trigger>('plates')
  const meanEl = useRef<HTMLSpanElement | null>(null)
  const [seed, setSeed] = useState(0)
  const [stats, setStats] = useState<Stats>(ZERO)

  // two-board mode — added, not a replacement; single-board stays the default
  const [twoBoards, setTwoBoards] = useState(false)
  const canvasA = useRef<HTMLCanvasElement | null>(null)
  const canvasB = useRef<HTMLCanvasElement | null>(null)
  // ONE seeded stream feeds BOTH boards: dropOnBoth pulls a single cell index
  // once per grain and applies the SAME index to A and B, so drops are identical
  // by construction — there is no second random source to diverge from.
  const dropOnBoth = useRef<() => void>(() => {})
  const meanElA = useRef<HTMLSpanElement | null>(null)
  const meanElB = useRef<HTMLSpanElement | null>(null)
  const [pair, setPair] = useState<{ a: number; b: number } | null>(null)

  useEffect(() => {
    // seeded LCG — the only randomness in the instrument; same seed, same pile
    let s = (0x9e3779b9 ^ Math.imul(seed + 1, 0x85ebca6b)) >>> 0
    const rand = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }
    const L = load.current, F = flash.current
    for (let i = 0; i < CELLS; i++) { L[i] = rand() * (THRESH - 1); F[i] = 0 }
    casc.current = { active: false, size: 0, trigger: '—' }
    pending.current = 'plates'
    setStats(ZERO)

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = S * dpr
    canvas.height = S * dpr
    ctx.scale(dpr, dpr)

    const finish = () => {
      const c = casc.current
      c.active = false
      const size = c.size
      const bin = Math.min(BIN_LABELS.length - 1, Math.max(0, Math.floor(Math.log2(size))))
      setStats(st => ({
        events: st.events + 1,
        last: size,
        largest: Math.max(st.largest, size),
        trigger: c.trigger,
        bins: st.bins.map((n, j) => (j === bin ? n + 1 : n)),
      }))
    }

    let raf = 0
    const loop = () => {
      // one physics tick per frame
      const over: number[] = []
      for (let i = 0; i < CELLS; i++) if (L[i] >= THRESH) over.push(i)

      if (over.length > 0) {
        const c = casc.current
        if (!c.active) { c.active = true; c.size = 0; c.trigger = pending.current }
        const n = Math.min(over.length, CAP) // capped work per frame
        for (let k = 0; k < n; k++) {
          const i = over[k]
          L[i] -= THRESH // BTW rule: shed one to each of four neighbors; off-grid dissipates
          F[i] = 1
          c.size++
          const x = i % GRID
          if (x > 0) L[i - 1] += 1
          if (x < GRID - 1) L[i + 1] += 1
          if (i >= GRID) L[i - GRID] += 1
          if (i < CELLS - GRID) L[i + GRID] += 1
        }
      } else {
        if (casc.current.active) finish()
        pending.current = 'plates'
        for (let i = 0; i < CELLS; i++) L[i] += PLATE_RATE // loading pauses only while a cascade runs
      }

      // draw
      ctx.clearRect(0, 0, S, S)
      let sum = 0
      for (let i = 0; i < CELLS; i++) {
        sum += L[i]
        const gx = (i % GRID) * CELL
        const gy = ((i / GRID) | 0) * CELL
        const a = 0.05 + 0.72 * Math.min(1, L[i] / THRESH)
        ctx.fillStyle = `rgba(58,111,190,${a.toFixed(3)})`
        ctx.fillRect(gx + 1, gy + 1, CELL - 2, CELL - 2)
        if (F[i] > 0.02) {
          ctx.fillStyle = `rgba(219,58,42,${(F[i] * 0.9).toFixed(3)})`
          ctx.fillRect(gx + 1, gy + 1, CELL - 2, CELL - 2)
          F[i] *= 0.82
        } else {
          F[i] = 0
        }
      }
      if (meanEl.current) meanEl.current.textContent = (sum / CELLS).toFixed(2)

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [seed])

  // ── two-board engine ────────────────────────────────────────────────────
  // Reuses the same BTW rule as above. Only two things differ from single-board
  // mode: (1) both boards are stepped from ONE shared seeded stream so any drop
  // lands on the identical cell of each, and (2) board B is pre-loaded so it
  // enters near threshold while board A starts near-empty.
  useEffect(() => {
    if (!twoBoards) return

    // one seeded LCG, dedicated to the two-board drop stream. Same-seed → same
    // sequence, and it is consumed once per grain then applied to BOTH boards.
    let s = (0x2545f491 ^ Math.imul(seed + 1, 0x27d4eb2f)) >>> 0
    const rand = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }
    const nextCell = () => (rand() * CELLS) | 0

    const A = makeBoard(), B = makeBoard()
    setPair(null)

    // settle a board to rest: run the BTW rule to completion (no drawing, no cap).
    const settle = (bd: BoardState) => {
      for (let guard = 0; guard < 200; guard++) {
        let any = false
        for (let i = 0; i < CELLS; i++) {
          if (bd.L[i] >= THRESH) {
            any = true
            bd.L[i] -= THRESH
            const x = i % GRID
            if (x > 0) bd.L[i - 1] += 1
            if (x < GRID - 1) bd.L[i + 1] += 1
            if (i >= GRID) bd.L[i - GRID] += 1
            if (i < CELLS - GRID) bd.L[i + GRID] += 1
          }
        }
        if (!any) break
      }
    }

    // board A: near-empty — a light, uniform base load well under threshold.
    for (let i = 0; i < CELLS; i++) A.L[i] = 0.25
    // board B: high load — run the plate loader silently for many steps so the
    // pile self-organizes up to the critical edge, then let it come to rest.
    for (let i = 0; i < CELLS; i++) B.L[i] = 0.25
    for (let step = 0; step < PRELOAD_STEPS; step++) {
      for (let i = 0; i < CELLS; i++) B.L[i] += PLATE_RATE
      settle(B)
    }
    settle(A)

    // step one board one physics tick, capped like single-board mode, counting
    // topples into the running cascade; returns the size when a cascade ends.
    const step = (bd: BoardState): number => {
      const over: number[] = []
      for (let i = 0; i < CELLS; i++) if (bd.L[i] >= THRESH) over.push(i)
      if (over.length > 0) {
        if (!bd.active) { bd.active = true; bd.size = 0 }
        const n = Math.min(over.length, CAP)
        for (let k = 0; k < n; k++) {
          const i = over[k]
          bd.L[i] -= THRESH
          bd.F[i] = 1
          bd.size++
          const x = i % GRID
          if (x > 0) bd.L[i - 1] += 1
          if (x < GRID - 1) bd.L[i + 1] += 1
          if (i >= GRID) bd.L[i - GRID] += 1
          if (i < CELLS - GRID) bd.L[i + GRID] += 1
        }
        return -1 // still running
      }
      if (bd.active) { bd.active = false; bd.last = bd.size; return bd.size }
      return -1 // at rest
    }

    const drawBoard = (bd: BoardState, ctx: CanvasRenderingContext2D, meanTgt: HTMLSpanElement | null) => {
      ctx.clearRect(0, 0, S, S)
      let sum = 0
      const L = bd.L, F = bd.F
      for (let i = 0; i < CELLS; i++) {
        sum += L[i]
        const gx = (i % GRID) * CELL
        const gy = ((i / GRID) | 0) * CELL
        const a = 0.05 + 0.72 * Math.min(1, L[i] / THRESH)
        ctx.fillStyle = `rgba(58,111,190,${a.toFixed(3)})`
        ctx.fillRect(gx + 1, gy + 1, CELL - 2, CELL - 2)
        if (F[i] > 0.02) {
          ctx.fillStyle = `rgba(219,58,42,${(F[i] * 0.9).toFixed(3)})`
          ctx.fillRect(gx + 1, gy + 1, CELL - 2, CELL - 2)
          F[i] *= 0.82
        } else {
          F[i] = 0
        }
      }
      // load meter text: mean load and % of cells sitting near threshold
      if (meanTgt) {
        let near = 0
        for (let i = 0; i < CELLS; i++) if (L[i] >= THRESH - 1) near++
        meanTgt.textContent = `${(sum / CELLS).toFixed(2)} · ${Math.round((100 * near) / CELLS)}% near`
      }
    }

    const cA = canvasA.current, cB = canvasB.current
    const ctxA = cA?.getContext('2d') ?? null
    const ctxB = cB?.getContext('2d') ?? null
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    for (const c of [cA, cB]) { if (c) { c.width = S * dpr; c.height = S * dpr } }
    ctxA?.scale(dpr, dpr)
    ctxB?.scale(dpr, dpr)

    // expose the identical-drop action to the button handler
    dropOnBoth.current = () => {
      const i = nextCell() // ONE pull from the shared stream
      A.L[i] += 1          // same index …
      B.L[i] += 1          // … to both boards → identical drop, by construction
    }

    let raf = 0
    const loop = () => {
      const doneA = step(A)
      const doneB = step(B)
      if (doneA >= 0 || doneB >= 0) {
        setPair({ a: A.last, b: B.last })
      }
      if (ctxA) drawBoard(A, ctxA, meanElA.current)
      if (ctxB) drawBoard(B, ctxB, meanElB.current)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [twoBoards, seed])

  const placeAt = (i: number) => {
    load.current[i] += 1
    if (load.current[i] >= THRESH && !casc.current.active) pending.current = 'placed'
  }

  const place = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const r = canvas.getBoundingClientRect()
    const cx = Math.floor(((e.clientX - r.left) / r.width) * GRID)
    const cy = Math.floor(((e.clientY - r.top) / r.height) * GRID)
    if (cx < 0 || cx >= GRID || cy < 0 || cy >= GRID) return
    placeAt(cy * GRID + cx)
  }

  const placeKey = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    placeAt((GRID >> 1) * GRID + (GRID >> 1)) // keyboard places at the center cell
  }

  // drop ONE identical grain on both boards. dropOnBoth pulls a single cell from
  // the shared seeded stream and applies it to A and B — same coordinate, same
  // order — so the trigger is provably held constant; only the load differs.
  const dropSame = () => { dropOnBoth.current() }

  const stat = (label: string, value: string) => (
    <div key={label}>
      <p style={{ ...LABEL, fontSize: 10 }}>{label}</p>
      <p style={{ margin: 0, fontFamily: MONO, fontSize: 15, color: '#18181a' }}>{value}</p>
    </div>
  )

  const maxBin = Math.max(1, ...stats.bins)

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · the sandpile</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the sandpile</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>Criticality, touchable. The plates load every cell slowly; a click places one grain; any cell past threshold sheds to its four neighbors, and the shedding chains. Bak, Tang &amp; Wiesenfeld&apos;s sandpile, running under your cursor.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="board mode">
          {([['one board', false], ['two boards', true]] as const).map(([label, val]) => {
            const on = twoBoards === val
            return (
              <button
                key={label}
                onClick={() => setTwoBoards(val)}
                aria-pressed={on}
                style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '8px 14px', fontSize: 13, fontFamily: MONO, cursor: 'pointer', color: on ? '#fff' : '#18181a', background: on ? '#3a6fbe' : 'rgba(255,255,255,0.6)' }}>
                {label}
              </button>
            )
          })}
        </div>

        {!twoBoards && (
          <>
            <canvas
              ref={canvasRef}
              onClick={place}
              onKeyDown={placeKey}
              tabIndex={0}
              aria-label={`a ${GRID} by ${GRID} sandpile grid — click a cell to place material; Enter or Space places one at the center`}
              style={{ width: '100%', maxWidth: S, display: 'block', margin: '0 auto', cursor: 'crosshair', borderRadius: 8, background: '#fff', border: '1px solid rgba(24,24,26,0.1)' }}
            />
            <p style={{ margin: 0, fontSize: 12.5, color: '#6b6b64' }}>click the grid to place material. the plates load on their own — watch the blue deepen. red is a cell toppling.</p>

            <div className="flex gap-6 flex-wrap">
              {stat('events', String(stats.events))}
              {stat('last avalanche', stats.last > 0 ? `${stats.last} topples · ${stats.trigger}` : '—')}
              {stat('largest', stats.largest > 0 ? String(stats.largest) : '—')}
              <div>
                <p style={{ ...LABEL, fontSize: 10 }}>mean load</p>
                <p style={{ margin: 0, fontFamily: MONO, fontSize: 15, color: '#18181a' }}>
                  <span ref={meanEl}>—</span><span style={{ fontSize: 12, color: '#6b6b64' }}> / {THRESH}</span>
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p style={LABEL}>// avalanche sizes — log-binned, log-scaled bars</p>
              {BIN_LABELS.map((b, j) => {
                const c = stats.bins[j]
                const w = c > 0 ? Math.max(4, (100 * Math.log2(c + 1)) / Math.log2(maxBin + 1)) : 0
                return (
                  <div key={b} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 54, textAlign: 'right', fontFamily: MONO, fontSize: 11, color: '#6b6b64' }}>{b}</span>
                    <div style={{ flex: 1, height: 8, borderRadius: 4, background: 'rgba(24,24,26,0.06)' }}>
                      <div style={{ width: `${w}%`, height: '100%', borderRadius: 4, background: '#3a6fbe' }} />
                    </div>
                    <span style={{ width: 36, fontFamily: MONO, fontSize: 11, color: '#18181a' }}>{c > 0 ? c : ''}</span>
                  </div>
                )
              })}
              <p style={{ margin: 0, fontSize: 12, color: '#6b6b64' }}>heavy-tailed, in the spirit of Gutenberg–Richter — a toy, not a fault.</p>
            </div>
          </>
        )}

        {twoBoards && (
          <div className="space-y-4">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              {([
                { ref: canvasA, meanRef: meanElA, tag: 'board a', sub: 'low load — near-empty', size: pair?.a },
                { ref: canvasB, meanRef: meanElB, tag: 'board b', sub: 'high load — pre-loaded near threshold', size: pair?.b },
              ] as const).map((bd) => (
                <div key={bd.tag} className="space-y-2">
                  <div className="flex items-baseline gap-2">
                    <p style={{ ...LABEL, fontSize: 10 }}>{bd.tag}</p>
                    <span style={{ fontSize: 11, color: '#6b6b64' }}>{bd.sub}</span>
                  </div>
                  <canvas
                    ref={bd.ref}
                    aria-label={`${bd.tag}: a ${GRID} by ${GRID} sandpile grid, ${bd.sub}`}
                    style={{ width: '100%', maxWidth: S, display: 'block', borderRadius: 8, background: '#fff', border: '1px solid rgba(24,24,26,0.1)' }}
                  />
                  <div>
                    <p style={{ ...LABEL, fontSize: 10 }}>load meter — mean · % near threshold</p>
                    <p style={{ margin: 0, fontFamily: MONO, fontSize: 14, color: '#18181a' }}>
                      <span ref={bd.meanRef}>—</span><span style={{ fontSize: 11, color: '#6b6b64' }}> (of {THRESH})</span>
                    </p>
                  </div>
                  <div>
                    <p style={{ ...LABEL, fontSize: 10 }}>resulting avalanche</p>
                    <p style={{ margin: 0, fontFamily: MONO, fontSize: 15, color: '#18181a' }}>{typeof bd.size === 'number' ? `${bd.size} topples` : '—'}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={dropSame}
                style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#fff', background: '#db3a2a', cursor: 'pointer' }}>
                drop the same grain
              </button>
              <span style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64' }}>one grain, one shared seeded stream — the identical cell on both boards</span>
            </div>

            <p style={{ margin: 0, fontSize: 13.5, color: '#52524c', lineHeight: 1.6 }}>same grain, both boards — identical drop. what differs is the load each carried, not the grain.</p>
            <p style={{ margin: 0, fontSize: 12.5, color: '#6b6b64', lineHeight: 1.6 }}>This makes the blaming-the-grain claim observable: the trigger is identical by construction — both boards read from one seeded drop stream — so any difference in the avalanche is the load talking, not the grain. See <a href="/papers/blame-the-grain" style={{ borderBottom: '1px solid #6b6b64' }}>blame-the-grain</a> (kin). It forecasts nothing.</p>
          </div>
        )}

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => setSeed(v => v + 1)}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            reseed
          </button>
          <span style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64' }}>
            {twoBoards ? `seed ${seed} · same seed → same shared drop stream on both boards` : `seed ${seed} · same seed, same pile — your clicks are the only difference`}
          </span>
        </div>
      </section>

      <section className="space-y-2">
        <p style={LABEL}>// the point</p>
        <p style={{ ...H, fontSize: 19, lineHeight: 1.5, margin: 0 }}>your click never carries the avalanche&apos;s energy — the grid was already loaded. placements tip; the slow loading pays.</p>
        <p style={{ margin: 0, fontSize: 13.5, color: '#52524c', lineHeight: 1.65 }}>Given time, the same avalanche sizes emerge with or without your placements. The readout tags each event with its trigger; the distribution ignores the tag.</p>
        <p style={{ margin: 0, fontSize: 13.5, color: '#52524c', lineHeight: 1.65 }}>Two boards make it observable: hand both the identical grain and the trigger is held constant — only the load differs, so any difference in the avalanche is the load talking (cf. <a href="/papers/blame-the-grain" style={{ borderBottom: '1px solid #52524c' }}>blame-the-grain</a>). No overclaim; it forecasts nothing.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// what this is</p>
        <p style={{ margin: 0 }}>A toy model of self-organized criticality — the sandpile of Bak, Tang &amp; Wiesenfeld (1987), driven slowly the way Olami, Feder &amp; Christensen&apos;s earthquake variant is (1992). Both are long-established results; this page makes them touchable, nothing more. The model shows why triggers differ from causes. It forecasts nothing; real seismicity is messier; no earthquake prediction lives here.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// kin</p>
        <p style={{ margin: 0 }}>
          <a href="/papers/blame-the-grain" style={{ borderBottom: '1px solid #6b6b64' }}>blame-the-grain</a> — the trigger-is-not-the-load argument, written up ·{' '}
          <a href="/papers/stress-cloud" style={{ borderBottom: '1px solid #6b6b64' }}>stress-cloud</a> — the strain field, written up ·{' '}
          <a href="/field/magnets" style={{ borderBottom: '1px solid #6b6b64' }}>magnets</a> — the site&apos;s other lattice that relaxes ·{' '}
          <a href="/papers/anxiety" style={{ borderBottom: '1px solid #6b6b64' }}>anxiety</a> — slow loading, read in a person
        </p>
      </section>
    </div>
  )
}
