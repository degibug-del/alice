'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

// drift · mini — your own island, generated once and kept. once a real day,
// the tide carries something in from a real port, drawn from documented
// ocean-drift science (tracked container spills, drift-debris studies) —
// not a literal tracker, a small honest fiction built on real currents.
// everything lives in this browser only.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const KEY = 'phronesis-drift-mini-v1'

// mulberry32 — small seeded PRNG so "your island" is the same shape every time
function mulberry32(a: number) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const PORTS = ['Guangzhou', 'Shanghai', 'Rotterdam', 'Busan', 'Singapore', 'Los Angeles', 'Santos']
const CONTENTS: [string, string?][] = [
  ['a rubber duck', 'one of thousands spilled from a container in 1992 — beachcombers still find them, decades on. real spill, tracked by oceanographer Curtis Ebbesmeyer.'],
  ['a single hockey glove', 'from a 1994 container loss — odd cargo, real current. drift researchers use lost gear like this as free tracer buoys.'],
  ['a sneaker, no match', 'from a 1990 spill of ~80,000 shoes — some still wash up, faded, alone.'],
  ['a strip of shipping pallet', 'plastic strapping, salt-worn — the ordinary debris of ~1,000+ containers the World Shipping Council estimates are lost at sea most years.'],
  ['a sealed glass bottle, empty'],
  ['a length of fishing net, tangled with weed'],
  ['a child\'s plastic toy, sun-bleached past recognition'],
  ['a coconut, not native to this shore'],
  ['a shard of pallet wood, barnacled'],
  ['an unlabeled aerosol can, empty, dented'],
]

type Pending = { x: number; item: string; note: string; port: string } | null
type State = { seed: number; lastDate: string; opened: { date: string; item: string; port: string }[] }

function loadState(): State | null {
  if (typeof window === 'undefined') return null
  try { const raw = window.localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null } catch { return null }
}
function saveState(s: State) {
  try { window.localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* ignore */ }
}
function today() { return new Date().toISOString().slice(0, 10) }

