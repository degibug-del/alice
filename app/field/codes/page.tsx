'use client'
import { useState, useRef, useEffect } from 'react'

// the codes — a faithful calculator for the two homemade codes.
// i-code: a run of zeros -> a phase (a power of i). overlay: a way to combine.
// classical overlay is OR (union, idempotent). swap OR for addition and the same
// "lay atop each other" becomes superposition — amplitudes interfere, and |amp|^2
// is the Born probability. this is the algebra of a single qubit, made typeable.
// runs entirely in the browser, keeps nothing. not a quantum computer — a calculator.

const IPOW: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]] // i^0, i^1, i^2, i^3
const val = (z: number): [number, number] => (z <= 1 ? [0, 0] : IPOW[(z - 1) % 4])
const vlabel = (z: number): string => (z <= 1 ? '0' : ['1', 'i', '−1', '−i'][(z - 1) % 4])
const mag = ([re, im]: [number, number]) => Math.hypot(re, im)
const clean = (s: string) => s.replace(/[^01]/g, '').slice(0, 12)
const cfmt = ([re, im]: [number, number]) => {
  const r = Math.round(re * 100) / 100, i = Math.round(im * 100) / 100
  if (i === 0) return `${r}`
  if (r === 0) return `${i}i`
  return `${r} ${i < 0 ? '−' : '+'} ${Math.abs(i)}i`
}

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '18px 20px' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />
const BC = ['#3a6fbe', '#b45309'] // basis 0 = blue, basis 1 = amber

type FormP = { sym: number; cortical: boolean; twist: number; freq: number; wph: number[] }

