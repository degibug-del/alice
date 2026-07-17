'use client'
import { useEffect, useRef, useState } from 'react'

// geometrize the lung — the bronchial tree drawn as its real geometry: a self-similar
// dichotomous branching fractal (Weibel 1963), radii by Murray's law (r_p^3 = r_1^3 + r_2^3;
// symmetric child = parent / 2^(1/3) ≈ 0.794×), ~23 generations trachea→alveoli. then use
// SOUND to probe that structure, the way percussion and auscultation read the chest through
// acoustics. each segment is modeled as a quarter-wave open-closed tube, f = (2n-1)·c/(4L),
// c ≈ 343 m/s: drive a tone and segments near their resonance light up. a simplified 1-D
// acoustic toy — it diagnoses nothing and heals nothing. browser-only, web audio, keeps nothing.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H1: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '16px 18px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const C = 343                    // speed of sound in air, m/s (20°C)
const MURRAY = Math.pow(2, -1 / 3) // ≈ 0.7937 — symmetric Murray's-law radius ratio
const LEN_RATIO = 0.85           // conducting-airway length shrinks ~similarly each generation
// trachea, generation 0: ~0.09 m long, ~0.009 m radius (Weibel A order of magnitude)
const L0 = 0.09, R0 = 0.009
const BG = '#0e0e16'
const CALM = '#5a86b8'           // resting branch color (cool)
const LIT = '#f3c03e'            // near-resonance highlight (warm)
const HOT = '#db3a2a'            // at-resonance

type Seg = { x1: number; y1: number; x2: number; y2: number; r: number; len: number; f1: number; gen: number }

// quarter-wave open-closed fundamental for a tube of length L: f = c / (4L)
const fundamental = (len: number) => C / (4 * len)

function buildTree(gens: number, W: number, Hh: number): Seg[] {
  const segs: Seg[] = []
  const spread = 0.42          // half-angle each split fans out, radians
  const startLen = Hh * 0.20   // px length of trachea on screen
  const px = startLen / L0     // px per metre, for consistent on-screen scaling

  // recurse: draw a branch, then two children rotated ±spread, scaled by Murray / length ratio
  const grow = (x: number, y: number, ang: number, gen: number, physLen: number, physR: number, screenLen: number) => {
    const x2 = x + Math.sin(ang) * screenLen
    const y2 = y - Math.cos(ang) * screenLen
    segs.push({ x1: x, y1: y, x2, y2, r: physR, len: physLen, f1: fundamental(physLen), gen })
    if (gen >= gens - 1) return
    const nLen = physLen * LEN_RATIO
    const nR = physR * MURRAY
    const nScreen = screenLen * LEN_RATIO
    grow(x2, y2, ang - spread, gen + 1, nLen, nR, nScreen)
    grow(x2, y2, ang + spread, gen + 1, nLen, nR, nScreen)
  }
  grow(W / 2, Hh * 0.97, 0, 0, L0, R0, startLen)
  return segs
  void px
}