export default function DriftMini() {
  const [state, setState] = useState<State | null>(null)
  const [pending, setPending] = useState<Pending>(null)
  const [tideIn, setTideIn] = useState(0) // 0..1 animation progress
  const [opened, setOpened] = useState<{ item: string; note: string; port: string } | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef(0)

  // init: load or create the island + decide if a package should spawn
  useEffect(() => {
    let s = loadState()
    if (!s) {
      s = { seed: Math.floor(Math.random() * 1e9), lastDate: '', opened: [] }
      saveState(s)
    }
    setState(s)
    if (s.lastDate !== today()) {
      const rnd = mulberry32(s.seed ^ Date.now())
      const port = PORTS[Math.floor(rnd() * PORTS.length)]
      const c = CONTENTS[Math.floor(rnd() * CONTENTS.length)]
      setPending({ x: -40, item: c[0], note: c[1] || '', port })
    }
  }, [])

  // animate the crate drifting in once pending is set
  useEffect(() => {
    if (!pending) return
    let start = 0
    const step = (t: number) => {
      if (!start) start = t
      const p = Math.min(1, (t - start) / 3400)
      setTideIn(p)
      if (p < 1) rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [pending])

  const open = () => {
    if (!pending || !state) return
    const rec = { date: today(), item: pending.item, port: pending.port }
    const next: State = { ...state, lastDate: today(), opened: [...state.opened, rec] }
    setState(next); saveState(next)
    setOpened({ item: pending.item, note: pending.note, port: pending.port })
    setPending(null)
  }

  // draw the island once we have a seed
  const seed = state?.seed ?? 0
  useEffect(() => {
    if (!state) return
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    let raf = 0
    const draw = (t: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const W = cv.clientWidth, H2 = cv.clientHeight
      cv.width = W * dpr; cv.height = H2 * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H2)

      // water
      const wg = ctx.createLinearGradient(0, 0, 0, H2)
      wg.addColorStop(0, '#bfe0e6'); wg.addColorStop(1, '#8fc3cf')
      ctx.fillStyle = wg
      ctx.fillRect(0, 0, W, H2)
      // wave rings
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.lineWidth = 1.5
      for (let r = 0; r < 4; r++) {
        const rad = 60 + r * 30 + Math.sin(t / 900 + r) * 4
        ctx.beginPath()
        ctx.ellipse(W / 2, H2 / 2 + 34, rad, rad * 0.34, 0, 0, Math.PI * 2)
        ctx.stroke()
      }

      // island — jittered blob from the seed
      const rnd = mulberry32(seed)
      const cx2 = W / 2, cy2 = H2 / 2 + 20
      const baseR = Math.min(W, H2) * 0.24
      const pts = 14
      ctx.beginPath()
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2
        const jitter = 0.78 + rnd() * 0.4
        const x = cx2 + Math.cos(a) * baseR * jitter
        const y = cy2 + Math.sin(a) * baseR * jitter * 0.62
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fillStyle = '#e8d9a8'
      ctx.fill()
      ctx.strokeStyle = '#c9b787'
      ctx.lineWidth = 2
      ctx.stroke()
      // a little green
      ctx.beginPath()
      ctx.ellipse(cx2, cy2 - baseR * 0.18, baseR * 0.5, baseR * 0.28, 0, 0, Math.PI * 2)
      ctx.fillStyle = '#a4d656'
      ctx.globalAlpha = 0.55
      ctx.fill()
      ctx.globalAlpha = 1

      // pending crate drifting in from the edge
      if (pending) {
        const p = tideIn
        const startX = -30
        const shoreX = cx2 + baseR * 0.5
        const x = startX + (shoreX - startX) * p
        const y = cy2 + Math.sin(p * Math.PI * 3) * 6
        ctx.save()
        ctx.translate(x, y)
        ctx.fillStyle = '#8a6a3c'
        ctx.fillRect(-9, -7, 18, 14)
        ctx.strokeStyle = '#5c4423'
        ctx.lineWidth = 1.5
        ctx.strokeRect(-9, -7, 18, 14)
        ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.stroke()
        ctx.restore()
      }

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, seed, pending, tideIn])

  const daysKept = state?.opened.length ?? 0
  const canOpen = pending && tideIn >= 0.98

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>{'// field · drift · mini'}</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>drift, mini</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>
          your own island, generated once and kept. once a real day, the tide carries something in —
          a small honest fiction built on real ocean drift. everything stays in this browser.
        </p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-3">
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: 280, display: 'block', borderRadius: 10, cursor: canOpen ? 'pointer' : 'default' }}
          onClick={() => { if (canOpen) open() }}
          aria-label="your island — click the crate once it reaches shore"
          role="img"
        />
        <p style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64', textAlign: 'center', margin: 0 }}>
          {opened
            ? `opened today · ${daysKept} day${daysKept === 1 ? '' : 's'} kept`
            : pending
            ? (canOpen ? 'it has reached shore — click it' : `drifting in from ${pending.port}…`)
            : `the tide is out — nothing yet today · ${daysKept} day${daysKept === 1 ? '' : 's'} kept`}
        </p>
      </section>

      {opened && (
        <section style={PANEL} className="space-y-2">
          <p style={LABEL}>{`// today's arrival — from ${opened.port}`}</p>
          <p style={{ ...H, fontSize: 22 }}>{opened.item}</p>
          {opened.note && <p style={{ fontSize: 13.5, lineHeight: 1.55, color: '#6b6b64' }}>{opened.note}</p>}
        </section>
      )}

      {daysKept > 0 && (
        <section style={PANEL} className="space-y-2">
          <p style={LABEL}>{'// what the tide has brought'}</p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.8, color: '#3a3a36' }}>
            {(state?.opened ?? []).slice().reverse().slice(0, 10).map((o, i) => (
              <li key={i}>{o.item} <span style={{ color: '#9a988f' }}>— {o.port}, {o.date}</span></li>
            ))}
          </ul>
        </section>
      )}

      <p style={{ fontSize: 13, lineHeight: 1.6, color: '#6b6b64' }}>
        built on real ocean-drift science, not a literal tracker — the 1992 Friendly Floatees spill,
        oceanographer Curtis Ebbesmeyer's beachcomber drift studies, and the ~1,000+ shipping
        containers the World Shipping Council estimates are lost at sea most years. a toy, not a map.
        the light-and-equation <a href="/drift" style={{ borderBottom: '1px solid #6b6b64' }}>drift</a> is a different thing entirely.
      </p>
    </div>
  )
}