function renderForm(ctx: CanvasRenderingContext2D, W: number, H: number, p: FormP) {
  const img = ctx.createImageData(W, H)
  const mInt = Math.round(p.twist * 6)
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const x = (px - W / 2) / (W / 2), y = (py - H / 2) / (H / 2)
      let v = 0
      for (let nw = 0; nw < p.sym; nw++) {
        const ph = ((p.wph[nw] ?? 0) * Math.PI) / 2
        if (p.cortical) {
          const r = Math.hypot(x, y) + 1e-3, th = Math.atan2(y, x)
          v += Math.cos(p.freq * 4 * (1 - p.twist) * Math.log(r) + (mInt + nw) * th + ph)
        } else {
          const a = (Math.PI / p.sym) * nw
          v += Math.cos((Math.cos(a) * x + Math.sin(a) * y) * p.freq * 6 + ph)
        }
      }
      const t = Math.min(1, Math.max(0, v / p.sym / 2 + 0.5))
      const c = Math.round(252 - Math.pow(t, 1.5) * 228)
      const idx = (py * W + px) * 4
      img.data[idx] = c; img.data[idx + 1] = Math.round(c * 0.97 + 4); img.data[idx + 2] = Math.round(c * 0.86); img.data[idx + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
}

const PVAL = ['1', 'i', '−1', '−i']

// dynamic typing — a glyph's grammatical role is read off its form (its params), not a fixed table.
function classify(p: FormP): { sound: string; name: string; role: string } {
  const k = p.wph[0] ?? 0, V = ['ah', 'ee', 'oh', 'oo'][k]
  if (!p.cortical) {
    if (p.sym >= 2) { const join = p.wph[0] === (p.wph[1] ?? p.wph[0]); return { sound: join ? 'v' : 'z', name: join ? 'join' : 'sum', role: join ? '∨ · lattice' : '+ · fringe' } }
    return { sound: V, name: 'turn', role: `${PVAL[k]} · grid` }
  }
  const form = p.twist < 0.15 ? 'tunnel' : p.twist > 0.6 ? 'funnel' : 'spiral'
  return { sound: V, name: form, role: `${form} · ${PVAL[k]}` }
}

// the seen glyphs — a sampled, NOTATED inventory (vi's phonemes). the first eight are the
// hand-named core (the four turns, the ground, the two binders, the name); the rest are
// sampled from the continuum and typed by classify(). all 20 are samples of an innumerable space.
const CORE: { sound: string; name: string; role: string; p: FormP }[] = [
  { sound: 'ah', name: 'home', role: '1 · 0°', p: { sym: 1, cortical: true, twist: 0.0, freq: 3, wph: [0] } },
  { sound: 'ee', name: 'quarter', role: 'i · 90°', p: { sym: 1, cortical: true, twist: 0.35, freq: 3, wph: [1] } },
  { sound: 'oh', name: 'half', role: '−1 · 180°', p: { sym: 2, cortical: true, twist: 0.3, freq: 2.5, wph: [2, 2] } },
  { sound: 'oo', name: 'three-quarter', role: '−i · 270°', p: { sym: 1, cortical: true, twist: 0.7, freq: 1.6, wph: [3] } },
  { sound: 'h', name: 'ground', role: '0 · null', p: { sym: 1, cortical: true, twist: 0.0, freq: 1.1, wph: [0] } },
  { sound: 'v', name: 'join', role: '∨ · overlay', p: { sym: 2, cortical: false, twist: 0, freq: 3, wph: [0, 0] } },
  { sound: 'z', name: 'sum', role: '+ · superpose', p: { sym: 2, cortical: false, twist: 0, freq: 3.2, wph: [0, 2] } },
  { sound: 'vee', name: 'the name', role: 'vi · turn+join', p: { sym: 3, cortical: true, twist: 0.45, freq: 3, wph: [1, 2, 3] } },
]
const ALPHABET: { sound: string; name: string; role: string; p: FormP }[] = [
  ...CORE,
  ...Array.from({ length: 12 }, (_, n) => {
    const p: FormP = { sym: 1 + (n % 3), cortical: n % 4 !== 3, twist: ((n * 7) % 10) / 10, freq: 1.5 + ((n * 3) % 5), wph: [n % 4, (n + 1) % 4, (n + 2) % 4] }
    return { p, ...classify(p) }
  }),
]

// the grammar:  expr := phase (op phase)*   phase := 0+ | ah|ee|oh|oo | h   op := + (sum) | ∨ (join; v/z accepted)
// + sums i-code phases (complex addition / superposition); ∨ unions bit-strings (classical, idempotent).
type ViResult = { ok: boolean; mode?: string; spoken?: string; means?: string; wph?: number[]; error?: string }
function evalVi(src: string): ViResult {
  const s = src.trim().toLowerCase()
  if (!s) return { ok: false, error: 'type a vi expression — e.g. 00000 + 00' }
  const toks = s.match(/[01]+|ah|ee|oh|oo|h|\+|∨|v|z/g)
  if (!toks) return { ok: false, error: 'nothing recognized' }
  const PH: Record<string, number> = { ah: 0, ee: 1, oh: 2, oo: 3 }
  const isJoin = (t: string) => t === '∨' || t === 'v'
  const isSum = (t: string) => t === '+' || t === 'z'
  const isOp = (t: string) => isJoin(t) || isSum(t)
  const terms = toks.filter(t => !isOp(t)); const ops = toks.filter(isOp)
  if (!terms.length) return { ok: false, error: 'no terms to combine' }
  if (ops.some(isJoin) && ops.some(isSum)) return { ok: false, error: '∨ joins bit-strings, + sums phases — one algebra per line' }
  const sound = (t: string): string => {
    if (isJoin(t)) return 'v'; if (isSum(t)) return 'z'
    if (t in PH) return ['ah', 'ee', 'oh', 'oo'][PH[t]]
    if (t === 'h') return 'h'
    if (/^0+$/.test(t)) return t.length === 1 ? 'h' : ['ah', 'ee', 'oh', 'oo'][(t.length - 1) % 4]
    return t
  }
  const spoken = toks.map(sound).join('·')
  if (ops.some(isJoin)) {
    for (const t of terms) if (!/^[01]+$/.test(t)) return { ok: false, error: '∨ joins bit-strings only (e.g. 001 ∨ 0001)' }
    const n = Math.max(...terms.map(t => t.length))
    const padded = terms.map(t => t.padEnd(n, '0'))
    const union = Array.from({ length: n }, (_, i) => padded.some(p => p[i] === '1') ? '1' : '0').join('')
    return { ok: true, mode: 'join (∨)', spoken, means: `union = ${union} · idempotent, classical` }
  }
  const IPOW: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]]
  const idxOf = (t: string): number | null => {
    if (t in PH) return PH[t]
    if (t === 'h') return null
    if (/^0+$/.test(t)) return t.length === 1 ? null : (t.length - 1) % 4
    return -1
  }
  let re = 0, im = 0; const wph: number[] = []
  for (const t of terms) { const k = idxOf(t); if (k === -1) return { ok: false, error: `+ sums i-code phases (runs of zeros) or vowels — "${t}" has a 1` }; if (k === null) continue; re += IPOW[k][0]; im += IPOW[k][1]; wph.push(k) }
  const m = Math.hypot(re, im), ang = Math.round((Math.atan2(im, re) * 180) / Math.PI)
  const r2 = Math.round(re * 100) / 100, i2 = Math.round(im * 100) / 100
  const amp = i2 === 0 ? `${r2}` : r2 === 0 ? `${i2}i` : `${r2} ${i2 < 0 ? '−' : '+'} ${Math.abs(i2)}i`
  return { ok: true, mode: terms.length > 1 ? 'sum (+)' : 'single', spoken, means: `amplitude = ${amp} · |${m.toFixed(2)}| ∠ ${ang}°`, wph: wph.length ? wph : [0] }
}

