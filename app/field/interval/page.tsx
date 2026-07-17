'use client'
import { useEffect, useRef, useState } from 'react'

// the interval — one fixed tone, one you slide from unison up past the octave.
// near a simple ratio the two waves lock and sound smooth; a hair off unison they
// throb at the difference (beats); in between they grind (roughness in the critical
// band). this is sensory consonance and beating — Helmholtz; Plomp & Levelt 1965 —
// a physical fact about the ear, not a treatment and not a healing frequency.
// browser-only, web audio, keeps nothing.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

// nearest simple (just) ratios, unison up through the octave
const JUST: [number, string, number, number][] = [
  // ratio value, name, numerator, denominator
  [1 / 1, 'unison', 1, 1],
  [6 / 5, 'minor third', 6, 5],
  [5 / 4, 'major third', 5, 4],
  [4 / 3, 'perfect fourth', 4, 3],
  [3 / 2, 'perfect fifth', 3, 2],
  [5 / 3, 'major sixth', 5, 3],
  [2 / 1, 'octave', 2, 1],
]

// nearest simple ratio to a given value
const nearest = (r: number) => JUST.reduce((best, j) => (Math.abs(j[0] - r) < Math.abs(best[0] - r) ? j : best), JUST[0])

// crude sensory label for how the pair sounds at this ratio
const feel = (fA: number, fB: number, r: number): string => {
  const n = nearest(r)
  const cents = 1200 * Math.log2(r / n[0]) // signed distance to nearest just ratio
  const diff = Math.abs(fA - fB)
  if (Math.abs(cents) < 6) return 'smooth — locked on ' + n[1]
  if (r < 1.03 && diff > 0) return 'slow beats — ' + diff.toFixed(1) + ' Hz throb'
  if (Math.abs(cents) < 45) return 'close, faint beating near ' + n[1]
  return 'rough — inside the critical band'
}

