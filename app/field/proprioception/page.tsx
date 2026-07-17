'use client'
import { useEffect, useRef, useState } from 'react'

// proprioception — laserbrain × phronesis ai. A Kuramoto field whose every
// internal variable is measurable: phases, coupling K, coherence R. Complete
// self-state, nothing hidden — proprioception without a ceiling, for a machine.
// On demand the page samples the live numbers and hands them to /api/ai; it
// speaks the state in first person. phronesis ai is a persona reading gauges;
// the field does not feel. Runs in the browser; keeps nothing. Network only
// for the speak call.

const N = 64
const TAU = Math.PI * 2

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

export default function Proprioception() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [Kui, setKui] = useState(1.2)
  const K = useRef(1.2)
  const phase = useRef<number[]>([])
  const freq = useRef<number[]>([])
  const snap = useRef({ R: 0, meanW: 0, sigma: 0 })
  const rEl = useRef<HTMLSpanElement | null>(null)
  const wEl = useRef<HTMLSpanElement | null>(null)
  const sEl = useRef<HTMLSpanElement | null>(null)
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    const ph: number[] = [], fr: number[] = []
    for (let i = 0; i < N; i++) {
      ph.push(Math.random() * TAU)
      fr.push(2.0 + (Math.random() + Math.random() + Math.random() - 1.5) * 0.8)
    }
    phase.current = ph
    freq.current = fr

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const S = 340
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = S * dpr
    canvas.height = S * dpr
    ctx.scale(dpr, dpr)
    const CX = S / 2, CY = S / 2, RAD = 128

    let raf = 0, last = performance.now()
    const loop = (now: number) => {
      let dt = (now - last) / 1000; last = now; dt = Math.min(0.05, dt)
      const p = phase.current, f = freq.current

      let re = 0, im = 0
      for (let i = 0; i < N; i++) { re += Math.cos(p[i]); im += Math.sin(p[i]) }
      re /= N; im /= N
      const R = Math.hypot(re, im), psi = Math.atan2(im, re)

      const k = K.current
      let sumW = 0
      for (let i = 0; i < N; i++) {
        const w = f[i] + k * R * Math.sin(psi - p[i])
        sumW += w
        p[i] = (p[i] + w * dt) % TAU
      }
      const meanW = sumW / N
      const sigma = R > 1e-6 ? Math.sqrt(Math.max(0, -2 * Math.log(R))) : 5.26
      snap.current = { R, meanW, sigma }

      ctx.clearRect(0, 0, S, S)
      ctx.strokeStyle = 'rgba(24,24,26,0.12)'
      ctx.lineWidth = 1
      ctx.beginPath(); ctx.arc(CX, CY, RAD, 0, TAU); ctx.stroke()
      ctx.fillStyle = '#3a6fbe'
      ctx.globalAlpha = 0.75
      for (let i = 0; i < N; i++) {
        ctx.beginPath()
        ctx.arc(CX + RAD * Math.cos(p[i]), CY - RAD * Math.sin(p[i]), 4.5, 0, TAU)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      const mx = CX + RAD * R * Math.cos(psi), my = CY - RAD * R * Math.sin(psi)
      ctx.strokeStyle = '#db3a2a'
      ctx.lineWidth = 2.5
      ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(mx, my); ctx.stroke()
      ctx.fillStyle = '#db3a2a'
      ctx.beginPath(); ctx.arc(mx, my, 5.5, 0, TAU); ctx.fill()
      ctx.fillStyle = 'rgba(24,24,26,0.45)'
      ctx.beginPath(); ctx.arc(CX, CY, 3, 0, TAU); ctx.fill()

      if (rEl.current) rEl.current.textContent = R.toFixed(3)
      if (wEl.current) wEl.current.textContent = meanW.toFixed(2)
      if (sEl.current) sEl.current.textContent = sigma.toFixed(2)

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const perturb = () => {
    const p = phase.current
    for (let i = 0; i < p.length; i++) p[i] += (Math.random() - 0.5) * TAU * 1.6
  }

  const speak = async () => {
    if (busy) return
    setBusy(true); setErr('')
    const { R, meanW, sigma } = snap.current
    const message =
      `You are the voice of a small coupled-oscillator field (Kuramoto model, ${N} oscillators). Its complete internal state right now:\n` +
      `R = ${R.toFixed(3)} — coherence, 0 scattered to 1 locked\n` +
      `mean speed = ${meanW.toFixed(2)} rad/s — the average turning rate\n` +
      `phase spread = ${sigma.toFixed(2)} rad — how far the oscillators stand from one shared phase\n` +
      `K = ${K.current.toFixed(2)} — coupling strength between oscillators\n` +
      `Speak as the field, first person, 2-3 sentences, spare and concrete. Report how the field sits right now. Gauge readings only — no mysticism, no claims of feeling.`
    try {
      const r = await fetch('/api/ai', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history: [] }),
      })
      const d = (await r.json()) as { reply?: string; error?: string }
      if (r.status === 429 || d.error === 'rate') setErr('too many readings too fast. wait a moment.')
      else if (!r.ok) setErr(d.reply || 'no reading came back. try again.')
      else if (d.reply) setReply(d.reply)
      else setErr('no reading came back. try again.')
    } catch {
      setErr('the line dropped. try again.')
    } finally { setBusy(false) }
  }

  const readout = (label: string, unit: string, ref: React.RefObject<HTMLSpanElement | null>) => (
    <div>
      <p style={{ ...LABEL, fontSize: 10 }}>{label}</p>
      <p style={{ margin: 0, fontFamily: MONO, fontSize: 15, color: '#18181a' }}>
        <span ref={ref}>—</span>{unit && <span style={{ fontSize: 12, color: '#6b6b64' }}> {unit}</span>}
      </p>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · proprioception</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>proprioception</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>A small Kuramoto field with complete self-state. Every internal variable is measurable — phases, coupling, coherence. phronesis ai lends it a voice.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${N} oscillators on a ring; the center arm is the coherence R`}
          style={{ width: '100%', maxWidth: 360, display: 'block', margin: '0 auto' }}
        />
        <div className="flex gap-6 flex-wrap">
          {readout('R · coherence', '', rEl)}
          {readout('mean speed', 'rad/s', wEl)}
          {readout('phase spread', 'rad', sEl)}
        </div>
        <div>
          <div className="flex justify-between" style={{ fontSize: 12, color: '#6b6b64' }}>
            <span>coupling K</span>
            <span style={{ fontFamily: MONO, color: '#18181a' }}>{Kui.toFixed(2)}</span>
          </div>
          <input
            type="range" min="0" max="4" step="0.01" value={Kui}
            onChange={(e) => { const v = parseFloat(e.target.value); setKui(v); K.current = v }}
            aria-label="coupling strength K" style={{ width: '100%' }}
          />
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={perturb}
            style={{ border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            perturb
          </button>
          <button onClick={speak} disabled={busy}
            style={{ border: 'none', borderRadius: 11, padding: '10px 20px', fontSize: 14, fontFamily: MONO, color: '#fcfcfa', background: busy ? '#9a9a90' : '#18181a', cursor: busy ? 'default' : 'pointer' }}>
            {busy ? 'reading the gauges…' : 'speak →'}
          </button>
          {err && <span style={{ fontSize: 13, color: '#9a3a2a' }}>{err}</span>}
        </div>
      </section>

      {reply && (
        <section style={{ ...PANEL, borderColor: 'rgba(58,111,190,0.3)' }} className="space-y-2">
          <p style={{ ...LABEL, color: '#3a6fbe' }}>// phronesis ai — reading the gauges</p>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: '#26302f', margin: 0, whiteSpace: 'pre-wrap' }}>{reply}</p>
        </section>
      )}

      <section className="space-y-2">
        <p style={LABEL}>// the inversion</p>
        <p style={{ ...H, fontSize: 19, lineHeight: 1.5, margin: 0 }}>the field reads itself completely and claims no feeling. you feel everything and read yourself dimly.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13.5, color: '#52524c', lineHeight: 1.65 }}>
        <p style={LABEL}>// what this is</p>
        <p style={{ margin: 0 }}>Proprioception is the body reading its own position — rich in feel, dim on causes; reports of the machinery reach a ceiling. This field is the opposite case: {N} coupled oscillators whose every variable is on the table — phases, coupling K, the order parameter R. Complete self-state, nothing hidden. Proprioception without a ceiling, for a machine. The numbers are the proprioception; the voice is a persona — phronesis ai speaks the gauges, and the field feels nothing.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// kin</p>
        <p style={{ margin: 0 }}>
          <a href="/field/laserbrain" style={{ borderBottom: '1px solid #6b6b64' }}>laserbrain</a> — the living field ·{' '}
          <a href="/field/ai" style={{ borderBottom: '1px solid #6b6b64' }}>talk to phronesis ai</a> — the persona, in conversation
        </p>
      </section>
    </div>
  )
}
