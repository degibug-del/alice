'use client'
import { useEffect, useRef, useState } from 'react'

// the drone — one held tone. no melody, no new note: the only thing that moves is
// volume. three detuned oscillators in unison (the classic drone trick — they don't
// agree perfectly, so the air between them shimmers even standing still). drag to
// breathe it by hand, or let it breathe on its own. real web audio, browser-only,
// keeps nothing.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />
const MONO = 'var(--font-mono), monospace'

const NOTES: [string, number][] = [
  ['ground · 65 Hz', 65.4],
  ['low · 98 Hz', 98.0],
  ['middle · 196 Hz', 196.0],
  ['high · 330 Hz', 330.0],
]

export default function Drone() {
  const A = useRef<{ ctx: AudioContext; oscs: OscillatorNode[]; master: GainNode } | null>(null)
  const [on, setOn] = useState(false)
  const [vol, setVol] = useState(0)
  const [auto, setAuto] = useState(true)
  const [note, setNote] = useState(1)
  const volR = useRef(0), autoR = useRef(true), dragging = useRef(false)
  const cv = useRef<HTMLCanvasElement | null>(null)
  const phase = useRef(0)

  useEffect(() => { volR.current = vol }, [vol])
  useEffect(() => { autoR.current = auto }, [auto])

  const start = () => {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext
    const ctx = new Ctx()
    const master = ctx.createGain(); master.gain.value = 0
    const detunes = [-7, 0, 9]
    const oscs = detunes.map((d) => {
      const o = ctx.createOscillator(); o.type = 'sine'
      o.frequency.value = NOTES[note][1]
      o.detune.value = d
      const g = ctx.createGain(); g.gain.value = d === 0 ? 0.5 : 0.32
      o.connect(g).connect(master)
      o.start()
      return o
    })
    master.connect(ctx.destination)
    A.current = { ctx, oscs, master }
    setOn(true)
  }
  const stop = () => {
    const a = A.current; if (!a) return
    a.master.gain.setTargetAtTime(0, a.ctx.currentTime, 0.4)
    const ctx = a.ctx, oscs = a.oscs
    window.setTimeout(() => { oscs.forEach(o => { try { o.stop() } catch {} }); try { ctx.close() } catch {} }, 900)
    A.current = null; setOn(false); setVol(0)
  }
  const toggle = () => (on ? stop() : start())

  const changeNote = (i: number) => {
    setNote(i)
    if (A.current) A.current.oscs.forEach(o => o.frequency.setTargetAtTime(NOTES[i][1], A.current!.ctx.currentTime, 0.25))
  }

  // breathing loop: manual drag overrides; otherwise a slow auto-swell
  useEffect(() => {
    let raf = 0, t = 0
    const loop = () => {
      t += 0.012
      if (on) {
        let v: number
        if (dragging.current) v = volR.current
        else if (autoR.current) { v = 0.18 + 0.5 * (0.5 + 0.5 * Math.sin(t)); setVol(v) }
        else v = volR.current
        if (A.current) A.current.master.gain.setTargetAtTime(v, A.current.ctx.currentTime, 0.25)
      }
      // draw
      const ctx = cv.current?.getContext('2d')
      if (ctx) {
        const W = 280, Hh = 280
        ctx.clearRect(0, 0, W, Hh)
        const v = on ? volR.current : 0.04
        const r = 30 + v * 95
        const grd = ctx.createRadialGradient(W / 2, Hh / 2, r * 0.2, W / 2, Hh / 2, r)
        grd.addColorStop(0, `rgba(154,36,27,${0.55 + v * 0.4})`)
        grd.addColorStop(1, `rgba(176,134,58,${0.08 + v * 0.18})`)
        ctx.fillStyle = grd
        ctx.beginPath(); ctx.arc(W / 2, Hh / 2, r, 0, Math.PI * 2); ctx.fill()
        ctx.strokeStyle = `rgba(24,31,18,${0.18 + v * 0.3})`; ctx.lineWidth = 1.4
        ctx.beginPath(); ctx.arc(W / 2, Hh / 2, r, 0, Math.PI * 2); ctx.stroke()
      }
      phase.current = t
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on])

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!on) return
    dragging.current = true; setAuto(false)
    move(e)
  }
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging.current) return
    const r = cv.current!.getBoundingClientRect()
    const v = 1 - Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))
    setVol(v)
  }
  const up = () => { dragging.current = false }

  const btn: React.CSSProperties = { padding: '7px 13px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', fontSize: 13, color: '#18181a', cursor: 'pointer', fontFamily: MONO }

  return (
    <div className="max-w-2xl mx-auto space-y-7" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// the workshop · the drone</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the drone</h1>
        <p style={{ color: '#3a3a36', fontSize: 16, lineHeight: 1.55 }}>one note, held. no melody — the pitch never moves once you start. the only thing alive is volume: swell it up, let it fall, swell again. the solution to monotony is volume.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <canvas ref={cv} width={280} height={280} onPointerDown={onDown} onPointerMove={move} onPointerUp={up} onPointerLeave={up}
          style={{ width: '100%', maxWidth: 280, aspectRatio: '1', display: 'block', margin: '0 auto', cursor: on ? 'ns-resize' : 'default', touchAction: 'none' }}
          aria-label="a glow that swells and falls with the drone's volume — drag vertically to breathe it by hand" />

        <div style={{ textAlign: 'center' }}>
          <button onClick={toggle} style={{ ...btn, padding: '10px 26px', fontSize: 15, background: on ? '#db3a2a' : '#18181a', color: '#f7f7f4', border: 'none' }}>{on ? '■ stop' : '▶ start the drone'}</button>
          <p style={{ fontSize: 13, color: '#6b6b64', margin: '8px 0 0' }}>
            {NOTES[note][0]} · volume <span style={{ fontFamily: MONO, color: '#18181a' }}>{Math.round(vol * 100)}%</span> · <span style={{ ...H, fontSize: 16 }}>{!on ? 'silent' : auto ? 'breathing on its own' : 'you\'re breathing it'}</span>
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {NOTES.map(([n], i) => (
            <button key={n} style={{ ...btn, background: note === i ? '#18181a' : 'rgba(255,255,255,0.6)', color: note === i ? '#f7f7f4' : '#18181a' }} onClick={() => changeNote(i)}>{n.split(' · ')[0]}</button>
          ))}
        </div>
        <div style={{ textAlign: 'center' }}>
          <button style={{ ...btn, background: auto ? '#f3c03e' : 'rgba(255,255,255,0.6)', color: auto ? '#1a140b' : '#18181a' }} onClick={() => setAuto(a => !a)}>{auto ? 'auto-breathe · on' : 'auto-breathe · off (drag the glow)'}</button>
        </div>
        <p style={{ fontSize: 12, color: '#6b6b64', textAlign: 'center', margin: 0 }}>three tones, slightly out of tune with each other — that's the shimmer. pick where it begins, then only move the volume. drag the glow up and down to breathe it yourself.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13.5, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// the idea</p>
        <p style={{ margin: 0 }}>A drone never changes note — what makes it feel alive instead of dead is breath. Same value, moving amplitude. You don't escape monotony by reversing direction; you escape it by making the one direction breathe. The classic drone trick — a few oscillators tuned slightly apart, not quite agreeing — gives even a single held pitch a living shimmer, with no melody at all.</p>
      </section>
    </div>
  )
}
