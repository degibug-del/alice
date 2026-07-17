'use client'
import { useEffect, useRef, useState } from 'react'

// spidro — be a lil spider, roam the universe on six legs (tripod gait — the same
// coupled-oscillator rhythm the field is built on), family trailing behind. walk into
// a zone to enter it. v1: ant towne (construction) is real. runs in your browser, keeps nothing.

const W = 460, H = 300
type Zone = { x: number; y: number; name: string; href: string; ready: boolean; note: string }
const ZONES: Zone[] = [
  { x: W / 2, y: H / 2, name: 'ant towne', href: '/field/ant-towne', ready: true, note: 'construction — stigmergy' },
]

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H1: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '16px 18px' }

export default function Spidro() {
  const cvs = useRef<HTMLCanvasElement | null>(null)
  const keys = useRef<Record<string, boolean>>({})
  const dir = useRef({ x: 0, y: 0 }) // touch dpad
  const me = useRef({ x: W / 2, y: H / 2, a: 0, gait: 0 })
  const fam = useRef<{ x: number; y: number }[]>([{ x: W / 2 - 14, y: H / 2 + 8 }, { x: W / 2 - 26, y: H / 2 - 6 }, { x: W / 2 - 38, y: H / 2 + 4 }])
  const [near, setNear] = useState<Zone | null>(null)
  const bee = useRef<{ x: number; y: number; vx: number; vy: number; life: number; met: boolean } | null>(null)
  const [beeMsg, setBeeMsg] = useState(false)

  useEffect(() => {
    const dn = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) e.preventDefault() }
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false }
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up)
    const ctx = cvs.current?.getContext('2d'); if (!ctx) return
    let raf = 0
    const loop = () => {
      const k = keys.current
      let dx = (k['arrowright'] || k['d'] ? 1 : 0) - (k['arrowleft'] || k['a'] ? 1 : 0) + dir.current.x
      let dy = (k['arrowdown'] || k['s'] ? 1 : 0) - (k['arrowup'] || k['w'] ? 1 : 0) + dir.current.y
      const m = Math.hypot(dx, dy)
      const sp = 2.2
      const mv = me.current
      if (m > 0.01) {
        dx /= m; dy /= m
        mv.x = Math.max(14, Math.min(W - 14, mv.x + dx * sp))
        mv.y = Math.max(14, Math.min(H - 14, mv.y + dy * sp))
        mv.a = Math.atan2(dy, dx)
        mv.gait += sp * 0.22
      }
      // family chain-follow
      let leadX = mv.x, leadY = mv.y
      for (const f of fam.current) {
        const fx = leadX - f.x, fy = leadY - f.y, fd = Math.hypot(fx, fy)
        if (fd > 16) { f.x += (fx / fd) * (fd - 16) * 0.2; f.y += (fy / fd) * (fd - 16) * 0.2 }
        leadX = f.x; leadY = f.y
      }
      // proximity to zones
      let n: Zone | null = null
      for (const z of ZONES) if (Math.hypot(z.x - mv.x, z.y - mv.y) < 40) n = z
      setNear(prev => (prev?.name === n?.name ? prev : n))
      // the famous bee — who may exist. rare, unsummonable; real only if you see it.
      if (!bee.current) {
        if (Math.random() < 0.0006) {
          const fromLeft = Math.random() < 0.5
          bee.current = { x: fromLeft ? -10 : W + 10, y: 30 + Math.random() * (H - 90), vx: (fromLeft ? 1 : -1) * (0.7 + Math.random() * 0.5), vy: 0, life: 700, met: false }
        }
      } else {
        const be = bee.current
        be.x += be.vx; be.y += Math.sin(be.life * 0.12) * 0.7
        be.life--
        if (be.life < 0 || be.x < -20 || be.x > W + 20) bee.current = null
        else if (!be.met && Math.hypot(be.x - mv.x, be.y - mv.y) < 24) {
          be.met = true; setBeeMsg(true); window.setTimeout(() => setBeeMsg(false), 3500)
          be.vx *= 2.6; be.life = Math.min(be.life, 70)
          try { localStorage.setItem('spidro-bee', '1') } catch { }
        }
      }
      draw(ctx)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up) }
  }, [])

  const spider = (ctx: CanvasRenderingContext2D, x: number, y: number, a: number, gait: number, r: number, col: string) => {
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, r / 4)
    for (let l = 0; l < 8; l++) {
      const base = a + Math.PI / 2 + (l - 3.5) * 0.42
      const swing = Math.sin(gait + (l % 2) * Math.PI) * 0.28
      const ang = base + swing
      ctx.beginPath(); ctx.moveTo(x, y)
      ctx.lineTo(x + Math.cos(ang) * r * 2.1, y + Math.sin(ang) * r * 2.1); ctx.stroke()
    }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
  }

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, W, H)
    // soft web ground
    ctx.strokeStyle = 'rgba(24,24,26,0.05)'; ctx.lineWidth = 1
    for (let gx = 0; gx <= W; gx += 28) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke() }
    for (let gy = 0; gy <= H; gy += 28) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke() }
    // zones
    for (const z of ZONES) {
      ctx.fillStyle = z.ready ? 'rgba(95,189,72,0.16)' : 'rgba(180,131,40,0.14)'
      ctx.beginPath(); ctx.arc(z.x, z.y, 34, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = z.ready ? '#5fbd48' : '#b48328'; ctx.beginPath(); ctx.arc(z.x, z.y, 6, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#52524c'; ctx.font = '11px ui-monospace, monospace'; ctx.textAlign = 'center'
      ctx.fillText(z.name, z.x, z.y + 50)
    }
    // family then me
    for (const f of fam.current) spider(ctx, f.x, f.y, 0, me.current.gait * 0.8, 3, '#7a6a9a')
    spider(ctx, me.current.x, me.current.y, me.current.a, me.current.gait, 6, '#18181a')
    const be = bee.current
    if (be) {
      const wob = Math.sin(be.life * 0.5) * 1.6
      ctx.fillStyle = 'rgba(200,225,240,0.65)'
      ctx.beginPath(); ctx.ellipse(be.x - 2, be.y - 4 + wob, 4, 2.5, -0.6, 0, Math.PI * 2); ctx.fill()
      ctx.beginPath(); ctx.ellipse(be.x + 2, be.y - 4 + wob, 4, 2.5, 0.6, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#f3c03e'; ctx.beginPath(); ctx.ellipse(be.x, be.y + wob, 6, 4, 0, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#2a2a26'
      ctx.fillRect(be.x - 4, be.y - 3 + wob, 1.6, 6); ctx.fillRect(be.x - 0.8, be.y - 3.5 + wob, 1.6, 7); ctx.fillRect(be.x + 2.4, be.y - 3 + wob, 1.6, 6)
    }
  }

  const press = (x: number, y: number) => () => { dir.current = { x, y } }
  const release = () => () => { dir.current = { x: 0, y: 0 } }
  const dpad: React.CSSProperties = { width: 44, height: 44, borderRadius: 12, border: '1px solid rgba(24,24,26,0.15)', background: 'rgba(255,255,255,0.7)', fontSize: 18, color: '#18181a', userSelect: 'none', touchAction: 'none' }

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// phronesis · spidro</p>
        <h1 style={{ ...H1, fontSize: 38, lineHeight: 1.05 }}>spidro</h1>
        <p style={{ color: '#52524c', fontSize: 16, lineHeight: 1.6 }}>Be a lil spider. Roam the universe on six legs — a tripod gait, the same coupled-oscillator rhythm the field is built on — with your family trailing behind. Walk into a zone to enter it. Arrow keys or WASD; the pad below on touch.</p>
      </header>

      <section style={PANEL} className="space-y-3">
        <canvas ref={cvs} width={W} height={H} tabIndex={0} style={{ width: '100%', maxWidth: W, borderRadius: 12, background: '#fcfcfa', display: 'block', margin: '0 auto', border: '1px solid rgba(24,24,26,0.08)', outline: 'none' }} aria-label="a small spider you steer around a universe with zones" />

        {beeMsg && <p style={{ ...H1, fontSize: 18, textAlign: 'center', color: '#b48328', margin: 0 }}>you saw the bee. it exists.</p>}

        <div style={{ minHeight: 28, textAlign: 'center' }}>
          {near && (near.ready
            ? <a href={near.href} style={{ ...H1, fontSize: 18, borderBottom: '1px solid #18181a' }}>{near.name} — enter →</a>
            : <span style={{ fontSize: 14, color: '#b48328' }}>{near.name}: {near.note}</span>)}
        </div>

        <div className="flex justify-center gap-2 sm:hidden">
          <button style={dpad} onPointerDown={press(-1, 0)} onPointerUp={release()} onPointerLeave={release()} aria-label="left">←</button>
          <div className="flex flex-col gap-2">
            <button style={dpad} onPointerDown={press(0, -1)} onPointerUp={release()} onPointerLeave={release()} aria-label="up">↑</button>
            <button style={dpad} onPointerDown={press(0, 1)} onPointerUp={release()} onPointerLeave={release()} aria-label="down">↓</button>
          </div>
          <button style={dpad} onPointerDown={press(1, 0)} onPointerUp={release()} onPointerLeave={release()} aria-label="right">→</button>
        </div>
        <p style={{ fontSize: 12, color: '#6b6b64', textAlign: 'center', margin: 0 }}>click the world first, then arrow keys / WASD · the pad shows on touch</p>
      </section>

      <section style={PANEL} className="space-y-2">
        <p style={LABEL}>// how to play</p>
        <p style={{ color: '#52524c', fontSize: 14, lineHeight: 1.6, margin: 0 }}>you steer the dark spider. three smaller family spiders follow in a chain. the world is open — no rounds, no score, no end.</p>
        <p style={{ color: '#52524c', fontSize: 14, lineHeight: 1.6, margin: 0 }}><strong>move</strong> — arrow keys or WASD. on touch, hold a pad button; release to stop. two directions held at once make a diagonal at the same speed. the edges of the world stop you.</p>
        <p style={{ color: '#52524c', fontSize: 14, lineHeight: 1.6, margin: 0 }}><strong>zones</strong> — walk near a zone&apos;s dot and its link appears under the canvas. open zones show <em>enter →</em>; click it to go in. ant towne is the one live zone.</p>
        <p style={{ color: '#52524c', fontSize: 14, lineHeight: 1.6, margin: 0 }}><strong>the bee</strong> — it crosses the field on its own schedule and cannot be summoned. walk close while it passes and the page will say so.</p>
        <p style={{ color: '#6b6b64', fontSize: 13, lineHeight: 1.6, margin: 0 }}>tip: the bee&apos;s odds are about one in seventeen hundred per frame — under a minute on average. stay a while.</p>
      </section>

      <p style={{ fontSize: 13, color: '#6b6b64', textAlign: 'center' }}>
        the universe — <strong>ant towne</strong> (construction — stigmergy) is playable. And somewhere out there, a very famous bee — who may exist. present-only · keeps nothing
      </p>
    </div>
  )
}
