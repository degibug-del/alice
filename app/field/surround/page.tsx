'use client'
import { useEffect, useRef, useState } from 'react'

// the surround — the two-term relation, shown via the relativity of motion. A dot
// (the "self") moves across a canvas. Its velocity in the absolute is unreadable;
// only its velocity relative to a chosen reference frame — the surround — has a
// value. Move the frame and the same dot reads fast, slow, or reversed. Set the
// frame to co-move and the reading collapses to zero: no surround, no reading.
// Pure client-side canvas. Zero network, zero storage. Deterministic given the
// controls. This is kinematic relativity (Galileo; Einstein 1905), presented as
// the long-established result it is — not an original claim.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

// The dot's absolute velocity (px/s). Chosen once, then hidden — the visitor
// never reads it. Only dotV − frameV is ever shown.
const DOT_V = 90

export default function Surround() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [frameUi, setFrameUi] = useState(0)
  const frameV = useRef(0)
  const relEl = useRef<HTMLSpanElement | null>(null)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = 640, H_ = 300, PANE = H_ / 2
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = W * dpr
    canvas.height = H_ * dpr
    ctx.scale(dpr, dpr)

    // Two paths track the dot's absolute displacement and the frame's, in a shared
    // world coordinate. Top pane draws from the ground (origin fixed to the world).
    // Bottom pane draws from the frame (origin fixed to the frame marker) — the same
    // motion, re-referenced. Both wrap modulo W so the scene never runs off-screen.
    let dotX = W * 0.2   // dot's absolute position
    let frameX = W * 0.2 // frame marker's absolute position
    const Y_DOT = PANE * 0.5
    const Y_FRAME = PANE * 0.5

    const wrap = (x: number) => ((x % W) + W) % W

    const drawMarker = (cx: number, cy: number, r: number, fill: string, ring?: boolean) => {
      if (ring) {
        ctx.strokeStyle = fill
        ctx.lineWidth = 2
        ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.stroke()
      }
      ctx.fillStyle = fill
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill()
    }

    // faint vertical tick ladder, so motion is visible against a scale
    const ladder = (yTop: number, yBot: number, offset: number) => {
      ctx.strokeStyle = 'rgba(24,24,26,0.07)'
      ctx.lineWidth = 1
      for (let gx = -offset % 40; gx < W; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, yTop); ctx.lineTo(gx, yBot); ctx.stroke()
      }
    }

    let raf = 0, last = performance.now()
    const loop = (now: number) => {
      let dt = (now - last) / 1000; last = now; dt = Math.min(0.05, dt)
      const fv = frameV.current

      dotX = wrap(dotX + DOT_V * dt)
      frameX = wrap(frameX + fv * dt)

      const relV = DOT_V - fv

      ctx.clearRect(0, 0, W, H_)

      // divider between the two panes
      ctx.strokeStyle = 'rgba(24,24,26,0.14)'
      ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(0, PANE); ctx.lineTo(W, PANE); ctx.stroke()

      // ---- top pane: from the ground ----
      // world origin fixed. The dot moves at its absolute rate; the frame marker
      // drifts at the frame rate. The visitor sees two motions but cannot read the
      // dot's number — only the gap between them carries meaning.
      ladder(8, PANE - 8, frameX)
      drawMarker(dotX, Y_DOT, 8, '#db3a2a')
      drawMarker(frameX, Y_FRAME, 7, '#3a6fbe', true)

      // ---- bottom pane: from the frame ----
      // origin fixed to the frame marker. The frame sits still by construction; the
      // dot moves at exactly the relative velocity. Same motion, re-referenced.
      const yOff = PANE
      const dotRel = wrap(dotX - frameX + W * 0.2)
      const frameRel = W * 0.2
      // ladder is anchored to the frame here, so it stands still with it
      ctx.save()
      ctx.strokeStyle = 'rgba(24,24,26,0.07)'
      ctx.lineWidth = 1
      for (let gx = W * 0.2 % 40; gx < W; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, yOff + 8); ctx.lineTo(gx, yOff + PANE - 8); ctx.stroke()
      }
      ctx.restore()
      drawMarker(dotRel, yOff + Y_DOT, 8, '#db3a2a')
      drawMarker(frameRel, yOff + Y_FRAME, 7, '#3a6fbe', true)

      // readout — the ONLY velocity number on the page. Signed, mono, px/s.
      if (relEl.current) {
        const sign = relV > 0 ? '+' : relV < 0 ? '−' : '±'
        relEl.current.textContent = `${sign}${Math.abs(relV).toFixed(0)}`
      }

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const setFrame = (v: number) => {
    setFrameUi(v)
    frameV.current = v
    setCollapsed(Math.abs(DOT_V - v) < 0.5)
  }

  const relNow = DOT_V - frameUi

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · the surround</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the surround</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>Velocity is a two-term relation. The dot moves, but its speed has no absolute value — only a value relative to a frame you choose. The frame is the surround. Move it and the same dot reads fast, slow, or reversed.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Top pane: the same motion seen from the ground. Bottom pane: seen from the chosen frame. The red dot is the self; the blue ringed marker is the reference frame."
          style={{ width: '100%', maxWidth: 640, display: 'block', margin: '0 auto', borderRadius: 10 }}
        />

        <div className="flex justify-between" style={{ fontSize: 11, color: '#6b6b64' }}>
          <span style={LABEL}>from the ground</span>
          <span style={LABEL}>from the frame</span>
        </div>

        <div>
          <div className="flex justify-between" style={{ fontSize: 12, color: '#6b6b64' }}>
            <span>reference-frame velocity — the surround</span>
            <span style={{ fontFamily: MONO, color: '#18181a' }}>{frameUi > 0 ? '+' : frameUi < 0 ? '−' : ''}{Math.abs(frameUi).toFixed(0)} px/s</span>
          </div>
          <input
            type="range" min="-40" max="180" step="1" value={frameUi}
            onChange={(e) => setFrame(parseFloat(e.target.value))}
            aria-label="reference-frame velocity, the surround" style={{ width: '100%' }}
          />
        </div>

        <div className="flex items-baseline gap-3 flex-wrap">
          <p style={{ ...LABEL, fontSize: 10 }}>dot velocity · relative to the frame</p>
          <p style={{ margin: 0, fontFamily: MONO, fontSize: 26, color: '#18181a' }}>
            <span ref={relEl}>{relNow > 0 ? '+' : relNow < 0 ? '−' : '±'}{Math.abs(relNow).toFixed(0)}</span>
            <span style={{ fontSize: 14, color: '#6b6b64' }}> px/s</span>
          </p>
        </div>

        <button
          onClick={() => setFrame(DOT_V)}
          style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
          co-move with the dot →
        </button>

        {collapsed && (
          <div style={{ ...PANEL, background: 'rgba(219,58,42,0.06)', borderColor: 'rgba(219,58,42,0.3)', padding: '14px 18px' }}>
            <p style={{ ...LABEL, color: '#9a3a2a', fontSize: 10 }}>// reading collapsed</p>
            <p style={{ margin: '6px 0 0', fontSize: 15, lineHeight: 1.55, color: '#26302f' }}>Reference collapsed onto the self. Same velocity, so the relative reading is zero — no surround, no reading. The dot still moves; there is simply nothing to move against.</p>
          </div>
        )}
      </section>

      <section className="space-y-2">
        <p style={LABEL}>// the point</p>
        <p style={{ ...H, fontSize: 19, lineHeight: 1.5, margin: 0 }}>the dot&apos;s motion never changed. only the frame did — and the reading is whatever the frame makes it. there is no privileged frame, so the readout has no absolute value.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13.5, color: '#52524c', lineHeight: 1.65 }}>
        <p style={LABEL}>// what this is</p>
        <p style={{ margin: 0 }}>This is kinematic relativity, established long ago — Galileo&apos;s ship, made exact by Einstein in 1905. Velocity is a two-term relation: a body has a velocity <em>relative to</em> a frame, never on its own. Choose the frame and you fix the reading; there is no absolute rest to measure against. The two panes show one motion twice — from the ground and from the frame — reading differently because reading needs a second term.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// one honest caveat</p>
        <p style={{ margin: 0 }}>Acceleration is different. An accelerating frame reveals itself — inertial forces you can feel from inside, no outside reference needed — so not all self-state is frame-relative. The fully general claim, that <em>any</em> reading needs a surround, is information-theoretic rather than kinematic (Landauer; Bennett) — a proposal argued in the paper, not something this demonstration proves.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// kin</p>
        <p style={{ margin: 0 }}>
          <a href="/papers/the-surround/" style={{ borderBottom: '1px solid #6b6b64' }}>the surround</a> — the paper ·{' '}
          <a href="/field/proprioception" style={{ borderBottom: '1px solid #6b6b64' }}>proprioception</a> — self-state, read completely ·{' '}
          <a href="/papers/perception-minus/" style={{ borderBottom: '1px solid #6b6b64' }}>perception minus</a> — the subtracted term
        </p>
      </section>
    </div>
  )
}
