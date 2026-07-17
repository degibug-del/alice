'use client'
import { useCallback, useEffect, useRef, useState } from 'react'

// the minus sign — the subtraction, demonstrated on yourself. A canvas Müller-Lyer
// (1889): two horizontal shafts, equal drawn length, fins out vs fins in. LOOK:
// they read unequal. MEASURE: a ruler overlay proves them equal; a slider lets you
// null the illusion and counts what that costs in px. LOOK AGAIN: still unequal.
// Knowing doesn't straighten it. Deterministic, browser-only, keeps nothing.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

// Drawing space. Logical px — the numbers the ruler reports.
const W = 600
const CH = 280
const BASE = 260 // both shafts start at this length
const TOP_Y = 84
const BOT_Y = 196
const FIN = 30
const ANG = Math.PI / 4
const CANVAS_MONO = '12px ui-monospace, SFMono-Regular, Menlo, monospace'

// One shaft with fins. out=true: fins open outward (reads longer).
// out=false: fins fold back over the shaft (reads shorter). Pure geometry.
function drawShaft(ctx: CanvasRenderingContext2D, cx: number, y: number, len: number, out: boolean) {
  const x1 = cx - len / 2
  const x2 = cx + len / 2
  const dx = FIN * Math.cos(ANG)
  const dy = FIN * Math.sin(ANG)
  const s = out ? -1 : 1
  ctx.beginPath()
  ctx.moveTo(x1, y); ctx.lineTo(x2, y)
  ctx.moveTo(x1, y); ctx.lineTo(x1 + s * dx, y - dy)
  ctx.moveTo(x1, y); ctx.lineTo(x1 + s * dx, y + dy)
  ctx.moveTo(x2, y); ctx.lineTo(x2 - s * dx, y - dy)
  ctx.moveTo(x2, y); ctx.lineTo(x2 - s * dx, y + dy)
  ctx.stroke()
}

export default function Minus() {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const [measure, setMeasure] = useState(false)
  const [adjust, setAdjust] = useState(0) // px added to the lower shaft by the visitor

  // Static scene per state — one draw per change, no animation loop.
  const draw = useCallback(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(CH * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, CH)

    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#18181a'
    drawShaft(ctx, W / 2, TOP_Y, BASE, true)
    drawShaft(ctx, W / 2, BOT_Y, BASE + adjust, false)

    if (measure) {
      // guides through the upper shaft's endpoints — alignment made visible
      ctx.save()
      ctx.strokeStyle = '#3a6fbe'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 4])
      for (const x of [W / 2 - BASE / 2, W / 2 + BASE / 2]) {
        ctx.beginPath(); ctx.moveTo(x, 56); ctx.lineTo(x, 224); ctx.stroke()
      }
      ctx.setLineDash([])
      // ruler on the midline, a tick every 20 px, a taller one every 100
      ctx.strokeStyle = '#6b6b64'
      ctx.beginPath()
      ctx.moveTo(30, 140); ctx.lineTo(W - 30, 140)
      for (let x = 30; x <= W - 30; x += 20) {
        ctx.moveTo(x, 140); ctx.lineTo(x, 140 - ((x - 30) % 100 === 0 ? 8 : 4))
      }
      ctx.stroke()
      // the numbers
      ctx.fillStyle = '#18181a'
      ctx.font = CANVAS_MONO
      ctx.textAlign = 'center'
      ctx.fillText(`${BASE} px`, W / 2, TOP_Y - 34)
      ctx.fillText(`${BASE + adjust} px`, W / 2, BOT_Y + 44)
      ctx.restore()
    }
  }, [measure, adjust])

  useEffect(() => { draw() }, [draw])

  const tab = (active: boolean): React.CSSProperties => ({
    padding: '6px 15px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.14)', cursor: 'pointer', fontFamily: MONO, fontSize: 13,
    background: active ? '#18181a' : 'rgba(255,255,255,0.6)', color: active ? '#fcfcfa' : '#18181a',
  })

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · the minus sign</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the minus sign</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>Two shafts. They start equal. The fins differ — one pair opens outward, one folds in — and the shafts read unequal. Three moves: look. Measure — the ruler proves them equal, or slide the lower shaft until the pair looks equal and the ruler counts what that took in px. Look again. Deterministic, browser-only, keeps nothing.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <p style={LABEL}>// look</p>
        <canvas
          ref={ref}
          role="img"
          aria-label={`Müller-Lyer figure: upper shaft ${BASE} px with fins out, lower shaft ${BASE + adjust} px with fins in${measure ? ', ruler overlay on' : ''}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
        />

        <div className="space-y-1.5">
          <p style={LABEL}>// measure</p>
          <div className="flex items-center gap-2 flex-wrap">
            <button style={tab(measure)} aria-pressed={measure} onClick={() => setMeasure(m => !m)}>{measure ? 'ruler on' : 'ruler off'}</button>
            {adjust !== 0 && <button style={tab(false)} onClick={() => setAdjust(0)}>reset to equal</button>}
          </div>
        </div>

        <div className="space-y-1.5">
          <p style={LABEL}>// null — slide the lower shaft until the pair looks equal</p>
          <input
            type="range" min={-80} max={80} step={1} value={adjust}
            onChange={e => setAdjust(Number(e.target.value))}
            aria-label="adjust the lower shaft length in px"
            style={{ width: '100%', accentColor: '#18181a' }}
          />
        </div>

        {measure && (
          <p style={{ fontFamily: MONO, fontSize: 13, color: '#18181a', margin: 0 }}>
            upper {BASE} px · lower {BASE + adjust} px · {adjust === 0 ? 'equal.' : `you made the lower shaft ${Math.abs(adjust)} px ${adjust > 0 ? 'longer' : 'shorter'} — your illusion, in px.`}
          </p>
        )}
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#52524c', lineHeight: 1.6 }}>
        <p style={LABEL}>// look again</p>
        <p style={{ margin: 0 }}>Ruler off. The shafts still read unequal. Knowing doesn&apos;t straighten it. Perception subtracts the narrator — in both directions: your knowledge can&apos;t reach down into the percept, and the percept&apos;s verdict comes up without asking you.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// the frame</p>
        <p style={{ margin: 0 }}>This is one classic illusion — Müller-Lyer, 1889 — the standard demonstration that perception keeps computing its own answer under your knowledge. The usual name for that is encapsulation (Fodor, 1983; Pylyshyn, 1999), and it is a proposal, argued in both directions: Firestone &amp; Scholl (2016) make the broader case — that cognition doesn&apos;t reach into perception at all — and the field replied at length. A few sturdy illusions like this one are the agreed ground; how far the seal extends is the live dispute. The paper: <a href="/papers/perception-minus/" style={{ borderBottom: '1px solid #6b6b64' }}>perception minus</a>. Kin: <a href="/papers/introspection-ceiling/" style={{ borderBottom: '1px solid #6b6b64' }}>the introspection ceiling</a>, <a href="/field/proprioception" style={{ borderBottom: '1px solid #6b6b64' }}>proprioception</a>.</p>
      </section>
    </div>
  )
}
