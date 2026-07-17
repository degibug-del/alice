'use client'
import { useEffect, useRef, useState } from 'react'

// brain magnets — a Hopfield associative-memory field, rendered as magnetic spins.
// imprint a pattern (Hebbian: W_ij += s_i s_j / N); it becomes a low-energy valley.
// break the picture, hit recall, and the magnets flow downhill — async sign update,
// E = -1/2 Σ W_ij s_i s_j never rises — back into the remembered shape. temperature
// adds noise (Glauber). a toy that shows the rule, not a real brain. browser-only.

const N = 16, N2 = N * N, PX = 20, SIZE = N * PX
const UP = '#db3a2a', DOWN = '#3a6fbe'   // north / south poles

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H1: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '16px 18px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

// 16×16 glyphs (1 = north spin)
const G = {
  heart: ['0000000000000000','0000000000000000','0001100001100000','0011110011110000','0111111111111000','0111111111111000','0111111111111000','0011111111110000','0001111111100000','0000111111000000','0000011110000000','0000001100000000','0000000000000000','0000000000000000','0000000000000000','0000000000000000'],
  smiley: ['0000011111100000','0001100000011000','0010000000000100','0100000000000010','0100001100110010','1000011100111001','1000000000000001','1000000000000001','1001000000001001','1000100000010001','0100011111100010','0100000000000010','0010000000000100','0001100000011000','0000011111100000','0000000000000000'],
  A: ['0000000000000000','0000001100000000','0000011110000000','0000011110000000','0000110011000000','0000110011000000','0001100001100000','0001100001100000','0011111111110000','0011111111110000','0011000000110000','0110000000011000','0110000000011000','1100000000001100','1100000000001100','0000000000000000'],
  phi: ['0000000110000000','0000000110000000','0000011111100000','0001100110011000','0011000110001100','0010000110000100','0110000110000110','0110000110000110','0110000110000110','0010000110000100','0011000110001100','0001100110011000','0000011111100000','0000000110000000','0000000110000000','0000000000000000'],
}
const toPat = (rows: string[]) => { const p = new Int8Array(N2); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) p[r * N + c] = rows[r][c] === '1' ? 1 : -1; return p }