export default function Codes() {
  const [oa, setOa] = useState('001')
  const [ob, setOb] = useState('0001')
  const [comps, setComps] = useState<{ z: number; b: 0 | 1 }[]>([{ z: 5, b: 0 }, { z: 2, b: 0 }, { z: 5, b: 1 }])

  // form synthesis — i-code phases summed as waves, then (optionally) through the
  // retino-cortical log-polar map = the universal form-constants (Klüver; Bressloff–Cowan).
  const [sym, setSym] = useState(1)
  const [cortical, setCortical] = useState(true)
  const [twist, setTwist] = useState(0.4)
  const [freq, setFreq] = useState(3)
  const [wph, setWph] = useState<number[]>([0, 1, 2])
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return
    const ctx = cv.getContext('2d'); if (!ctx) return
    renderForm(ctx, cv.width, cv.height, { sym, cortical, twist, freq, wph })
  }, [sym, cortical, twist, freq, wph])

  const fname = cortical ? (twist < 0.12 ? 'tunnel · concentric rings' : twist > 0.55 ? 'funnel · tight spiral' : 'spiral') : (sym === 1 ? 'stripes' : sym === 2 ? 'lattice' : 'honeycomb')
  const PV = ['1', 'i', '−1', '−i']

  const glyphRefs = useRef<(HTMLCanvasElement | null)[]>([])
  useEffect(() => {
    ALPHABET.forEach((g, i) => {
      const cv = glyphRefs.current[i]; if (!cv) return
      const ctx = cv.getContext('2d'); if (ctx) renderForm(ctx, cv.width, cv.height, g.p)
    })
  }, [])

  const [src, setSrc] = useState('00000 + 00')
  const writeRef = useRef<HTMLCanvasElement | null>(null)
  const ev = evalVi(src)
  useEffect(() => {
    const cv = writeRef.current; if (!cv) return
    const ctx = cv.getContext('2d'); if (!ctx) return
    if (ev.ok && ev.wph) renderForm(ctx, cv.width, cv.height, { sym: Math.max(1, Math.min(4, ev.wph.length)), cortical: true, twist: 0.4, freq: 3, wph: ev.wph })
    else ctx.clearRect(0, 0, cv.width, cv.height)
  }, [src]) // eslint-disable-line react-hooks/exhaustive-deps

  const [grown, setGrown] = useState<{ p: FormP; c: { sound: string; name: string; role: string } }[]>([])
  const grownRefs = useRef<(HTMLCanvasElement | null)[]>([])
  const grow = () => setGrown(g => {
    const r4 = () => Math.floor(Math.random() * 4)
    const p: FormP = { sym: 1 + Math.floor(Math.random() * 3), cortical: Math.random() > 0.3, twist: Math.random(), freq: 1.5 + Math.random() * 3.5, wph: [r4(), r4(), r4()] }
    return [...g, { p, c: classify(p) }].slice(-12)
  })
  useEffect(() => {
    grown.forEach((gg, i) => { const cv = grownRefs.current[i]; if (!cv) return; const ctx = cv.getContext('2d'); if (ctx) renderForm(ctx, cv.width, cv.height, gg.p) })
  }, [grown])

  // overlay (OR) — left-aligned, pad right
  const n = Math.max(clean(oa).length, clean(ob).length, 1)
  const A = clean(oa).padEnd(n, '0'), B = clean(ob).padEnd(n, '0')
  const union = Array.from({ length: n }, (_, i) => (A[i] === '1' || B[i] === '1' ? '1' : '0')).join('')

  // i-code (+) — superpose per basis
  const sum: [[number, number], [number, number]] = [[0, 0], [0, 0]]
  comps.forEach(({ z, b }) => { const [r, i] = val(z); sum[b][0] += r; sum[b][1] += i })
  const m0 = mag(sum[0]), m1 = mag(sum[1])
  const p0 = m0 * m0, p1 = m1 * m1, tot = p0 + p1
  const maxMag = Math.max(1, m0, m1)

  const interf = (b: 0 | 1) => {
    const on = comps.filter(c => c.b === b && c.z > 1)
    if (on.length < 2) return on.length ? 'single' : '—'
    const ratio = mag(sum[b]) / on.length
    return ratio > 0.92 ? 'constructive' : ratio < 0.25 ? 'destructive' : 'partial'
  }

  const CX = 140, CY = 140, R = 104, s = R / maxMag
  const pt = ([re, im]: [number, number]) => [CX + s * re, CY - s * im] as [number, number]

  const setZ = (idx: number, dz: number) => setComps(c => c.map((x, i) => i === idx ? { ...x, z: Math.max(1, Math.min(8, x.z + dz)) } : x))
  const flip = (idx: number) => setComps(c => c.map((x, i) => i === idx ? { ...x, b: (x.b ? 0 : 1) as 0 | 1 } : x))
  const drop = (idx: number) => setComps(c => c.filter((_, i) => i !== idx))
  const add = () => setComps(c => c.length < 6 ? [...c, { z: 3, b: 0 }] : c)

  return (
    <div className="max-w-2xl mx-auto space-y-7" style={{ color: '#3a3a36' }}>
      <header className="space-y-3">
        <p style={LABEL}>// phronesis · the codes</p>
        <h1 style={{ ...H, fontSize: 38, lineHeight: 1.05 }}>the codes</h1>
        <p style={{ color: '#52524c', fontSize: 16, lineHeight: 1.6 }}>
          i-code writes a <em>phase</em> — a run of zeros is a quarter-turn, a power of <span style={{ fontFamily: 'var(--font-mono), monospace' }}>i</span>. overlay is a way to <em>combine</em>.
          Classical overlay is OR — union, idempotent. Replace OR with addition and the same &ldquo;lay atop each other&rdquo; becomes superposition: amplitudes interfere, and <span style={{ fontFamily: 'var(--font-mono), monospace' }}>|amp|²</span> is the Born probability.
        </p>
        {RULE}
      </header>

      {/* the language — group divider */}
      <div style={{ paddingTop: 4 }}>
        <p style={{ ...H, fontSize: 22, margin: 0 }}>the language</p>
        <p style={{ fontSize: 13, color: '#6b6b64', margin: '2px 0 0' }}>type vi — it reads, means, and renders</p>
      </div>

      {/* write vi — the language, parsed */}
      <section style={PANEL} className="space-y-3">
        <p style={LABEL}>// write vi · type an expression</p>
        <input value={src} onChange={e => setSrc(e.target.value)} aria-label="vi expression"
          style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.15)', background: 'rgba(255,255,255,0.7)', fontFamily: 'var(--font-mono), monospace', fontSize: 16, color: '#18181a', letterSpacing: 1 }} />
        {ev.ok ? (
          <div className="flex flex-wrap items-center gap-4">
            <canvas ref={writeRef} width={96} height={96} style={{ width: 96, height: 96, borderRadius: 10, background: '#fcfcfa', flexShrink: 0 }} aria-label="the expression rendered as a form" />
            <div style={{ fontSize: 14, lineHeight: 1.9 }}>
              <div><span style={{ color: '#6b6b64' }}>reads </span><span style={{ ...H, fontSize: 18 }}>{ev.spoken}</span></div>
              <div><span style={{ color: '#6b6b64' }}>means </span><span style={{ fontFamily: 'var(--font-mono), monospace', color: '#18181a' }}>{ev.means}</span></div>
              <div style={{ fontSize: 12, color: '#6b6b64' }}>{ev.mode}</div>
            </div>
          </div>
        ) : (
          <p style={{ fontSize: 13, color: '#a16207', margin: 0 }}>{ev.error}</p>
        )}
        <p style={{ fontSize: 12, color: '#6b6b64', margin: 0, lineHeight: 1.6 }}>
          <span style={{ fontFamily: 'var(--font-mono), monospace' }}>expr := phase (op phase)*</span> · phase = a run of zeros, or <span style={{ fontFamily: 'var(--font-mono), monospace' }}>ah ee oh oo</span> (the turns), or <span style={{ fontFamily: 'var(--font-mono), monospace' }}>h</span> (ground) · op = <span style={{ fontFamily: 'var(--font-mono), monospace' }}>+</span> sum / <span style={{ fontFamily: 'var(--font-mono), monospace' }}>∨</span> join. Try <span style={{ fontFamily: 'var(--font-mono), monospace' }}>ah + ee</span>, or <span style={{ fontFamily: 'var(--font-mono), monospace' }}>001 ∨ 0001</span>.
        </p>
      </section>

      {/* the two moves — group divider */}
      <div style={{ borderTop: '1px solid rgba(24,24,26,0.12)', paddingTop: 18 }}>
        <p style={{ ...H, fontSize: 22, margin: 0 }}>the two moves</p>
        <p style={{ fontSize: 13, color: '#6b6b64', margin: '2px 0 0' }}>∨ joins (union) · + sums (superposition)</p>
      </div>

      {/* overlay — the classical combine */}
      <section style={PANEL} className="space-y-3">
        <p style={LABEL}>// overlay (∨) · union</p>
        <div className="flex flex-wrap items-center gap-3" style={{ fontFamily: 'var(--font-mono), monospace', fontSize: 15 }}>
          <input value={oa} onChange={e => setOa(e.target.value)} aria-label="bits A" style={{ width: 130, padding: '6px 10px', borderRadius: 8, border: '1px solid rgba(24,24,26,0.15)', background: 'rgba(255,255,255,0.7)', color: '#18181a' }} />
          <span style={{ color: '#6b6b64' }}>∨</span>
          <input value={ob} onChange={e => setOb(e.target.value)} aria-label="bits B" style={{ width: 130, padding: '6px 10px', borderRadius: 8, border: '1px solid rgba(24,24,26,0.15)', background: 'rgba(255,255,255,0.7)', color: '#18181a' }} />
          <span style={{ color: '#6b6b64' }}>=</span>
          <span style={{ color: '#18181a', fontWeight: 600, letterSpacing: 2 }}>{union}</span>
        </div>
        <p style={{ fontSize: 13, color: '#6b6b64', margin: 0 }}>left-aligned, keep every mark. <span style={{ fontFamily: 'var(--font-mono), monospace' }}>1 ∨ 1 = 1</span> — idempotent, classical. No amplitude, no interference.</p>
      </section>

      {/* i-code — phase + superposition */}
      <section style={PANEL} className="space-y-4">
        <p style={LABEL}>// i-code (+) · superpose</p>

        <div className="space-y-2">
          {comps.map((c, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2" style={{ fontFamily: 'var(--font-mono), monospace', fontSize: 14 }}>
              <button onClick={() => setZ(i, -1)} aria-label="fewer zeros" style={stepBtn}>−</button>
              <span style={{ minWidth: 86, color: '#18181a', letterSpacing: 1 }}>{'0'.repeat(c.z)}</span>
              <button onClick={() => setZ(i, +1)} aria-label="more zeros" style={stepBtn}>+</button>
              <span style={{ color: '#6b6b64', minWidth: 40 }}>= {vlabel(c.z)}</span>
              <button onClick={() => flip(i)} style={{ ...stepBtn, width: 'auto', padding: '2px 10px', color: BC[c.b], borderColor: BC[c.b] }}>{c.b === 0 ? '|0⟩' : '|1⟩'}</button>
              <button onClick={() => drop(i)} aria-label="remove" style={{ ...stepBtn, color: '#a16207' }}>×</button>
            </div>
          ))}
          {comps.length < 6 && <button onClick={add} style={{ ...stepBtn, width: 'auto', padding: '4px 12px', fontSize: 13 }}>+ component</button>}
        </div>

        <svg viewBox="0 0 280 280" style={{ width: '100%', maxWidth: 320, display: 'block', margin: '4px auto' }} role="img" aria-label="phasors of the components and their per-basis sum on the unit circle">
          <circle cx={CX} cy={CY} r={s} fill="none" stroke="rgba(24,24,26,0.12)" strokeWidth="1" />
          <line x1={CX - R - 6} y1={CY} x2={CX + R + 6} y2={CY} stroke="rgba(24,24,26,0.08)" />
          <line x1={CX} y1={CY - R - 6} x2={CX} y2={CY + R + 6} stroke="rgba(24,24,26,0.08)" />
          {comps.map((c, i) => { if (c.z <= 1) return null; const [x, y] = pt(val(c.z)); return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke={BC[c.b]} strokeWidth="1.5" opacity="0.4" /> })}
          {([0, 1] as const).map(b => { const v = sum[b]; if (mag(v) < 1e-9) return null; const [x, y] = pt(v); return <g key={b}><line x1={CX} y1={CY} x2={x} y2={y} stroke={BC[b]} strokeWidth="2.6" /><circle cx={x} cy={y} r="5" fill={BC[b]} /></g> })}
          <circle cx={CX} cy={CY} r="3" fill="rgba(24,24,26,0.5)" />
        </svg>

        <div className="grid sm:grid-cols-2 gap-3" style={{ fontSize: 13 }}>
          {([0, 1] as const).map(b => (
            <div key={b} style={{ borderLeft: `2px solid ${BC[b]}`, paddingLeft: 12 }}>
              <div style={{ color: BC[b], fontFamily: 'var(--font-mono), monospace' }}>{b === 0 ? '|0⟩' : '|1⟩'} amplitude = {cfmt(sum[b])}</div>
              <div style={{ color: '#6b6b64' }}>|amp| = {mag(sum[b]).toFixed(2)} · {interf(b)}</div>
              <div style={{ color: '#18181a' }}>Born p = {tot > 0 ? Math.round((mag(sum[b]) ** 2 / tot) * 100) : 0}%</div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 13, color: '#6b6b64', margin: 0, borderTop: '1px solid rgba(24,24,26,0.08)', paddingTop: 12 }}>
          Same basis, opposite phase → cancel (destructive). In phase → reinforce. <span style={{ fontFamily: 'var(--font-mono), monospace' }}>1 + i</span> lands at 45° — a phase off the four corners, the non-Clifford angle. The combine generates the continuum the corners couldn&rsquo;t name.
        </p>
      </section>

      {/* the glyphs — group divider */}
      <div style={{ borderTop: '1px solid rgba(24,24,26,0.12)', paddingTop: 18 }}>
        <p style={{ ...H, fontSize: 22, margin: 0 }}>the glyphs</p>
        <p style={{ fontSize: 13, color: '#6b6b64', margin: '2px 0 0' }}>forms synthesized from the codes — seen and grown</p>
      </div>

      {/* form synthesis — v producing the universal glyphs */}
      <section style={PANEL} className="space-y-3">
        <p style={LABEL}>// form synthesis (∨ → glyph)</p>
        <canvas ref={canvasRef} width={240} height={240} style={{ width: '100%', maxWidth: 300, borderRadius: 12, display: 'block', margin: '0 auto', background: '#fcfcfa' }} aria-label="synthesized form-constant" />
        <p style={{ ...H, fontSize: 18, textAlign: 'center', margin: '2px 0' }}>{fname}</p>
        <div className="flex flex-wrap gap-3 items-center" style={{ fontSize: 13, color: '#52524c' }}>
          <span>waves</span>
          {[1, 2, 3].map(sv => <button key={sv} onClick={() => setSym(sv)} style={{ ...stepBtn, width: 'auto', padding: '2px 10px', borderColor: sym === sv ? '#18181a' : 'rgba(24,24,26,0.18)', color: sym === sv ? '#18181a' : '#6b6b64' }}>{sv}</button>)}
          <button onClick={() => setCortical(v => !v)} style={{ ...stepBtn, width: 'auto', padding: '2px 12px' }}>{cortical ? 'map: cortical' : 'map: flat'}</button>
        </div>
        <label style={{ display: 'block', fontSize: 12, color: '#6b6b64' }}>twist (winding) <input type="range" min="0" max="1" step="0.01" value={twist} onChange={e => setTwist(parseFloat(e.target.value))} style={{ width: '100%' }} /></label>
        <label style={{ display: 'block', fontSize: 12, color: '#6b6b64' }}>frequency <input type="range" min="1" max="6" step="0.1" value={freq} onChange={e => setFreq(parseFloat(e.target.value))} style={{ width: '100%' }} /></label>
        <div className="flex flex-wrap gap-2 items-center" style={{ fontSize: 13, fontFamily: 'var(--font-mono), monospace' }}>
          <span style={{ color: '#6b6b64' }}>i-code phase / wave:</span>
          {Array.from({ length: sym }).map((_, nw) => (
            <button key={nw} onClick={() => setWph(a => a.map((p, i) => i === nw ? (p + 1) % 4 : p))} style={{ ...stepBtn, width: 'auto', padding: '2px 10px' }}>{PV[wph[nw] ?? 0]}</button>
          ))}
        </div>
        <p style={{ fontSize: 13, color: '#6b6b64', margin: 0, borderTop: '1px solid rgba(24,24,26,0.08)', paddingTop: 12 }}>
          i-code phases summed as waves (<span style={{ fontFamily: 'var(--font-mono), monospace' }}>∨/+</span>), then through the retino-cortical (log-polar) map — the universal psychedelic form-constants (Klüver; Bressloff–Cowan). Flat map → lattices; cortical map → tunnels, spirals, funnels. The universal forms, built from the codes — arbitrary scripts it can&rsquo;t make.
        </p>
      </section>

      {/* the alphabet — 8 constructed characters */}
      <section style={PANEL} className="space-y-3">
        <p style={LABEL}>// seen glyphs (vi) · 20 · sampled</p>
        <div className="grid grid-cols-4 gap-3">
          {ALPHABET.map((g, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <canvas ref={el => { glyphRefs.current[i] = el }} width={88} height={88} style={{ width: '100%', maxWidth: 88, borderRadius: 10, background: '#fcfcfa', display: 'block', margin: '0 auto' }} aria-label={`${g.name} — ${g.role}`} />
              <div style={{ ...H, fontSize: 17, marginTop: 6 }}>{g.sound}</div>
              <div style={{ fontSize: 11, color: '#6b6b64' }}>{g.name}</div>
              <div style={{ fontSize: 10, color: '#6b6b64', fontFamily: 'var(--font-mono), monospace' }}>{g.role}</div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 13, color: '#6b6b64', margin: 0, borderTop: '1px solid rgba(24,24,26,0.08)', paddingTop: 12 }}>
          Twenty seen glyphs — a sampled, notated inventory (vi&rsquo;s phonemes). The first eight are the hand-named core; the rest are sampled from the continuum and typed by their form. All twenty are samples of an innumerable space — vi&rsquo;s own notated set, in the spirit of how a script gets fixed, not copies of anyone&rsquo;s. The four turns are vowels (<span style={{ fontFamily: 'var(--font-mono), monospace' }}>ah ee oh oo</span>), the ground a breath (<span style={{ fontFamily: 'var(--font-mono), monospace' }}>h</span>), the binders consonants (<span style={{ fontFamily: 'var(--font-mono), monospace' }}>v</span> join, <span style={{ fontFamily: 'var(--font-mono), monospace' }}>z</span> sum). Designed and sayable, one valid mapping among many — not a revealed tongue.
        </p>
      </section>

      {/* dynamic glyphs — typed by form, grown on demand */}
      <section style={PANEL} className="space-y-3">
        <p style={LABEL}>// dynamic glyphs · grown</p>
        <div className="flex gap-2">
          <button onClick={grow} style={{ ...stepBtn, width: 'auto', padding: '5px 14px', fontSize: 13 }}>+ grow a glyph</button>
          {grown.length > 0 && <button onClick={() => setGrown([])} style={{ ...stepBtn, width: 'auto', padding: '5px 12px', fontSize: 13, color: '#a16207' }}>clear</button>}
        </div>
        {grown.length > 0 && (
          <div className="grid grid-cols-4 gap-3">
            {grown.map((g, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <canvas ref={el => { grownRefs.current[i] = el }} width={88} height={88} style={{ width: '100%', maxWidth: 88, borderRadius: 10, background: '#fcfcfa', display: 'block', margin: '0 auto' }} aria-label={`${g.c.name} — ${g.c.role}`} />
                <div style={{ ...H, fontSize: 16, marginTop: 6 }}>{g.c.sound}</div>
                <div style={{ fontSize: 10, color: '#6b6b64', fontFamily: 'var(--font-mono), monospace' }}>{g.c.role}</div>
              </div>
            ))}
          </div>
        )}
        <p style={{ fontSize: 13, color: '#6b6b64', margin: 0 }}>
          Each grow samples a new form from the continuum and reads its grammatical type off its shape — turn, binder, spiral, lattice. The alphabet is open; these are new characters, typed on sight. (Showing the last 12.)
        </p>
      </section>

      <p style={{ fontSize: 13, color: '#6b6b64', textAlign: 'center' }}>
        a faithful calculator of the two codes — i-code → phase, overlay → union, + → superposition. the algebra of one qubit, made typeable. <a href="/papers/logic-of-the-circle" style={{ borderBottom: '1px solid #cfcfc7' }}>the paper</a>.
      </p>
    </div>
  )
}

const stepBtn: React.CSSProperties = { width: 26, height: 26, borderRadius: 7, border: '1px solid rgba(24,24,26,0.18)', background: 'rgba(255,255,255,0.6)', color: '#18181a', fontFamily: 'var(--font-mono), monospace', fontSize: 14, lineHeight: 1, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }
