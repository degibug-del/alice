'use client'
import { useEffect, useRef, useState } from 'react'

// five-team-platter — a hexagonal pitch. five teams hold five sides; the sixth
// side holds one shared goal, guarded by a squad of goalkeepers — orange shirts,
// one of them (pink) allowed to use hands at a time. six balls in play at once,
// so it never gridlocks at the mouth. the goal itself rotates to a new edge each
// time one goes in — every team takes a turn defending. you steer one player on
// the blue team; everyone else plays themselves. a lil demo. runs entirely in
// the browser, keeps nothing.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.38)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, boxShadow: '0 8px 40px rgba(24,24,26,0.06)', padding: '18px 20px' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />
const MONO = 'var(--font-mono), monospace'

const W = 520, HH = 480, CX = 260, CY = 240, R = 200
const TEAM_COLORS = ['#3a6fbe', '#5fbd48', '#db3a2a', '#f3c03e', '#c05fd6']
const KEEPER_ORANGE = '#e2711d', KEEPER_PINK = '#e35fa0'
const N_PLAYERS_PER_TEAM = 3, N_KEEPERS = 7, N_BALLS = 6
const GOAL_HALF_WIDTH = 46
const KICK_RANGE = 15, KICK_SPEED = 3.1, KEEPER_RANGE = 13, HOME_PULL = 0.55

type V = { x: number; y: number }
type Ball = { x: number; y: number; vx: number; vy: number; lastTeam: number | null; cooldown: number }
type Player = { team: number; x: number; y: number; homeX: number; homeY: number; human?: boolean; hands?: boolean; cooldown: number }

const deg = (d: number) => (d * Math.PI) / 180
const VERTS: V[] = Array.from({ length: 6 }, (_, i) => {
  const a = deg(-120 + 60 * i)
  return { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a) }
})
const EDGES = Array.from({ length: 6 }, (_, e) => {
  const A = VERTS[e], B = VERTS[(e + 1) % 6]
  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2
  const nx = mx - CX, ny = my - CY, nlen = Math.hypot(nx, ny)
  const N = { x: nx / nlen, y: ny / nlen }
  const Dx = B.x - A.x, Dy = B.y - A.y, dlen = Math.hypot(Dx, Dy)
  return { A, B, mid: { x: mx, y: my }, N, D: { x: Dx / dlen, y: Dy / dlen }, len: dlen }
})

function randBallSpeed() { const a = Math.random() * Math.PI * 2; const s = 0.6 + Math.random() * 0.6; return { vx: Math.cos(a) * s, vy: Math.sin(a) * s } }
function newBall(): Ball { const v = randBallSpeed(); return { x: CX + (Math.random() - 0.5) * 60, y: CY + (Math.random() - 0.5) * 60, vx: v.vx, vy: v.vy, lastTeam: null, cooldown: 0 } }

// lay out every player fresh for a given goal edge: the 5 non-goal edges (in
// increasing index order) go to teams 0..4 in order, and the keeper squad takes
// the goal edge. called at mount and again every time the goal rotates.
function layoutFor(goalEdge: number): Player[] {
  const ps: Player[] = []
  const attackEdges = [0, 1, 2, 3, 4, 5].filter(e => e !== goalEdge)
  attackEdges.forEach((edgeIdx, t) => {
    const edge = EDGES[edgeIdx]
    for (let i = 0; i < N_PLAYERS_PER_TEAM; i++) {
      const along = (i + 1) / (N_PLAYERS_PER_TEAM + 1)
      const px = edge.A.x + (edge.B.x - edge.A.x) * along - edge.N.x * 30
      const py = edge.A.y + (edge.B.y - edge.A.y) * along - edge.N.y * 30
      ps.push({ team: t, x: px, y: py, homeX: px, homeY: py, human: t === 0 && i === 0, cooldown: 0 })
    }
  })
  const ge = EDGES[goalEdge]
  for (let i = 0; i < N_KEEPERS; i++) {
    const along = (i + 1) / (N_KEEPERS + 1)
    const px = ge.A.x + (ge.B.x - ge.A.x) * along - ge.N.x * 24
    const py = ge.A.y + (ge.B.y - ge.A.y) * along - ge.N.y * 24
    ps.push({ team: -1, x: px, y: py, homeX: px, homeY: py, hands: i === 0, cooldown: 0 })
  }
  return ps
}

