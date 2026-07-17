'use client'
import { useEffect, useRef, useState } from 'react'

// binaural — two steady tones, one to each ear, slightly apart; the brain fuses them
// into a pulse at the difference (Dove 1839; Oster 1973). headphones required — the
// tones must reach each ear separately. an audio experience to relax or focus with,
// not a treatment: the evidence is real but modest and mixed. browser-only, web audio.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H1: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '16px 18px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const BANDS: [string, string, number, string][] = [
  ['delta', '0.5–4 Hz', 2, 'deep sleep'],
  ['theta', '4–7 Hz', 6, 'meditation, drift'],
  ['alpha', '8–13 Hz', 10, 'calm focus'],
  ['beta', '13–30 Hz', 20, 'alertness'],
  ['gamma', '30–50 Hz', 40, 'high arousal · at the edge of fusion'],
]

export default function Binaural() {
  const A = useRef<{ ctx: AudioContext; oscL: OscillatorNode; oscR: OscillatorNode; master: GainNode } | null>(null)
  const cv = useRef<HTMLCanvasElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [base, setBase] = useState(200)
  const [beat, setBeat] = useState(10)
  const [vol, setVol] = useState(0.22)
  const [band, setBand] = useState('alpha')
  const baseR = useRef(200), beatR = useRef(10), playR = useRef(false)

  useEffect(() => { baseR.current = base; if (A.current) A.current.oscL.frequency.setTargetAtTime(base, A.current.ctx.currentTime, 0.02) }, [base])
  useEffect(() => { beatR.current = beat; if (A.current) A.current.oscR.frequency.setTargetAtTime(base + beat, A.current.ctx.currentTime, 0.02) }, [beat, base])
  useEffect(() => { if (A.current) A.current.master.gain.setTargetAtTime(playR.current ? vol : 0, A.current.ctx.currentTime, 0.05) }, [vol])

  const start = () => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscL = ctx.createOscillator(), oscR = ctx.createOscillator()
    const gL = ctx.createGain(), gR = ctx.createGain()
    const pL = ctx.createStereoPanner(), pR = ctx.createStereoPanner()
    const master = ctx.createGain()
    oscL.type = oscR.type = 'sine'
    oscL.frequency.value = base; oscR.frequency.value = base + beat
    pL.pan.value = -1; pR.pan.value = 1
    master.gain.value = 0
    oscL.connect(gL).connect(pL).connect(master)
    oscR.connect(gR).connect(pR).connect(master)
    master.connect(ctx.destination)
    oscL.start(); oscR.start()
    master.gain.setTargetAtTime(vol, ctx.currentTime, 0.1)
    A.current = { ctx, oscL, oscR, master }
    playR.current = true; setPlaying(true)
  }
  const stop = () => {
    const a = A.current; if (!a) return
    a.master.gain.setTargetAtTime(0, a.ctx.currentTime, 0.08)
    const ctx = a.ctx, oL = a.oscL, oR = a.oscR
    window.setTimeout(() => { try { oL.stop(); oR.stop(); ctx.close() } catch { } }, 400)
    A.current = null; playR.current = false; setPlaying(false)
  }
  const toggle = () => (playing ? stop() : start())
  const pickBand = (name: string, b: number) => { setBand(name); setBeat(b) }

  useEffect(() => {
    const ctx = cv.current!.getContext('2d')!; const W = 460, HH = 150
    let raf = 0
    const draw = (now: number) => {
      ctx.clearRect(0, 0, W, HH)
      const cy = HH / 2, amp = 34, on = playR.current
      const kL = (2 * Math.PI * 9) / W
      const kR = (2 * Math.PI * (9 + Math.max(0.6, beatR.current * 0.45))) / W
      const ph = on ? now * 0.0016 * (baseR.current / 200) : 0
      const drawWave = (k: number, color: string) => {
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.globalAlpha = on ? 0.9 : 0.35; ctx.beginPath()
        for (let x = 0; x <= W; x++) { const y = cy + amp * Math.sin(k * x + ph); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y) }
        ctx.stroke(); ctx.globalAlpha = 1
      }
      drawWave(kL, '#3a6fbe'); drawWave(kR, '#db3a2a')
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])

  const btn: React.CSSProperties = { padding: '6px 11px', borderRadius: 9, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', fontSize: 12.5, color: '#18181a', cursor: 'pointer', fontFamily: MONO }
  const slider = (lbl: string, v: number, set: (n: number) => void, min: number, max: number, step: number, unit: string) => (
    <div>
      <div className="flex justify-between" style={{ fontSize: 12, color: '#6b6b64' }}><span>{lbl}</span><span style={{ fontFamily: MONO, color: '#18181a' }}>{v.toFixed(step < 1 ? 1 : 0)}{unit}</span></div>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(parseFloat(e.target.value))} style={{ width: '100%' }} aria-label={lbl} />
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// the field · binaural</p>
        <h1 style={{ ...H1, fontSize: 38, lineHeight: 1.05 }}>binaural</h1>
        <p style={{ color: '#52524c', fontSize: 16, lineHeight: 1.6 }}>Two steady tones — one in each ear, a little apart. Your brain fuses them into a single slow pulse at the difference between them: a binaural beat. Pick a base tone and how far apart, or tap a band. The pulse is made in you, not in the air — so it needs headphones.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <div style={{ background: '#0e0e16', borderRadius: 12, padding: 10 }}>
          <canvas ref={cv} width={460} height={150} style={{ width: '100%', height: 'auto', display: 'block' }} aria-label="two slightly different sine waves, one per ear, drifting" />
        </div>
        <p style={{ fontSize: 12, color: '#6b6b64', textAlign: 'center', margin: 0 }}>blue = left ear · red = right ear. they drift past each other; your brain turns that drift into the beat.</p>

        <div style={{ textAlign: 'center' }}>
          <button onClick={toggle} style={{ ...btn, padding: '10px 26px', fontSize: 15, background: playing ? '#db3a2a' : '#18181a', color: '#fcfcfa', border: 'none' }}>{playing ? '■ stop' : '▶ play'}</button>
          <p style={{ fontSize: 12, color: '#6b6b64', margin: '8px 0 0' }}>
            left <span style={{ fontFamily: MONO, color: '#18181a' }}>{base} Hz</span> · right <span style={{ fontFamily: MONO, color: '#18181a' }}>{base + beat} Hz</span> · beat <span style={{ fontFamily: MONO, color: '#18181a' }}>{beat} Hz</span> · <span style={{ ...H1, fontSize: 16 }}>{band}</span>
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {BANDS.map(([n, r, b]) => (
            <button key={n} style={{ ...btn, background: band === n ? '#18181a' : 'rgba(255,255,255,0.6)', color: band === n ? '#fcfcfa' : '#18181a' }} onClick={() => pickBand(n, b)} title={r}>{n} · {r}</button>
          ))}
        </div>

        <div className="space-y-3" style={{ maxWidth: 360, margin: '0 auto' }}>
          {slider('base tone', base, setBase, 90, 440, 1, ' Hz')}
          {slider('beat (difference)', beat, (v) => { setBeat(v); setBand('custom') }, 0.5, 40, 0.5, ' Hz')}
          {slider('volume', vol, setVol, 0, 0.7, 0.01, '')}
        </div>
      </section>

      <section style={{ ...PANEL, borderColor: 'rgba(219,58,42,0.2)' }}>
        <p style={{ ...LABEL, marginBottom: 8 }}>// before you put it on</p>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, color: '#52524c', lineHeight: 1.6 }}>
          <li><b>headphones required.</b> through speakers the tones mix in the air and the effect is gone.</li>
          <li>keep the volume moderate — like any headphone audio, long sessions loud enough risk your hearing.</li>
          <li>don't use a sleep or relax preset while driving or operating machinery.</li>
          <li>an experience for calm or focus, <b>not</b> a medical device or a treatment for anything. seizure history: be cautious, and skip any flashing-light visuals.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// the honest science</p>
        <div style={PANEL}>
          <p style={{ margin: '0 0 10px', fontSize: 15, color: '#3a3a36', lineHeight: 1.6 }}>Binaural beats were first described by Heinrich Wilhelm Dove in 1839 and brought to a wide audience by Gerald Oster's 1973 <i>Scientific American</i> piece. The mechanism is real perception. The <b>benefits</b> are another matter: the strongest meta-analysis found a medium overall effect across 22 studies, and a 2023 systematic review leaned negative — of 14 EEG studies, 5 supported entrainment, 8 contradicted it, and 1 was mixed.</p>
          <p style={{ margin: 0, fontSize: 13.5, color: '#52524c' }}>So: try it as an experience, notice what it does for <i>you</i>, and don't trust anyone (including this page) who promises a guaranteed effect.</p>
        </div>
        <p style={{ fontSize: 12, color: '#6b6b64', lineHeight: 1.6, margin: 0 }}>Dove 1839 · Oster, <i>Scientific American</i> 1973 · Garcia-Argibay, Santed &amp; Reales 2019 (meta-analysis) · Ingendoh et al. 2023, <i>PLOS ONE</i> (systematic review).</p>
      </section>
    </div>
  )
}
