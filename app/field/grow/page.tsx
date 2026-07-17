'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

// grow — a health network you tend, not a dashboard you read.
// six domains, checked in daily; a tree renders live from today's sliders and
// thickens/greens with each day you've tended it. history lives only in this
// browser (localStorage) — nothing sent anywhere, nothing kept but by you.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

type Domain = { key: string; label: string; hue: string }
const DOMAINS: Domain[] = [
  { key: 'sleep', label: 'sleep', hue: '#3a6fbe' },
  { key: 'movement', label: 'movement', hue: '#5fbd48' },
  { key: 'nourishment', label: 'nourishment', hue: '#e87f36' },
  { key: 'connection', label: 'connection', hue: '#d98cb3' },
  { key: 'mind', label: 'mind', hue: '#3a93c9' },
  { key: 'recovery', label: 'recovery', hue: '#44b08a' },
]

type Day = { date: string; scores: Record<string, number> }
const KEY = 'phronesis-grow-v1'

function loadHistory(): Day[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}
function saveHistory(h: Day[]) {
  try { window.localStorage.setItem(KEY, JSON.stringify(h)) } catch { /* private mode, etc — silently skip */ }
}

// 0 (displaced) -> red, 10 (ground) -> green, matching the site's displacement palette
function colorFor(score: number): string {
  const t = Math.max(0, Math.min(1, score / 10))
  const from = [219, 58, 42]   // #db3a2a
  const to = [95, 189, 72]     // #5fbd48
  const c = from.map((f, i) => Math.round(f + (to[i] - f) * t))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}

