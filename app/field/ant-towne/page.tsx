'use client'
import { useEffect, useRef, useState } from 'react'

// ant towne — a construction zone built on stigmergy (Grassé 1959).
// ants wander; an ant is more likely to PICK UP a lone grain and more likely to
// DROP its grain where grains already pile (positive feedback). no blueprint, no
// foreman — mounds, pillars and clearings self-organize. the structure tells the
// next ant what to do. a toy that shows the principle; runs in the browser, keeps
// nothing.

const W = 480, H = 320, CELL = 10
const GW = Math.floor(W / CELL), GH = Math.floor(H / CELL)
const SPEED = 1.4

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H1: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '16px 18px' }
const MONO = 'var(--font-mono), monospace'

type Ant = { x: number; y: number; a: number; load: number }
const idx = (cx: number, cy: number) => cy * GW + cx

export default function AntTowne() {
  const cv = useRef<HTMLCanvasElement | null>(null)
  const grid = useRef<Int16Array>(new Int16Array(GW * GH))
  const ants = useRef<Ant[]>([])
  const [nAnts, setNAnts] = useState(0)
  const [grains, setGrains] = useState(0)
  const [mounds, setMounds] = useState(0)
  const big = useRef(0)
  const [word, setWord] = useState('scattered')

  const density = (cx: number, cy: number) => {
    let s = 0
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const x = cx + dx, y = cy + dy
        if (x >= 0 && x < GW && y >= 0 && y < GH) s += grid.current[idx(x, y)]
      }
    return s
  }

  const scatter = (n: number, cx?: number, cy?: number, rad = 0) => {
    const g = grid.current
    for (let i = 0; i < n; i++) {
      let x: number, y: number
      if (cx !== undefined && cy !== undefined && rad > 0) {
        x = Math.max(0, Math.min(GW - 1, cx + Math.round((Math.random() - 0.5) * rad * 2)))
        y = Math.max(0, Math.min(GH - 1, cy + Math.round((Math.random() - 0.5) * rad * 2)))
      } else { x = Math.floor(Math.random() * GW); y = Math.floor(Math.random() * GH) }
      g[idx(x, y)]++
    }
  }

  const addAnts = (n: number) => {
    for (let i = 0; i < n; i++) ants.current.push({ x: Math.random() * W, y: Math.random() * H, a: Math.random() * 7, load: 0 })
    setNAnts(ants.current.length)
  }

  const build = () => {
    grid.current = new Int16Array(GW * GH)
    ants.current = []
    scatter(620)
    addAnts(40)
    big.current = 0
  }

  useEffect(() => {
    build()
    const el = cv.current!; const ctx = el.getContext('2d')!
    let raf = 0, frame = 0
    const loop = () => {
      const g = grid.current
      for (const ant of ants.current) {
        ant.a += (Math.random() - 0.5) * 0.6
        ant.x += Math.cos(ant.a) * SPEED; ant.y += Math.sin(ant.a) * SPEED
        if (ant.x < 2) { ant.x = 2; ant.a = Math.PI - ant.a } else if (ant.x > W - 2) { ant.x = W - 2; ant.a = Math.PI - ant.a }
        if (ant.y < 2) { ant.y = 2; ant.a = -ant.a } else if (ant.y > H - 2) { ant.y = H - 2; ant.a = -ant.a }
        const cx = Math.floor(ant.x / CELL), cy = Math.floor(ant.y / CELL), id = idx(cx, cy)
        const d = density(cx, cy)
        if (ant.load === 0) {
          if (g[id] > 0) {
            const pick = Math.pow(1 / (1 + d), 2)          // lone grain → grab; crowded → leave
            if (Math.random() < pick) { g[id]--; ant.load = 1; ant.a += Math.PI }
          }
        } else {
          const drop = Math.pow(d / (3 + d), 2)            // crowd → deposit (positive feedback)
          if (Math.random() < drop) { g[id]++; ant.load = 0; ant.a += Math.PI }
        }
      }
      // draw
      ctx.clearRect(0, 0, W, H)
      ctx.strokeStyle = 'rgba(24,24,26,0.04)'; ctx.lineWidth = 1
      for (let x = 0; x <= W; x += CELL * 2) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
      for (let y = 0; y <= H; y += CELL * 2) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }
      for (let cy = 0; cy < GH; cy++)
        for (let cx = 0; cx < GW; cx++) {
          const c = g[idx(cx, cy)]; if (c <= 0) continue
          const r = Math.min(8.5, 1.6 + c * 0.7)
          ctx.fillStyle = `rgba(180,131,40,${Math.min(0.9, 0.32 + c * 0.06)})`
          ctx.beginPath(); ctx.arc(cx * CELL + CELL / 2, cy * CELL + CELL / 2, r, 0, 7); ctx.fill()
        }
      for (const ant of ants.current) {
        ctx.fillStyle = '#2a2a26'
        ctx.beginPath(); ctx.arc(ant.x, ant.y, 2.1, 0, 7); ctx.fill()
        if (ant.load) { ctx.fillStyle = '#e0a93a'; ctx.beginPath(); ctx.arc(ant.x - Math.cos(ant.a) * 2.4, ant.y - Math.sin(ant.a) * 2.4, 1.5, 0, 7); ctx.fill() }
      }
      if (++frame % 18 === 0) {
        let total = 0, mx = 0, m = 0
        for (let i = 0; i < g.length; i++) { const c = g[i]; if (c > 0) { total += c; if (c > mx) mx = c; if (c >= 6) m++ } }
        big.current = mx
        setGrains(total); setMounds(m)
        setWord(mx < 8 ? 'scattered' : mx < 18 ? 'gathering' : 'a town')
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onCanvas = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const el = cv.current!; const rect = el.getBoundingClientRect()
    const cx = Math.floor((e.clientX - rect.left) * (W / rect.width) / CELL)
    const cy = Math.floor((e.clientY - rect.top) * (H / rect.height) / CELL)
    scatter(40, cx, cy, 3)
  }

  const btn: React.CSSProperties = { padding: '8px 14px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', fontSize: 13, color: '#18181a', cursor: 'pointer', fontFamily: MONO }

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// phronesis · spidro · ant towne</p>
        <h1 style={{ ...H1, fontSize: 38, lineHeight: 1.05 }}>ant towne</h1>
        <p style={{ color: '#52524c', fontSize: 16, lineHeight: 1.6 }}>Building with no blueprint. Each ant is more likely to grab a lone grain and more likely to drop its grain where grains already pile. From that one local rule, mounds and clearings rise — no foreman, no plan. The structure tells the next ant what to do.</p>
      </header>

      <section style={PANEL} className="space-y-3">
        <canvas ref={cv} width={W} height={H} onClick={onCanvas} style={{ width: '100%', maxWidth: W, borderRadius: 12, background: '#fcfcfa', display: 'block', margin: '0 auto', border: '1px solid rgba(24,24,26,0.08)', cursor: 'pointer' }} aria-label="ants clustering scattered grains into mounds with no central plan" />
        <div className="flex flex-wrap justify-center gap-2">
          <button style={btn} onClick={() => { scatter(220); }}>scatter grains</button>
          <button style={btn} onClick={() => addAnts(12)}>+ ants</button>
          <button style={btn} onClick={() => { build(); setNAnts(ants.current.length) }}>reset</button>
        </div>
        <p style={{ fontSize: 13, color: '#6b6b64', textAlign: 'center', margin: 0 }}>
          ants <span style={{ fontFamily: MONO, color: '#18181a' }}>{nAnts}</span> · grains <span style={{ fontFamily: MONO, color: '#18181a' }}>{grains}</span> · mounds <span style={{ fontFamily: MONO, color: '#18181a' }}>{mounds}</span> · <span style={{ ...H1, fontSize: 17 }}>{word}</span>
        </p>
        <p style={{ fontSize: 12, color: '#6b6b64', textAlign: 'center', margin: 0 }}>click to drop building material · give it a minute and a town settles out of the scatter</p>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// how to play</p>
        <div style={PANEL}>
          <p style={{ fontSize: 15, color: '#3a3a36', lineHeight: 1.6, margin: '0 0 10px' }}>a construction sandbox. ants sort scattered grain into mounds; you choose where the material goes.</p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 15, color: '#3a3a36', lineHeight: 1.6 }}>
            <li><b>click the canvas</b> — drops 40 grains around the pointer.</li>
            <li><b>scatter grains</b> — spreads 220 grains at random across the field.</li>
            <li><b>+ ants</b> — adds 12 ants.</li>
            <li><b>reset</b> — clears the field and restarts with 620 grains and 40 ants.</li>
          </ul>
          <p style={{ fontSize: 13.5, color: '#52524c', margin: '12px 0 0', lineHeight: 1.55 }}>
            it runs continuously — no rounds, no end. the readout counts ants, grains, and mounds (cells holding six or more grains); the word tracks the tallest pile: <span style={{ fontFamily: MONO }}>scattered</span> under 8, <span style={{ fontFamily: MONO }}>gathering</span> under 18, <span style={{ fontFamily: MONO }}>a town</span> at 18 and up. tip: ants drop where density is already high, so two clicks on the same spot seed a pile that grows on its own.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// the science under it</p>
        <div style={PANEL}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 15, color: '#3a3a36', lineHeight: 1.6 }}>
            <li><b>stigmergy.</b> Pierre-Paul Grassé coined it in 1959 watching termites: <i>"stimulation of workers by the performance they have achieved."</i> The work already done is the instruction for the next move. <span style={{ color: '#6b6b64' }}>(Grassé 1959)</span></li>
            <li><b>positive feedback builds.</b> A grain is likelier to land where grains already sit, so heaps grow into pillars, arches and chambers — coordination with no message passed ant to ant. <span style={{ color: '#6b6b64' }}>(Deneubourg; Theraulaz &amp; Bonabeau)</span></li>
            <li><b>no central mind.</b> The same clustering falls out of pure local sensing, no pheromone needed — a classic of decentralized thinking. <span style={{ color: '#6b6b64' }}>(Resnick, Turtles, Termites, and Traffic Jams, 1994)</span></li>
          </ul>
          <p style={{ fontSize: 13.5, color: '#52524c', margin: '12px 0 0', lineHeight: 1.55 }}>
            This is a schematic, not a real colony — it shows the rule, not termite biology. A cousin of <a href="/field/wire" style={{ borderBottom: '1px solid #52524c' }}>the wire</a>: both build by use, not by blueprint.
          </p>
        </div>
      </section>

      <p style={{ fontSize: 13, color: '#6b6b64', textAlign: 'center' }}>
        a zone of <a href="/field/spidro" style={{ borderBottom: '1px solid #6b6b64' }}>spidro</a> · present-only · keeps nothing
      </p>
    </div>
  )
}