export default function FiveTeamPlatter() {
  const cv = useRef<HTMLCanvasElement | null>(null)
  const balls = useRef<Ball[]>(Array.from({ length: N_BALLS }, newBall))
  const players = useRef<Player[]>([])
  const goalEdge = useRef(0)
  const keys = useRef<Record<string, boolean>>({})
  const [score, setScore] = useState<number[]>([0, 0, 0, 0, 0])
  const [running, setRunning] = useState(true)
  const [round, setRound] = useState(1)

  useEffect(() => {
    if (players.current.length === 0) players.current = layoutFor(goalEdge.current)

    const dn = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) e.preventDefault() }
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false }
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up)

    const ctx = cv.current!.getContext('2d')!
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.current!.width = W * dpr; cv.current!.height = HH * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const kick = (b: Ball, fromX: number, fromY: number, team: number) => {
      if (b.cooldown > 0) return
      const ge = EDGES[goalEdge.current]
      const along = (Math.random() * 2 - 1) * GOAL_HALF_WIDTH * 0.85
      const gx = ge.mid.x + ge.D.x * along, gy = ge.mid.y + ge.D.y * along
      const spread = (Math.random() - 0.5) * 0.3
      let ang = Math.atan2(gy - fromY, gx - fromX) + spread
      b.vx = Math.cos(ang) * KICK_SPEED; b.vy = Math.sin(ang) * KICK_SPEED
      b.lastTeam = team; b.cooldown = 14
    }
    const deflect = (b: Ball, fromX: number, fromY: number, power: number) => {
      if (b.cooldown > 0) return
      const away = Math.atan2(b.y - fromY, b.x - fromX) + (Math.random() - 0.5) * 0.3
      b.vx = Math.cos(away) * KICK_SPEED * power; b.vy = Math.sin(away) * KICK_SPEED * power
      b.cooldown = 10
    }
    const rotateGoal = () => {
      goalEdge.current = (goalEdge.current + 1) % 6
      players.current = layoutFor(goalEdge.current)
      setRound(r => r + 1)
    }

    let raf = 0
    const loop = () => {
      if (running) {
        const ps = players.current, bs = balls.current
        const human = ps.find(p => p.human)
        if (human) {
          let dx = (keys.current['arrowright'] || keys.current['d'] ? 1 : 0) - (keys.current['arrowleft'] || keys.current['a'] ? 1 : 0)
          let dy = (keys.current['arrowdown'] || keys.current['s'] ? 1 : 0) - (keys.current['arrowup'] || keys.current['w'] ? 1 : 0)
          const m = Math.hypot(dx, dy)
          if (m > 0.01) { dx /= m; dy /= m; human.x += dx * 2.6; human.y += dy * 2.6 }
        }
        for (const p of ps) {
          if (p.cooldown > 0) p.cooldown--
          if (p.human) continue
          if (p.team === -1) {
            const gmid = EDGES[goalEdge.current].mid
            let near: Ball | null = null, nd = 9999
            for (const b of bs) { const d = Math.hypot(b.x - gmid.x, b.y - gmid.y); if (d < 110 && d < nd) { nd = d; near = b } }
            const tx = near ? near.x : p.homeX, ty = near ? near.y : p.homeY
            const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy)
            if (d > 2) { p.x += (dx / d) * 2.0; p.y += (dy / d) * 2.0 }
            if (near) { const bd = Math.hypot(near.x - p.x, near.y - p.y); if (bd < KEEPER_RANGE) deflect(near, p.x, p.y, p.hands ? 0.9 : 0.55) }
          } else {
            let near: Ball | null = null, nd = 9999
            for (const b of bs) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < nd) { nd = d; near = b } }
            if (near && nd < 170) {
              const dx = near.x - p.x, dy = near.y - p.y, d = Math.hypot(dx, dy)
              if (d > 1) { p.x += (dx / d) * 1.9; p.y += (dy / d) * 1.9 }
              if (d < KICK_RANGE) kick(near, p.x, p.y, p.team)
            } else {
              const dx = p.homeX - p.x, dy = p.homeY - p.y, d = Math.hypot(dx, dy)
              if (d > 2) { p.x += (dx / d) * HOME_PULL; p.y += (dy / d) * HOME_PULL }
            }
          }
        }
        for (const b of bs) {
          if (b.cooldown > 0) b.cooldown--
          b.vx *= 0.994; b.vy *= 0.994
          b.x += b.vx; b.y += b.vy
          for (let e = 0; e < 6; e++) {
            const E = EDGES[e]
            const rel = { x: b.x - E.A.x, y: b.y - E.A.y }
            const signed = rel.x * E.N.x + rel.y * E.N.y
            if (signed > -6) {
              const along = rel.x * E.D.x + rel.y * E.D.y
              const inGoal = e === goalEdge.current && Math.abs(along - E.len / 2) < GOAL_HALF_WIDTH
              if (inGoal && signed > 10) {
                if (b.lastTeam !== null) setScore(s => { const n = [...s]; n[b.lastTeam!]++; return n })
                const nb = newBall(); b.x = nb.x; b.y = nb.y; b.vx = nb.vx; b.vy = nb.vy; b.lastTeam = null; b.cooldown = 20
                rotateGoal()
                break
              } else if (!inGoal && along > 0 && along < E.len && signed > -6) {
                const vn = b.vx * E.N.x + b.vy * E.N.y
                b.vx -= 2 * vn * E.N.x; b.vy -= 2 * vn * E.N.y
                b.x -= E.N.x * (signed + 6); b.y -= E.N.y * (signed + 6)
              }
            }
          }
        }
      }
      // draw
      ctx.clearRect(0, 0, W, HH)
      ctx.fillStyle = 'rgba(95,189,72,0.05)'
      ctx.beginPath(); VERTS.forEach((v, i) => (i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y))); ctx.closePath(); ctx.fill()
      ctx.strokeStyle = 'rgba(24,24,26,0.18)'; ctx.lineWidth = 2
      ctx.beginPath(); VERTS.forEach((v, i) => (i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y))); ctx.closePath(); ctx.stroke()
      // team zone tint — derived live from each player's current edge, since teams rotate
      const attackEdges = [0, 1, 2, 3, 4, 5].filter(e => e !== goalEdge.current)
      attackEdges.forEach((edgeIdx, t) => {
        const E = EDGES[edgeIdx]
        ctx.strokeStyle = TEAM_COLORS[t]; ctx.lineWidth = 4; ctx.globalAlpha = 0.55
        ctx.beginPath(); ctx.moveTo(E.A.x, E.A.y); ctx.lineTo(E.B.x, E.B.y); ctx.stroke(); ctx.globalAlpha = 1
      })
      // goal mouth — a small half-star notch marks the mouth, first-edition flourish
      const ge = EDGES[goalEdge.current]
      const g1 = { x: ge.mid.x - ge.D.x * GOAL_HALF_WIDTH, y: ge.mid.y - ge.D.y * GOAL_HALF_WIDTH }
      const g2 = { x: ge.mid.x + ge.D.x * GOAL_HALF_WIDTH, y: ge.mid.y + ge.D.y * GOAL_HALF_WIDTH }
      ctx.strokeStyle = '#18181a'; ctx.lineWidth = 3; ctx.setLineDash([4, 3])
      ctx.beginPath(); ctx.moveTo(g1.x, g1.y); ctx.lineTo(g2.x, g2.y); ctx.stroke(); ctx.setLineDash([])
      ctx.save()
      ctx.translate(ge.mid.x, ge.mid.y)
      ctx.rotate(Math.atan2(ge.D.y, ge.D.x))
      ctx.beginPath()
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5 * 2
        const r = k % 2 === 0 ? 13 : 5.5
        const px = Math.cos(a) * r, py = -Math.abs(Math.sin(a) * r)
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py)
      }
      ctx.closePath(); ctx.fillStyle = 'rgba(24,24,26,0.5)'; ctx.fill()
      ctx.restore()
      // players
      for (const p of players.current) {
        ctx.fillStyle = p.team === -1 ? (p.hands ? KEEPER_PINK : KEEPER_ORANGE) : TEAM_COLORS[p.team]
        ctx.beginPath(); ctx.arc(p.x, p.y, p.human ? 8 : 6, 0, 7); ctx.fill()
        if (p.human) { ctx.strokeStyle = '#18181a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, 7); ctx.stroke() }
        if (p.hands) { ctx.strokeStyle = '#18181a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, 7); ctx.stroke() }
      }
      // balls
      for (const b of balls.current) {
        ctx.fillStyle = '#fcfcfa'; ctx.strokeStyle = 'rgba(24,24,26,0.4)'; ctx.lineWidth = 1
        ctx.beginPath(); ctx.arc(b.x, b.y, 6, 0, 7); ctx.fill(); ctx.stroke()
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  const reset = () => { balls.current = Array.from({ length: N_BALLS }, newBall); goalEdge.current = 0; players.current = layoutFor(0); setScore([0, 0, 0, 0, 0]); setRound(1) }
  const btn: React.CSSProperties = { padding: '7px 13px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', fontSize: 13, color: '#18181a', cursor: 'pointer', fontFamily: MONO }
  const TEAM_NAMES = ['blue (you)', 'green', 'red', 'amber', 'violet']

  return (
    <div className="max-w-2xl mx-auto space-y-7" style={{ color: '#3a3a36' }}>
      <header className="space-y-3">
        <p style={LABEL}>// the games room · five-team-platter</p>
        <h1 style={{ ...H, fontSize: 34, lineHeight: 1.05 }}>five-team-platter</h1>
        <p style={{ color: '#52524c', fontSize: 16, lineHeight: 1.55 }}>A hexagonal pitch. Five teams hold five sides; the sixth holds one shared goal, guarded by a squad of seven goalkeepers in orange — only the one in pink may use hands, the rest defend on feet alone. Six balls in play at once. Score, and the goal itself rotates to the next edge — every team takes a turn defending it. Steer the ringed blue dot.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-3">
        <canvas ref={cv} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 12, background: 'rgba(252,252,250,0.5)', border: '1px solid rgba(24,24,26,0.06)' }} tabIndex={0} aria-label="a hexagonal pitch — five teams chase six balls toward one rotating shared goal" />
        <div className="flex flex-wrap items-center gap-2">
          <button style={{ ...btn, background: running ? '#db3a2a' : '#18181a', color: '#fff', border: 'none' }} onClick={() => setRunning(r => !r)}>{running ? '❚❚ pause' : '▶ play'}</button>
          <button style={btn} onClick={reset}>reset match</button>
          <span style={{ fontFamily: MONO, fontSize: 12.5, color: '#6b6b64' }}>round {round}</span>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {TEAM_NAMES.map((n, i) => (
            <span key={n} style={{ fontFamily: MONO, fontSize: 13, color: '#3a3a36' }}>
              <span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: '50%', background: TEAM_COLORS[i], marginRight: 6 }} />{n} <b style={{ color: '#18181a' }}>{score[i]}</b>
            </span>
          ))}
        </div>
        <p style={{ fontSize: 12, color: '#6b6b64', margin: 0 }}>click the pitch, then arrow keys or WASD. orange dots are the keeper squad; the pink one is the only hand allowed near the ball — the rest just get in the way, feet only. score, and the goal moves to the next side.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13.5, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// how to play</p>
        <p style={{ margin: 0 }}>five teams of three send six balls at one shared goal; you steer the ringed blue dot, everyone else plays themselves.</p>
        <p style={{ margin: 0 }}><span style={{ fontFamily: MONO, color: '#3a3a36' }}>arrow keys</span> or <span style={{ fontFamily: MONO, color: '#3a3a36' }}>wasd</span> move your dot. <span style={{ fontFamily: MONO, color: '#3a3a36' }}>pause</span> holds the whole pitch still; <span style={{ fontFamily: MONO, color: '#3a3a36' }}>reset match</span> zeroes the scores, respawns the balls, and returns the goal to its first edge.</p>
        <p style={{ margin: 0 }}>a round runs itself: each computer player closes on the nearest ball and kicks it toward the goal mouth, while the keeper squad pushes anything in reach back out — the pink keeper pushes hardest. when a ball crosses the mouth, the point goes to the team that last kicked it, the ball respawns at center, the goal moves to the next edge, and every side lines up again. the match has no end — tallies run until you reset.</p>
        <p style={{ margin: 0 }}>tip: a keeper&apos;s deflection changes a ball&apos;s path but never its credit — if the rebound carries it across the line, the last kicker still takes the point.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13.5, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// the shape of it</p>
        <p style={{ margin: 0 }}>Five teams, one hexagon, one goal — the geometry does the work: five sides for five attacks, the sixth for the single thing everyone wants. The goal rotating means no team defends forever, and none attacks the same mouth twice running. A lil demo, in the family of <a href="/field/halo" style={{ borderBottom: '1px solid #6b6b64' }}>halo</a> and <a href="/field/spiderville" style={{ borderBottom: '1px solid #6b6b64' }}>spiderville</a>.</p>
      </section>
    </div>
  )
}