export default function Interval() {
  const A = useRef<{ ctx: AudioContext; oscA: OscillatorNode; oscB: OscillatorNode; master: GainNode } | null>(null)
  const cv = useRef<HTMLCanvasElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [base, setBase] = useState(220)
  const [ratio, setRatio] = useState(1.0)
  const [vol, setVol] = useState(0.2)
  const baseR = useRef(220), ratioR = useRef(1.0), playR = useRef(false)

  const fA = base
  const fB = base * ratio
  const near = nearest(ratio)

  useEffect(() => { baseR.current = base; if (A.current) A.current.oscA.frequency.setTargetAtTime(base, A.current.ctx.currentTime, 0.02) }, [base])
  useEffect(() => { baseR.current = base; ratioR.current = ratio; if (A.current) A.current.oscB.frequency.setTargetAtTime(base * ratio, A.current.ctx.currentTime, 0.02) }, [ratio, base])
  useEffect(() => { if (A.current) A.current.master.gain.setTargetAtTime(playR.current ? vol : 0, A.current.ctx.currentTime, 0.05) }, [vol])

  const start = () => {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    const oscA = ctx.createOscillator(), oscB = ctx.createOscillator()
    const gA = ctx.createGain(), gB = ctx.createGain()
    const master = ctx.createGain()
    oscA.type = oscB.type = 'sine'
    oscA.frequency.value = base; oscB.frequency.value = base * ratio
    // two tones summed to mono, each at half so the sum stays in range
    gA.gain.value = 0.5; gB.gain.value = 0.5
    master.gain.value = 0
    oscA.connect(gA).connect(master)
    oscB.connect(gB).connect(master)
    master.connect(ctx.destination)
    oscA.start(); oscB.start()
    master.gain.setTargetAtTime(vol, ctx.currentTime, 0.1)
    A.current = { ctx, oscA, oscB, master }
    playR.current = true; setPlaying(true)
  }
  const stop = () => {
    const a = A.current; if (!a) return
    a.master.gain.setTargetAtTime(0, a.ctx.currentTime, 0.08)
    const ctx = a.ctx, oA = a.oscA, oB = a.oscB
    window.setTimeout(() => { try { oA.stop(); oB.stop(); ctx.close() } catch { } }, 400)
    A.current = null; playR.current = false; setPlaying(false)
  }
  const toggle = () => (playing ? stop() : start())
  const snap = () => setRatio(near[0])

  // cleanup on unmount — stop oscillators, close context
  useEffect(() => () => {
    const a = A.current
    if (a) { try { a.oscA.stop(); a.oscB.stop(); a.ctx.close() } catch { } A.current = null }
  }, [])

  // live waveform: the sum of the two sines, so the beating is visible as well as audible
  useEffect(() => {
    const g = cv.current!.getContext('2d')!; const W = 460, HH = 150
    let raf = 0
    const draw = (now: number) => {
      g.clearRect(0, 0, W, HH)
      const cy = HH / 2, on = playR.current
      const rr = ratioR.current
      const kA = (2 * Math.PI * 8) / W
      const kB = kA * rr
      const ph = on ? now * 0.0018 * (baseR.current / 220) : 0
      // component A (faint) and the summed wave (bold) — sum shows the beat envelope
      g.strokeStyle = '#3a6fbe'; g.lineWidth = 1.5; g.globalAlpha = on ? 0.35 : 0.2; g.beginPath()
      for (let x = 0; x <= W; x++) { const y = cy + 24 * Math.sin(kA * x + ph); x ? g.lineTo(x, y) : g.moveTo(x, y) }
      g.stroke()
      g.strokeStyle = '#db3a2a'; g.lineWidth = 2; g.globalAlpha = on ? 0.9 : 0.3; g.beginPath()
      for (let x = 0; x <= W; x++) {
        const y = cy + 24 * (Math.sin(kA * x + ph) + Math.sin(kB * x + ph)) / 2
        x ? g.lineTo(x, y) : g.moveTo(x, y)
      }
      g.stroke(); g.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])

  const btn: React.CSSProperties = { padding: '6px 11px', borderRadius: 9, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', fontSize: 12.5, color: '#18181a', cursor: 'pointer', fontFamily: MONO }
  const readout = (lbl: string, val: string) => (
    <div>
      <div style={{ ...LABEL, fontSize: 10 }}>{lbl}</div>
      <div style={{ fontFamily: MONO, fontSize: 15, color: '#18181a', marginTop: 2 }}>{val}</div>
    </div>
  )

  const beatHz = Math.abs(fA - fB)
  const showBeat = ratio < 1.03

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// the field · the interval</p>
        <h1 style={{ ...H, fontSize: 38, lineHeight: 1.05 }}>the interval</h1>
        <p style={{ color: '#52524c', fontSize: 16, lineHeight: 1.6 }}>Two tones. One holds still; the other you slide from unison up past the octave. Land on a simple ratio and the pair locks — smooth. A hair off unison, it throbs. In between, it grinds. That&apos;s beating and roughness — a fact about the ear, not a mood you have to take on faith. Headphones or speakers both work.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <div style={{ background: '#0e0e16', borderRadius: 12, padding: 10 }}>
          <canvas ref={cv} width={460} height={150} style={{ width: '100%', height: 'auto', display: 'block' }} aria-label="the two tones summed into one wave; near unison it throbs, off-ratio it grinds" />
        </div>
        <p style={{ fontSize: 12, color: '#6b6b64', textAlign: 'center', margin: 0 }}>red = the two tones added together. faint blue = tone A alone. when they beat, the red swells and fades.</p>

        <div style={{ textAlign: 'center' }}>
          <button onClick={toggle} style={{ ...btn, padding: '10px 26px', fontSize: 15, background: playing ? '#db3a2a' : '#18181a', color: '#fcfcfa', border: 'none' }}>{playing ? '■ stop' : '▶ play'}</button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3" style={{ textAlign: 'left' }}>
          {readout('tone A (fixed)', fA.toFixed(1) + ' Hz')}
          {readout('tone B', fB.toFixed(1) + ' Hz')}
          {readout('ratio', ratio.toFixed(3) + ' : 1')}
          {readout('nearest just', near[2] + ':' + near[3] + ' · ' + near[1])}
          {readout('beat', showBeat ? beatHz.toFixed(1) + ' Hz' : '—')}
          {readout('sound', feel(fA, fB, ratio))}
        </div>

        <div className="space-y-3" style={{ maxWidth: 380, margin: '0 auto' }}>
          <div>
            <div className="flex justify-between" style={{ fontSize: 12, color: '#6b6b64' }}><span>base tone (A)</span><span style={{ fontFamily: MONO, color: '#18181a' }}>{base} Hz</span></div>
            <input type="range" min={110} max={330} step={1} value={base} onChange={(e) => setBase(parseInt(e.target.value, 10))} style={{ width: '100%' }} aria-label="base tone" />
          </div>
          <div>
            <div className="flex justify-between" style={{ fontSize: 12, color: '#6b6b64' }}><span>slide tone B</span><span style={{ fontFamily: MONO, color: '#18181a' }}>{ratio.toFixed(3)} : 1</span></div>
            <input type="range" min={1.0} max={2.05} step={0.001} value={ratio} onChange={(e) => setRatio(parseFloat(e.target.value))} style={{ width: '100%' }} aria-label="ratio of tone B to tone A" />
          </div>
          <div>
            <div className="flex justify-between" style={{ fontSize: 12, color: '#6b6b64' }}><span>volume</span><span style={{ fontFamily: MONO, color: '#18181a' }}>{Math.round(vol * 100)}</span></div>
            <input type="range" min={0} max={0.6} step={0.01} value={vol} onChange={(e) => setVol(parseFloat(e.target.value))} style={{ width: '100%' }} aria-label="volume" />
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <button onClick={snap} style={{ ...btn, padding: '8px 18px', fontSize: 13, background: '#3a6fbe', color: '#fff', border: 'none' }} title="slide B to the nearest simple ratio">snap to {near[2]}:{near[3]} · {near[1]}</button>
          <p style={{ fontSize: 12, color: '#6b6b64', margin: '8px 0 0' }}>the lock: hear the roughness resolve into smoothness.</p>
        </div>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// the honest frame</p>
        <div style={PANEL}>
          <p style={{ margin: '0 0 10px', fontSize: 15, color: '#3a3a36', lineHeight: 1.6 }}>This is sensory consonance and beating. Two tones close in frequency add up to a wave that swells and fades at their difference — you hear that as beats. A little further apart and they fall inside the ear&apos;s critical band, where they clash as roughness. For tones with harmonics — the tones real instruments make — a simple ratio (1:1, 3:2, 2:1, and the rest) lines the overtones up, so their harmonics coincide rather than beat, and the pair sounds smoother. That much is physics — Helmholtz, and measured carefully by Plomp &amp; Levelt in 1965.</p>
          <p style={{ margin: '0 0 10px', fontSize: 13.5, color: '#52524c', lineHeight: 1.6 }}>The demo above plays pure sine tones, which carry no harmonics. There the effect is subtler — driven by the difference tone and critical-band roughness rather than coinciding overtones — so a fifth or octave is only mildly smoother than its neighbors.</p>
          <p style={{ margin: '0 0 10px', fontSize: 15, color: '#3a3a36', lineHeight: 1.6 }}>Whether smooth <i>sounds better</i> is partly cultural, not just acoustic: McDermott and colleagues (2016, <i>Nature</i>) found a remote Amazonian people who don&apos;t prefer consonance to dissonance. So the smoothness here is real and physical; the preference for it is a proposal about your ears and your upbringing, not a law.</p>
          <p style={{ margin: 0, fontSize: 13.5, color: '#52524c' }}>It bestows no health effect. This is acoustics, not sound-healing — the &ldquo;healing frequency&rdquo; claims around 432 Hz and the solfeggio numbers have no scientific support. Keep the volume moderate; headphones or speakers are both fine.</p>
        </div>
        <p style={{ fontSize: 12, color: '#6b6b64', lineHeight: 1.6, margin: 0 }}>Helmholtz, <i>Die Lehre von den Tonempfindungen</i> (1863); trans. Ellis, <i>On the Sensations of Tone</i> (1875) · Plomp &amp; Levelt, <i>J. Acoust. Soc. Am.</i> 1965 (tonal consonance and critical bandwidth) · McDermott, Schultz, Undurraga &amp; Godoy, <i>Nature</i> 2016 (consonance preference is not universal).</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// kin</p>
        <p style={{ margin: 0 }}>
          <a href="/papers/true-sound" style={{ borderBottom: '1px solid #6b6b64', color: '#52524c' }}>true sound</a> — the longer write-up. <a href="/field/binaural" style={{ borderBottom: '1px solid #6b6b64', color: '#52524c' }}>binaural</a> — two tones, one per ear, a beat made in the brain rather than the air.
        </p>
      </section>
    </div>
  )
}
