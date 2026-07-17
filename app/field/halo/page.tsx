'use client'
import { useEffect, useRef, useState } from 'react'

// halo — soccer with one center hoop. spiders knock the ball; put it through the
// ring (shoot or dunk) to score; the slug refs. a lil demo. keeps nothing.

const W = 360, H = 260, HOOP = 25
type Sp = { x: number; y: number; vx: number; vy: number }

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H1: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '16px 18px' }

export default function Halo() {
  const cvs = useRef<HTMLCanvasElement | null>(null)
  const sp = useRef<Sp[]>([])
  const ball = useRef({ x: 40, y: 40, vx: 2, vy: 1 })
  const cool = useRef(0)
  const cheer = useRef(0)
  const scoreRef = useRef(0)
  const [score, setScore] = useState(0)
  const [hoop, setHoop] = useState(false)

  useEffect(() => {
    const arr: Sp[] = []
    for (let i = 0; i < 5; i++) arr.push({ x: 30 + Math.random() * (W - 60), y: 30 + Math.random() * (H - 80), vx: 0, vy: 0 })
    sp.current = arr
    const ctx = cvs.current?.getContext('2d'); if (!ctx) return
    const r = () => Math.random() - 0.5
    let raf = 0
    const loop = () => {
      const b = ball.current
      for (const s of sp.current) {
        const dx = b.x - s.x, dy = b.y - s.y, d = Math.hypot(dx, dy) + 0.01
        s.vx += (dx / d) * 0.22 + r() * 0.4; s.vy += (dy / d) * 0.22 + r() * 0.4
        const m = Math.hypot(s.vx, s.vy); if (m > 2.4) { s.vx *= 2.4 / m; s.vy *= 2.4 / m }
        s.x += s.vx; s.y += s.vy
        if (s.x < 8 || s.x > W - 8) { s.vx *= -0.6; s.x = Math.max(8, Math.min(W - 8, s.x)) }
        if (s.y < 8 || s.y > H - 8) { s.vy *= -0.6; s.y = Math.max(8, Math.min(H - 8, s.y)) }
        const bd = Math.hypot(b.x - s.x, b.y - s.y)
        if (bd < 15) { const k = (15 - bd) * 0.3; b.vx += ((b.x - s.x) / (bd + 0.01)) * k + r() * 0.7; b.vy += ((b.y - s.y) / (bd + 0.01)) * k + r() * 0.7 }
      }
      if (cheer.current > 0) { b.vx += r() * 7; b.vy += r() * 7; cheer.current-- }
      b.vx *= 0.985; b.vy *= 0.985; b.x += b.vx; b.y += b.vy
      if (b.x < 6 || b.x > W - 6) { b.vx *= -0.85; b.x = Math.max(6, Math.min(W - 6, b.x)) }
      if (b.y < 6 || b.y > H - 6) { b.vy *= -0.85; b.y = Math.max(6, Math.min(H - 6, b.y)) }
      if (cool.current > 0) cool.current--
      const hd = Math.hypot(b.x - W / 2, b.y - H / 2)
      if (hd < HOOP - 6 && Math.hypot(b.vx, b.vy) > 1.2 && cool.current === 0) {
        scoreRef.current++; setScore(scoreRef.current); setHoop(true); window.setTimeout(() => setHoop(false), 700); cool.current = 70
        const a = Math.random() * Math.PI * 2; b.vx = Math.cos(a) * 4; b.vy = Math.sin(a) * 4
      }
      draw(ctx)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, W, H)
    ctx.strokeStyle = 'rgba(24,24,26,0.06)'; ctx.lineWidth = 1
    ctx.strokeRect(8, 8, W - 16, H - 16)
    // center hoop — a ring
    ctx.strokeStyle = '#db3a2a'; ctx.lineWidth = 3
    ctx.beginPath(); ctx.arc(W / 2, H / 2, HOOP, 0, Math.PI * 2); ctx.stroke()
    ctx.strokeStyle = 'rgba(219,58,42,0.3)'; ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.arc(W / 2, H / 2, HOOP - 6, 0, Math.PI * 2); ctx.stroke()
    const b = ball.current
    ctx.fillStyle = 'rgba(110,196,228,0.95)'; ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill()
    for (const s of sp.current) {
      ctx.strokeStyle = '#3a6fbe'; ctx.lineWidth = 1.2
      for (let l = 0; l < 8; l++) { const a = l / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(a) * 7, s.y + Math.sin(a) * 7); ctx.stroke() }
      ctx.fillStyle = '#3a6fbe'; ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.fill()
    }
    ctx.fillStyle = '#9bbf6a'; ctx.beginPath(); ctx.ellipse(W / 2, H - 8, 12, 5, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#2a2a26'; ctx.beginPath(); ctx.arc(W / 2 - 11, H - 12, 1.2, 0, Math.PI * 2); ctx.arc(W / 2 - 7, H - 12, 1.2, 0, Math.PI * 2); ctx.fill()
  }

  const btn: React.CSSProperties = { padding: '7px 16px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.15)', background: 'rgba(255,255,255,0.7)', fontFamily: 'var(--font-mono), monospace', fontSize: 13, color: '#18181a', cursor: 'pointer' }

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// phronesis · halo</p>
        <h1 style={{ ...H1, fontSize: 38, lineHeight: 1.05 }}>halo</h1>
        <p style={{ color: '#52524c', fontSize: 16, lineHeight: 1.6 }}>Soccer with one hoop, in the middle. Spiders knock the ball; put it through the ring — shoot or dunk — to score. The slug refs. A lil demo.</p>
      </header>
      <section style={PANEL} className="space-y-3">
        <div className="text-center" style={{ fontFamily: 'var(--font-mono), monospace', fontSize: 18 }}>
          <span style={{ color: '#db3a2a', fontWeight: 600 }}>{score}</span> <span style={{ color: '#6b6b64', fontSize: 14 }}>🐌 ref</span>
        </div>
        <div style={{ position: 'relative' }}>
          <canvas ref={cvs} width={W} height={H} style={{ width: '100%', maxWidth: W, borderRadius: 12, background: '#fcfcfa', display: 'block', margin: '0 auto', border: '1px solid rgba(24,24,26,0.08)' }} aria-label="spiders putting a ball through a center hoop, refereed by a slug" />
          {hoop && <div style={{ position: 'absolute', top: 8, left: 0, right: 0, textAlign: 'center', fontFamily: 'var(--font-mono), monospace', fontSize: 14, color: '#b45309' }}>fweee! 🐌 hoop!</div>}
        </div>
        <div className="flex justify-center gap-2">
          <button onClick={() => { cheer.current = 8 }} style={btn}>cheer</button>
          <button onClick={() => { scoreRef.current = 0; setScore(0); ball.current = { x: 40, y: 40, vx: 2, vy: 1 } }} style={btn}>new game</button>
        </div>
      </section>
      <section style={PANEL} className="space-y-2">
        <p style={LABEL}>// how to play</p>
        <div style={{ fontSize: 14, lineHeight: 1.7, color: '#3a3a36' }} className="space-y-2">
          <p>soccer with one hoop at midfield. five spiders bump a ball around a walled court; the ball passing through the ring is a goal.</p>
          <p>two buttons, no other input. <span style={{ fontFamily: 'var(--font-mono), monospace' }}>cheer</span> gives the ball a short burst of random kicks. <span style={{ fontFamily: 'var(--font-mono), monospace' }}>new game</span> resets the score to zero and returns the ball to its corner. the spiders steer themselves.</p>
          <p>one point each time the ball enters the inner ring while moving. after a goal the slug whistles, the ball relaunches from center in a random direction, and a brief cooldown passes before the next goal can count. play never stops on its own — the score climbs until new game clears it.</p>
          <p>tip: a slow ball inside the ring doesn&apos;t count. when it drifts near the hoop, cheer — the kicks add the speed a goal needs.</p>
        </div>
      </section>
      <p style={{ fontSize: 13, color: '#6b6b64', textAlign: 'center' }}>a game in the <a href="/field/spidro" style={{ borderBottom: '1px solid #cfcfc7' }}>spidro universe</a> · present-only · keeps nothing</p>
    </div>
  )
}