export default function Lung() {
  const cv = useRef<HTMLCanvasElement | null>(null)
  const A = useRef<{ ctx: AudioContext; osc: OscillatorNode; master: GainNode } | null>(null)
  const segsRef = useRef<Seg[]>([])
  const freqRef = useRef(400)
  const playRef = useRef(false)

  const [gens, setGens] = useState(7)
  const [freq, setFreq] = useState(400)
  const [vol, setVol] = useState(0.14)
  const [playing, setPlaying] = useState(false)
  const [hits, setHits] = useState(0)      // segments near resonance right now

  const W = 460, Hh = 360

  // rebuild the tree whenever generation count changes
  useEffect(() => { segsRef.current = buildTree(gens, W, Hh) }, [gens])

  useEffect(() => { freqRef.current = freq; if (A.current) A.current.osc.frequency.setTargetAtTime(freq, A.current.ctx.currentTime, 0.02) }, [freq])
  useEffect(() => { if (A.current) A.current.master.gain.setTargetAtTime(playRef.current ? vol : 0, A.current.ctx.currentTime, 0.05) }, [vol])

  const start = () => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    const osc = ctx.createOscillator(), master = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = freqRef.current
    master.gain.value = 0
    osc.connect(master).connect(ctx.destination)
    osc.start()
    master.gain.setTargetAtTime(vol, ctx.currentTime, 0.1)
    A.current = { ctx, osc, master }
    playRef.current = true; setPlaying(true)
  }
  const stop = () => {
    const a = A.current; if (!a) return
    a.master.gain.setTargetAtTime(0, a.ctx.currentTime, 0.08)
    const ctx = a.ctx, o = a.osc
    window.setTimeout(() => { try { o.stop(); ctx.close() } catch { } }, 300)
    A.current = null; playRef.current = false; setPlaying(false)
  }
  const toggle = () => (playing ? stop() : start())

  // how strongly a segment resonates at frequency f — check its odd harmonics
  // (open-closed tube resonates at (2n-1)·f1). returns 0..1 nearness, and true if any harmonic is close.
  const resonance = (seg: Seg, f: number) => {
    let best = 0
    for (let n = 1; n <= 5; n++) {
      const fn = (2 * n - 1) * seg.f1
      const cents = 1200 * Math.log2(f / fn)          // musical distance in cents
      const near = Math.max(0, 1 - Math.abs(cents) / 260) // within ~a whole-tone-ish band
      if (near > best) best = near
    }
    return best
  }

  useEffect(() => {
    const ctx = cv.current!.getContext('2d')!
    let raf = 0, frame = 0
    const draw = () => {
      ctx.fillStyle = BG; ctx.fillRect(0, 0, W, Hh)
      const segs = segsRef.current
      const f = freqRef.current
      const on = playRef.current
      let nearCount = 0
      for (const s of segs) {
        const res = on ? resonance(s, f) : 0
        if (res > 0.5) nearCount++
        // color: cool at rest, warms toward HOT as resonance approaches
        let color = CALM
        if (res > 0.85) color = HOT
        else if (res > 0.4) color = LIT
        ctx.strokeStyle = color
        ctx.globalAlpha = on ? (0.4 + 0.6 * res) : 0.72
        ctx.lineWidth = Math.max(1, s.r * 2600 / (W / 460)) // radius (m) → px, Murray keeps it tapering
        ctx.lineCap = 'round'
        ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke()
        // glow on true resonance
        if (res > 0.85 && on) {
          ctx.globalAlpha = 0.35; ctx.lineWidth += 5; ctx.strokeStyle = HOT
          ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
      if (++frame % 6 === 0) setHits(nearCount)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // stop audio on unmount
  useEffect(() => () => { const a = A.current; if (a) { try { a.osc.stop(); a.ctx.close() } catch { } } }, [])

  const segCount = segsRef.current.length || (Math.pow(2, gens) - 1)
  // report the resonant band of the currently drawn tree (smallest → largest segment fundamental)
  const fSmallest = fundamental(L0 * Math.pow(LEN_RATIO, gens - 1)) // deepest branch, highest f
  const fLargest = fundamental(L0)                                   // trachea, lowest f

  const btn: React.CSSProperties = { padding: '7px 12px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', fontSize: 13, color: '#18181a', cursor: 'pointer', fontFamily: MONO }
  const slider = (lbl: string, v: number, set: (n: number) => void, min: number, max: number, step: number, unit: string, dp = 0) => (
    <div>
      <div className="flex justify-between" style={{ fontSize: 12, color: '#6b6b64' }}><span>{lbl}</span><span style={{ fontFamily: MONO, color: '#18181a' }}>{v.toFixed(dp)}{unit}</span></div>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(parseFloat(e.target.value))} style={{ width: '100%' }} aria-label={lbl} />
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · lung</p>
        <h1 style={{ ...H1, fontSize: 38, lineHeight: 1.05 }}>the lung, geometrized</h1>
        <p style={{ color: '#52524c', fontSize: 16, lineHeight: 1.6 }}>
          Draw the organ as its real geometry: a branching tree that splits in two again and again,
          each child a scaled copy of its parent by <b>Murray&rsquo;s law</b>. Then probe that structure
          with sound — the way a doctor reads a chest by tapping it (percussion) and listening (auscultation).
          Play a tone, and the branches whose pipe-length resonates near it light up.
        </p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-3">
        <canvas ref={cv} width={W} height={Hh}
          style={{ width: '100%', maxWidth: W, aspectRatio: `${W}/${Hh}`, borderRadius: 12, display: 'block', margin: '0 auto', border: '1px solid rgba(24,24,26,0.08)' }}
          aria-label="the bronchial tree drawn as a branching fractal; branches near the driven tone's resonance light up" />

        <div style={{ textAlign: 'center' }}>
          <button onClick={toggle} style={{ ...btn, padding: '10px 26px', fontSize: 15, background: playing ? HOT : '#18181a', color: '#fcfcfa', border: 'none' }}>{playing ? '■ stop probe' : '▶ probe with sound'}</button>
          <p style={{ fontSize: 12, color: '#6b6b64', margin: '8px 0 0' }}>
            tone <span style={{ fontFamily: MONO, color: '#18181a' }}>{freq} Hz</span> ·
            generations <span style={{ fontFamily: MONO, color: '#18181a' }}>{gens}</span> ·
            segments <span style={{ fontFamily: MONO, color: '#18181a' }}>{segCount}</span> ·
            resonating <span style={{ fontFamily: MONO, color: hits ? HOT : '#18181a' }}>{playing ? hits : 0}</span>
          </p>
        </div>

        <div className="space-y-3" style={{ maxWidth: 360, margin: '0 auto' }}>
          {slider('generations (depth of the tree)', gens, (v) => setGens(Math.round(v)), 4, 10, 1, '')}
          {slider('probe tone', freq, setFreq, 60, 2000, 1, ' Hz')}
          {slider('volume', vol, setVol, 0, 0.4, 0.01, '', 2)}
        </div>

        <p style={{ fontSize: 12, color: '#6b6b64', textAlign: 'center', margin: 0, lineHeight: 1.55 }}>
          cool blue = at rest · gold = near resonance · red = on resonance.
          each segment is treated as a closed pipe of its own length; short branches ring high, the trachea rings low.
          this tree&rsquo;s branches resonate roughly <span style={{ fontFamily: MONO, color: '#18181a' }}>{Math.round(fLargest)}</span>–<span style={{ fontFamily: MONO, color: '#18181a' }}>{Math.round(fSmallest)} Hz</span>.
        </p>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// five lobes, not five-fold</p>
        <div style={PANEL}>
          <p style={{ margin: '0 0 10px', fontSize: 15, color: '#3a3a36', lineHeight: 1.6 }}>
            The lung has <b>five lobes</b> — three on the right (upper, middle, lower), two on the left
            (upper, lower; the heart takes the room where a third would go). That&rsquo;s the honest reading
            of &ldquo;fivefold&rdquo;: the lung is <b>lobed and self-similar</b>, not pentaradially symmetric
            like a starfish.
          </p>
          <p style={{ margin: 0, fontSize: 13.5, color: '#52524c', lineHeight: 1.6 }}>
            Its real symmetry is the branching itself — the same split repeated across scales, the signature of a fractal.
            Claiming a five-fold radial symmetry would be exactly the kind of pretty overclaim the
            <a href="/field/geochembio" style={{ color: '#2f5aa8' }} className="hover:underline"> shapes game</a> is built to catch.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// the honest science under it</p>
        <div style={PANEL}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 15, color: '#3a3a36', lineHeight: 1.6 }}>
            <li><b>the tree is a fractal.</b> The airway splits in two, again and again — dichotomous branching, ~23 generations from trachea to alveoli, each level a scaled copy of the last. <span style={{ color: '#6b6b64' }}>(Weibel 1963; Mandelbrot noted the self-similarity)</span></li>
            <li><b>the radii follow Murray&rsquo;s law.</b> <span style={{ fontFamily: MONO, fontSize: 13 }}>r<sub>parent</sub><sup>3</sup> = r<sub>1</sub><sup>3</sup> + r<sub>2</sub><sup>3</sup></span> — for a symmetric split each child is parent&nbsp;/&nbsp;2<sup>1/3</sup> ≈ <b>0.794×</b>. Balances the cost of moving air against the cost of building the pipe. <span style={{ color: '#6b6b64' }}>(Murray 1926)</span></li>
            <li><b>lengths shrink too</b>, so diameter falls about 0.79 per generation in the conducting airways — the taper you see in the drawing.</li>
            <li><b>sound is a real probe of structure.</b> A pipe of length L resonates: closed at one end (open-closed), <span style={{ fontFamily: MONO, fontSize: 13 }}>f = (2n&minus;1)·c/(4L)</span> — a quarter-wave, odd harmonics only; open at both ends, <span style={{ fontFamily: MONO, fontSize: 13 }}>f = n·c/(2L)</span>. With c ≈ <b>343 m/s</b>, the tree has a spectrum set by its geometry. This model uses the open-closed case per segment.</li>
            <li><b>that&rsquo;s what percussion and auscultation do.</b> A clinician taps the chest — well-aerated lung rings <i>resonant</i>, fluid or solid tissue sounds <i>dull</i> — and listens for crackles and wheezes. Reading structure and air through acoustics is ordinary medicine.</li>
            <li><b>sound can make structure visible.</b> Bow a sand-strewn plate and it settles into standing-wave patterns along the nodal lines. <span style={{ color: '#6b6b64' }}>(Ernst Chladni, 1787)</span> Real physics — the geometry of a vibration made to appear.</li>
          </ul>
        </div>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// what this is not</p>
        <div style={{ ...PANEL, borderColor: 'rgba(219,58,42,0.25)' }}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14.5, color: '#52524c', lineHeight: 1.6 }}>
            <li>this is an <b>acoustic toy</b>, not a medical device — a simplified 1-D model of an idealized tree. It diagnoses nothing and reads nothing about you.</li>
            <li>it is <b>not sound-healing.</b> No frequency &ldquo;resonates with your lungs to heal them.&rdquo; Resonance <i>probing</i> structure is real physics; sound as therapy for an organ is not — there is no &ldquo;sacred geometry&rdquo; a tone unlocks. That confusion is the woo the shapes game exists to catch.</li>
            <li>Chladni patterns and cymatics are real standing-wave physics and lovely to watch — but making sand dance is not medicine, and neither is this.</li>
          </ul>
        </div>
      </section>

      <section className="space-y-2" style={{ fontSize: 12, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// sources</p>
        <p style={{ margin: 0 }}>Weibel, <i>Morphometry of the Human Lung</i> (1963), the &ldquo;A&rdquo; model · Murray, &ldquo;The Physiological Principle of Minimum Work,&rdquo; PNAS (1926) · Hess&ndash;Murray diameter ratio 2<sup>&minus;1/3</sup> ≈ 0.794 in conducting airways · standard tube-resonance acoustics, open-closed f = (2n&minus;1)c/4L and open-open f = nc/2L, c ≈ 343 m/s at 20°C · chest percussion &amp; auscultation, standard physical examination (see &ldquo;Lung Sounds,&rdquo; StatPearls/NCBI) · Chladni, <i>Entdeckungen über die Theorie des Klanges</i> (1787).</p>
      </section>
    </div>
  )
}
