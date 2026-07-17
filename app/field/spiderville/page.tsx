'use client'
import { useEffect, useRef, useState } from 'react'

// spiderville — spiders play a friendly match on a web; a little slug refs.
// the score is emergent and un-pre-computable: it has to be played (see /papers/sports).
// nobody gets squished. runs in your browser, keeps nothing.

const W = 360, H = 240
const N = 6
const TEAM = ['#db3a2a', '#3a6fbe'] // A (red) attacks right, B (blue) attacks left
const GOAL = 34

type Spider = { x: number; y: number; vx: number; vy: number; t: 0 | 1 }

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H1: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '16px 18px' }

export default function Spiderville() {
  const [score, setScore] = useState<[number, number]>([0, 0])
  const [whistle, setWhistle] = useState(false)
  const cvs = useRef<HTMLCanvasElement | null>(null)
  const spiders = useRef<Spider[]>([])
  const ball = useRef({ x: W / 2, y: H / 2, vx: 1, vy: 0.5 })
  const cheerRef = useRef(0)
  const scoreRef = useRef<[number, number]>([0, 0])
  const resetSig = useRef(0)

  useEffect(() => {
    const sp: Spider[] = []
    for (let i = 0; i < N; i++) sp.push({ x: W * (0.2 + 0.6 * (i % 2)), y: H * (0.15 + 0.7 * (i / N)), vx: 0, vy: 0, t: (i < N / 2 ? 0 : 1) as 0 | 1 })
    spiders.current = sp
    const ctx = cvs.current?.getContext('2d'); if (!ctx) return
    const rnd = () => Math.random() - 0.5
    let raf = 0

    const goal = (team: 0 | 1) => {
      scoreRef.current = team === 0 ? [scoreRef.current[0] + 1, scoreRef.current[1]] : [scoreRef.current[0], scoreRef.current[1] + 1]
      setScore([scoreRef.current[0], scoreRef.current[1]])
      setWhistle(true); window.setTimeout(() => setWhistle(false), 750)
      ball.current = { x: W / 2, y: H / 2, vx: rnd() * 3, vy: rnd() * 3 }
    }

    const loop = () => {
      const b = ball.current
      for (const s of spiders.current) {
        const dx = b.x - s.x, dy = b.y - s.y, d = Math.hypot(dx, dy) + 0.01
        s.vx += (dx / d) * 0.22 + rnd() * 0.45
        s.vy += (dy / d) * 0.22 + rnd() * 0.45
        const sm = Math.hypot(s.vx, s.vy), max = 2.4
        if (sm > max) { s.vx *= max / sm; s.vy *= max / sm }
        s.x += s.vx; s.y += s.vy
        if (s.x < 8 || s.x > W - 8) { s.vx *= -0.6; s.x = Math.max(8, Math.min(W - 8, s.x)) }
        if (s.y < 8 || s.y > H - 8) { s.vy *= -0.6; s.y = Math.max(8, Math.min(H - 8, s.y)) }
        const bd = Math.hypot(b.x - s.x, b.y - s.y)
        if (bd < 15) { const k = (15 - bd) * 0.28; b.vx += ((b.x - s.x) / (bd + 0.01)) * k + rnd() * 0.7; b.vy += ((b.y - s.y) / (bd + 0.01)) * k + rnd() * 0.7 }
      }
      if (cheerRef.current > 0) { b.vx += rnd() * 7; b.vy += rnd() * 7; cheerRef.current-- }
      b.vx *= 0.985; b.vy *= 0.985
      b.x += b.vx; b.y += b.vy
      if (b.y < 6 || b.y > H - 6) { b.vy *= -0.85; b.y = Math.max(6, Math.min(H - 6, b.y)) }
      const inGoal = Math.abs(b.y - H / 2) < GOAL
      if (b.x < 4) { if (inGoal) goal(1); else { b.vx *= -0.85; b.x = 4 } }
      if (b.x > W - 4) { if (inGoal) goal(0); else { b.vx *= -0.85; b.x = W - 4 } }
      draw(ctx)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [resetSig.current]) // eslint-disable-line react-hooks/exhaustive-deps

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, W, H)
    ctx.strokeStyle = 'rgba(24,24,26,0.06)'; ctx.lineWidth = 1
    for (let r = 24; r < 210; r += 24) { ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2); ctx.stroke() }
    for (let a = 0; a < 12; a++) { const ang = a / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.lineTo(W / 2 + Math.cos(ang) * 210, H / 2 + Math.sin(ang) * 210); ctx.stroke() }
    ctx.strokeStyle = 'rgba(24,24,26,0.22)'; ctx.lineWidth = 3
    ctx.beginPath(); ctx.moveTo(3, H / 2 - GOAL); ctx.lineTo(3, H / 2 + GOAL); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(W - 3, H / 2 - GOAL); ctx.lineTo(W - 3, H / 2 + GOAL); ctx.stroke()
    const b = ball.current
    ctx.fillStyle = 'rgba(110,196,228,0.95)'; ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill()
    for (const s of spiders.current) {
      ctx.strokeStyle = TEAM[s.t]; ctx.lineWidth = 1.2
      for (let l = 0; l < 8; l++) { const a = l / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(a) * 7, s.y + Math.sin(a) * 7); ctx.stroke() }
      ctx.fillStyle = TEAM[s.t]; ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.fill()
    }
    // slug ref, bottom-center
    ctx.fillStyle = '#9bbf6a'; ctx.beginPath(); ctx.ellipse(W / 2, H - 9, 13, 6, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#6f8f4a'; ctx.beginPath(); ctx.ellipse(W / 2 - 9, H - 11, 3, 4, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#2a2a26'; ctx.beginPath(); ctx.arc(W / 2 - 12, H - 14, 1.3, 0, Math.PI * 2); ctx.arc(W / 2 - 7, H - 14, 1.3, 0, Math.PI * 2); ctx.fill()
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// phronesis · spiderville</p>
        <h1 style={{ ...H1, fontSize: 38, lineHeight: 1.05 }}>spiderville</h1>
        <p style={{ color: '#52524c', fontSize: 16, lineHeight: 1.6 }}>Two teams of spiders play a friendly match on a web. A little slug refs from the touchline. The score is emergent — it can&rsquo;t be pre-computed, it has to be played. Nobody gets squished.</p>
      </header>

      <section style={PANEL} className="space-y-3">
        <div className="flex items-center justify-center gap-4" style={{ fontFamily: 'var(--font-mono), monospace', fontSize: 18 }}>
          <span style={{ color: TEAM[0], fontWeight: 600 }}>{score[0]}</span>
          <span style={{ color: '#6b6b64', fontSize: 14 }}>🐌 ref</span>
          <span style={{ color: TEAM[1], fontWeight: 600 }}>{score[1]}</span>
        </div>
        <div style={{ position: 'relative' }}>
          <canvas ref={cvs} width={W} height={H} style={{ width: '100%', maxWidth: W, borderRadius: 12, background: '#fcfcfa', display: 'block', margin: '0 auto', border: '1px solid rgba(24,24,26,0.08)' }} aria-label="spiders playing a match on a web, refereed by a slug" />
          {whistle && <div style={{ position: 'absolute', top: 8, left: 0, right: 0, textAlign: 'center', fontFamily: 'var(--font-mono), monospace', fontSize: 14, color: '#b45309' }}>fweee! 🐌 goal</div>}
        </div>
        <div className="flex justify-center gap-2">
          <button onClick={() => { cheerRef.current = 8 }} style={btn}>cheer</button>
          <button onClick={() => { scoreRef.current = [0, 0]; setScore([0, 0]); ball.current = { x: W / 2, y: H / 2, vx: 1, vy: 0.5 } }} style={btn}>new match</button>
        </div>
      </section>

      <section style={PANEL} className="space-y-2">
        <p style={LABEL}>// how to play</p>
        <p style={HOW}>a match between two teams of three spiders. the spiders play it; you spectate with two buttons.</p>
        <p style={HOW}><span style={MONO}>cheer</span> jolts the ball randomly for eight frames — the shove is unaimed and can help either side. <span style={MONO}>new match</span> sets the score to 0&ndash;0 and recenters the ball.</p>
        <p style={HOW}>the rest runs itself. every spider follows the same routine — drift toward the ball, nudge it on contact — so neither team aims anywhere; the colors only say which tally is whose. a goal is the ball crossing the marked gap at an edge: right edge counts for red, left for blue. the slug whistles, the ball recenters, play continues. there is no clock and no winning score.</p>
        <p style={HOW}>tip: save your cheer for when the ball sits near a goalmouth. the shove is big enough to finish the play — just not yours to aim.</p>
      </section>

      <p style={{ fontSize: 13, color: '#6b6b64', textAlign: 'center' }}>
        the un-pre-computable score, played not solved — <a href="/papers/sports" style={{ borderBottom: '1px solid #cfcfc7' }}>sports, the present sold</a>. present-only · keeps nothing
      </p>
    </div>
  )
}

const btn: React.CSSProperties = { padding: '7px 16px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.15)', background: 'rgba(255,255,255,0.7)', fontFamily: 'var(--font-mono), monospace', fontSize: 13, color: '#18181a', cursor: 'pointer' }
const HOW: React.CSSProperties = { color: '#52524c', fontSize: 14, lineHeight: 1.6, margin: 0 }
const MONO: React.CSSProperties = { fontFamily: 'var(--font-mono), monospace', fontSize: 13, color: '#18181a' }