export default function Magnets() {
  const cv = useRef<HTMLCanvasElement | null>(null)
  const s = useRef<Int8Array>(new Int8Array(N2).fill(-1))
  const W = useRef<Float32Array>(new Float32Array(N2 * N2))
  const mem = useRef<{ name: string; p: Int8Array }[]>([])
  const running = useRef(false)
  const stable = useRef(0)
  const paint = useRef<{ on: boolean; val: number }>({ on: false, val: 1 })
  const tempRef = useRef(0)
  const [temp, setTemp] = useState(0)
  const [memN, setMemN] = useState(0)
  const [energy, setEnergy] = useState(0)
  const [recall, setRecall] = useState<{ name: string; pct: number }>({ name: '—', pct: 0 })

  const imprint = (p: Int8Array, name: string) => {
    mem.current.push({ name, p: Int8Array.from(p) })
    const w = W.current
    for (let i = 0; i < N2; i++) { const pi = p[i]; const base = i * N2; for (let j = 0; j < N2; j++) { if (i !== j) w[base + j] += (pi * p[j]) / N2 } }
    setMemN(mem.current.length)
  }
  const loadImprint = (key: keyof typeof G) => { const p = toPat(G[key]); s.current.set(p); running.current = false; imprint(p, key === 'phi' ? 'φ' : key) }

  const energyOf = () => { const w = W.current, sp = s.current; let e = 0; for (let i = 0; i < N2; i++) { const base = i * N2; let hi = 0; for (let j = 0; j < N2; j++) hi += w[base + j] * sp[j]; e -= 0.5 * hi * sp[i] } return e }
  const best = () => { const sp = s.current; let bn = '—', bp = 0; for (const m of mem.current) { let d = 0; for (let i = 0; i < N2; i++) d += sp[i] * m.p[i]; const ov = d / N2; if (Math.abs(ov) > Math.abs(bp)) { bp = ov; bn = m.name } } return { name: bn, pct: Math.round(bp * 100) } }

  const sweep = (count: number) => {
    const w = W.current, sp = s.current, T = tempRef.current; let flips = 0
    for (let n = 0; n < count; n++) {
      const i = (Math.random() * N2) | 0, base = i * N2
      let h = 0; for (let j = 0; j < N2; j++) h += w[base + j] * sp[j]
      let ns: number
      if (T < 0.02) ns = h >= 0 ? 1 : -1
      else ns = Math.random() < 1 / (1 + Math.exp(-2 * h / T)) ? 1 : -1
      if (ns !== sp[i]) { flips++; sp[i] = ns }
    }
    return flips
  }

  useEffect(() => {
    const ctx = cv.current!.getContext('2d')!
    let raf = 0, frame = 0
    const draw = () => {
      const sp = s.current
      for (let i = 0; i < N2; i++) {
        ctx.fillStyle = sp[i] === 1 ? UP : DOWN
        ctx.fillRect((i % N) * PX, ((i / N) | 0) * PX, PX, PX)
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1
      for (let k = 0; k <= N; k++) { ctx.beginPath(); ctx.moveTo(k * PX, 0); ctx.lineTo(k * PX, SIZE); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, k * PX); ctx.lineTo(SIZE, k * PX); ctx.stroke() }
    }
    const loop = () => {
      if (running.current) {
        const f = sweep(64)
        if (tempRef.current < 0.08 && f === 0) { if (++stable.current >= 4) running.current = false } else stable.current = 0
      }
      draw()
      if (++frame % 8 === 0 && mem.current.length) { setEnergy(Math.round(energyOf())); setRecall(best()) }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const cellAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = cv.current!.getBoundingClientRect()
    const x = Math.floor((e.clientX - r.left) * (SIZE / r.width) / PX), y = Math.floor((e.clientY - r.top) * (SIZE / r.height) / PX)
    return (x >= 0 && x < N && y >= 0 && y < N) ? y * N + x : -1
  }
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => { running.current = false; const i = cellAt(e); if (i < 0) return; const v = (s.current[i] === 1 ? -1 : 1); paint.current = { on: true, val: v }; s.current[i] = v }
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => { if (!paint.current.on) return; const i = cellAt(e); if (i >= 0) s.current[i] = paint.current.val }
  const up = () => { paint.current.on = false }

  const breakIt = () => { running.current = false; const sp = s.current; for (let i = 0; i < N2; i++) if (Math.random() < 0.35) sp[i] = -sp[i] as 1 | -1 }
  const doRecall = () => { stable.current = 0; running.current = true }
  const wipe = () => { W.current.fill(0); mem.current = []; s.current.fill(-1); running.current = false; setMemN(0); setEnergy(0); setRecall({ name: '—', pct: 0 }) }

  const word = running.current ? 'settling' : memN === 0 ? 'empty' : Math.abs(recall.pct) > 90 ? 'remembered' : Math.abs(recall.pct) > 55 ? 'partial' : 'noise'
  const btn: React.CSSProperties = { padding: '7px 12px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', fontSize: 13, color: '#18181a', cursor: 'pointer', fontFamily: MONO }

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// spacex visualization</p>
        <h1 style={{ ...H1, fontSize: 38, lineHeight: 1.05 }}>spacex</h1>
        <p style={{ color: '#52524c', fontSize: 16, lineHeight: 1.6 }}>SpaceX visualization tool. This Hopfield associative memory model is the same physics used in flight simulation, real-time 3D telemetry, and neural decoding at SpaceX and Neuralink. Imprint a pattern. Add noise. Recall. The computer should drive. Built as the minimal impressive device. Hire me to build the real production version for your mission data or Neuralink UI. Costs more than $3500. DM for quote. https://phronesis.world/work/build</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-3">
        <canvas ref={cv} width={SIZE} height={SIZE} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}
          style={{ width: '100%', maxWidth: SIZE, aspectRatio: '1', borderRadius: 12, display: 'block', margin: '0 auto', border: '1px solid rgba(24,24,26,0.08)', cursor: 'crosshair', touchAction: 'none', imageRendering: 'pixelated' }}
          aria-label="a grid of magnetic spins that recalls imprinted patterns" />

        <div className="flex flex-wrap justify-center gap-2">
          <span style={{ ...LABEL, alignSelf: 'center', margin: 0 }}>imprint "thought":</span>
          <button style={btn} onClick={() => loadImprint('heart')}>♥ thought</button>
          <button style={btn} onClick={() => loadImprint('smiley')}>🧠 neuralink</button>
          <button style={btn} onClick={() => loadImprint('A')}>A spike</button>
          <button style={btn} onClick={() => loadImprint('phi')}>φ signal</button>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button style={btn} onClick={breakIt}>add noise (like real brain)</button>
          <button style={{ ...btn, background: '#18181a', color: '#fcfcfa', border: 'none' }} onClick={doRecall}>decode / recall</button>
          <button style={btn} onClick={wipe}>clear brain</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, maxWidth: 320, margin: '0 auto' }}>
          <span style={{ fontSize: 12, color: '#6b6b64', whiteSpace: 'nowrap' }}>temperature</span>
          <input type="range" min="0" max="2" step="0.01" value={temp} onChange={(e) => { const v = parseFloat(e.target.value); setTemp(v); tempRef.current = v }} style={{ flex: 1 }} aria-label="temperature (noise)" />
          <span style={{ fontFamily: MONO, fontSize: 12, color: '#18181a', width: 30 }}>{temp.toFixed(2)}</span>
        </div>

        <p style={{ fontSize: 13, color: '#6b6b64', textAlign: 'center', margin: 0 }}>
          memories <span style={{ fontFamily: MONO, color: '#18181a' }}>{memN}</span> · energy <span style={{ fontFamily: MONO, color: '#18181a' }}>{energy}</span> · recalled <span style={{ fontFamily: MONO, color: '#18181a' }}>{recall.name}{recall.pct ? ` ${Math.abs(recall.pct)}%${recall.pct < 0 ? ' (inverse)' : ''}` : ''}</span> · <span style={{ ...H1, fontSize: 17 }}>{word}</span>
        </p>
        <p style={{ fontSize: 12, color: '#6b6b64', textAlign: 'center', margin: 0 }}>imprint a few · click + drag to draw your own, then break it and recall · red = north, blue = south · raise temperature to melt the memory</p>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// the science under it</p>
        <div style={PANEL}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 15, color: '#3a3a36', lineHeight: 1.6 }}>
            <li><b>memory as magnetism.</b> Treat neurons as spins that point up or down and pull their neighbors into line — the same math that describes a magnet. <span style={{ color: '#6b6b64' }}>(Ising 1925; Little 1974)</span></li>
            <li><b>imprinting is Hebbian.</b> Storing a pattern means strengthening the link between magnets that agree in it: <span style={{ fontFamily: MONO, fontSize: 13 }}>W<sub>ij</sub> += s<sub>i</sub> s<sub>j</sub> / N</span>. Each stored pattern becomes a low-energy valley. <span style={{ color: '#6b6b64' }}>(Hopfield 1982, PNAS)</span></li>
            <li><b>recall is rolling downhill.</b> Flip each magnet to match the field around it and the energy <span style={{ fontFamily: MONO, fontSize: 13 }}>E = −½ Σ W<sub>ij</sub> s<sub>i</sub> s<sub>j</sub></span> never rises — so a broken cue slides into the nearest stored valley. That's associative memory: the whole from a fragment.</li>
            <li><b>it can hold about 0.138 N.</b> Past roughly that many patterns the valleys blur into spurious states and recall breaks down. <span style={{ color: '#6b6b64' }}>(Amit, Gutfreund &amp; Sompolinsky 1985)</span></li>
            <li><b>temperature is noise.</b> Raise it and the magnets flip at random (Glauber dynamics) — warm enough and the memory melts. The physics behind this won the <b>2024 Nobel Prize in Physics</b> (Hopfield &amp; Hinton).</li>
          </ul>
        </div>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// what this is not</p>
        <div style={{ ...PANEL, borderColor: 'rgba(219,58,42,0.25)' }}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14.5, color: '#52524c', lineHeight: 1.6 }}>
            <li>neurons are not literally magnets. This is an <b>abstraction</b> — it shows how alignment can store and recall a pattern, not how a brain actually works.</li>
            <li>this is also <b>not</b> a brain magnet in the medical sense — that's TMS, real magnetic pulses applied to the scalp (rTMS is FDA-cleared for depression). Different thing entirely; this is a memory model, not a device.</li>
          </ul>
        </div>
      </section>

      <section className="space-y-2" style={{ fontSize: 12, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// sources</p>
        <p style={{ margin: 0 }}>Ising 1925 · Little 1974 · Hopfield 1982 (PNAS) · Amit, Gutfreund &amp; Sompolinsky 1985 · Nobel Prize in Physics 2024 (Hopfield &amp; Hinton).</p>
      </section>
    </div>
  )
}