export default function Grow() {
  const [today, setToday] = useState<Record<string, number>>(() => Object.fromEntries(DOMAINS.map(d => [d.key, 5])))
  const [history, setHistory] = useState<Day[]>([])
  const [savedToday, setSavedToday] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const h = loadHistory()
    setHistory(h)
    const date = new Date().toISOString().slice(0, 10)
    const t = h.find(d => d.date === date)
    if (t) { setToday(t.scores); setSavedToday(true) }
  }, [])

  const avg = useMemo(() => {
    const n = DOMAINS.length
    return Object.fromEntries(DOMAINS.map(d => [d.key, today[d.key]]))
    void n
  }, [today])

  const grounded = useMemo(() => {
    const vals = DOMAINS.map(d => today[d.key])
    return vals.reduce((a, b) => a + b, 0) / vals.length
  }, [today])

  const save = () => {
    const date = new Date().toISOString().slice(0, 10)
    const next = history.filter(d => d.date !== date)
    next.push({ date, scores: today })
    next.sort((a, b) => a.date.localeCompare(b.date))
    setHistory(next)
    saveHistory(next)
    setSavedToday(true)
  }

  const reset = () => {
    if (!window.confirm('clear all grown history on this device? this cannot be undone.')) return
    setHistory([])
    saveHistory([])
    setSavedToday(false)
  }

  // ── draw the tree ──
  useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = cv.clientWidth, H2 = cv.clientHeight
    cv.width = W * dpr; cv.height = H2 * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H2)

    const cx = W / 2, cy = H2 - 24
    const trunkLen = 46 + Math.min(60, history.length * 2.4)

    // trunk
    ctx.strokeStyle = '#8a8578'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx, cy - trunkLen)
    ctx.stroke()

    const apex = { x: cx, y: cy - trunkLen }
    const n = DOMAINS.length
    DOMAINS.forEach((d, i) => {
      const score = today[d.key]
      const angle = (i - (n - 1) / 2) * (Math.PI / (n + 1))
      const len = 20 + score * 11
      const ex = apex.x + Math.sin(angle) * len
      const ey = apex.y - Math.cos(angle) * len * 0.86
      const col = colorFor(score)

      ctx.strokeStyle = col
      ctx.lineWidth = 2 + score * 0.55
      ctx.beginPath()
      ctx.moveTo(apex.x, apex.y)
      const midx = apex.x + Math.sin(angle) * len * 0.55
      const midy = apex.y - Math.cos(angle) * len * 0.5
      ctx.quadraticCurveTo(midx, midy, ex, ey)
      ctx.stroke()

      // bloom
      ctx.beginPath()
      ctx.fillStyle = col
      ctx.globalAlpha = 0.9
      ctx.arc(ex, ey, 4 + score * 0.9, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1

      // label
      ctx.font = `11px ${MONO}`
      ctx.fillStyle = '#6b6b64'
      ctx.textAlign = ex > apex.x ? 'left' : ex < apex.x ? 'right' : 'center'
      ctx.fillText(d.label, ex + (ex > apex.x ? 8 : ex < apex.x ? -8 : 0), ey + 4)
    })

    // growth rings — one per tended day, faint, around the base
    history.forEach((_, i) => {
      const r = 8 + i * 3
      if (r > 60) return
      ctx.beginPath()
      ctx.strokeStyle = 'rgba(24,24,26,0.08)'
      ctx.lineWidth = 1
      ctx.arc(cx, cy, r, Math.PI, Math.PI * 2)
      ctx.stroke()
    })
  }, [today, history])

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>{'// field · grow'}</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>grow</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>
          six domains, checked in once a day. the tree draws from today's numbers — branches lengthen and green toward ground, shorten and redden toward displacement.
          each day you tend it adds a ring. nothing is sent anywhere; it lives in this browser only.
        </p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <canvas ref={canvasRef} style={{ width: '100%', height: 260, display: 'block' }} aria-label="your health tree, drawn from today's check-in" role="img" />
        <p style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64', textAlign: 'center', margin: 0 }}>
          {history.length === 0 ? 'not yet tended' : `${history.length} day${history.length === 1 ? '' : 's'} grown`} · today {grounded.toFixed(1)}/10
        </p>
      </section>

      <section style={PANEL} className="space-y-4">
        <p style={LABEL}>{'// today — how grounded, right now'}</p>
        {DOMAINS.map(d => (
          <div key={d.key} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 96, fontSize: 13, color: '#3a3a36', flexShrink: 0 }}>{d.label}</span>
            <input
              type="range" min={0} max={10} step={1}
              value={today[d.key]}
              onChange={e => { setToday(t => ({ ...t, [d.key]: Number(e.target.value) })); setSavedToday(false) }}
              style={{ flex: 1, accentColor: d.hue }}
              aria-label={d.label}
            />
            <span style={{ fontFamily: MONO, fontSize: 12, width: 20, textAlign: 'right', color: colorFor(today[d.key]) }}>{today[d.key]}</span>
          </div>
        ))}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', paddingTop: 4 }}>
          <button
            onClick={save}
            style={{ padding: '9px 18px', background: '#18181a', color: '#f7f7f4', borderRadius: 8, fontSize: 14, border: 'none', cursor: 'pointer' }}
          >
            {savedToday ? 'update today →' : 'grow today →'}
          </button>
          {savedToday && <span style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64' }}>saved, today</span>}
          {history.length > 0 && (
            <button onClick={reset} style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: 11, color: '#9a988f', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
              clear history
            </button>
          )}
        </div>
      </section>

      <p style={{ fontSize: 13, lineHeight: 1.6, color: '#6b6b64' }}>
        grounded in the displacement framework — health as the ground state, disease and stress as a
        distance from it. kin: <a href="/papers/anxiety" style={{ borderBottom: '1px solid #6b6b64' }}>anxiety as displacement</a>,{' '}
        <a href="/papers/dose-window" style={{ borderBottom: '1px solid #6b6b64' }}>the dose window</a>,{' '}
        <a href="/papers/recovery-time" style={{ borderBottom: '1px solid #6b6b64' }}>recovery time</a>. a seed, not a diagnosis — the fuller version (longer history, trends, comparison) is a build ahead.
      </p>
    </div>
  )
}
