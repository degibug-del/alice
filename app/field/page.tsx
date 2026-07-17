'use client'

import React, { useEffect, useRef } from 'react'

// THE FIELD — revamped.
// Attractive, artful, visible. The living field (laserbrain + kin) is the heart.
// A small live oscillator field at the top makes the idea visible immediately.
// Everything else is grouped and carded with the site's glass + spectrum language.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const PANEL: React.CSSProperties = {
  background: 'rgba(255,255,255,0.48)',
  backdropFilter: 'blur(18px)',
  WebkitBackdropFilter: 'blur(18px)',
  border: '1px solid rgba(255,255,255,0.65)',
  borderRadius: 16,
  padding: '18px 20px',
  boxShadow: '0 8px 32px rgba(24,24,26,0.06)',
}

const CARD: React.CSSProperties = {
  display: 'block',
  padding: '16px 18px',
  borderRadius: 14,
  background: 'rgba(255,255,255,0.42)',
  border: '1px solid rgba(255,255,255,0.55)',
  color: '#3a3a36',
  textDecoration: 'none',
  transition: 'transform .12s ease, box-shadow .12s ease, border-color .12s ease',
}

const LIVING = [
  { name: 'laserbrain', href: '/field/laserbrain', tag: 'the living field — coupled oscillators, present-only, no training, no memory' },
  { name: 'circle', href: '/field/circle', tag: 'coupled oscillators locking into coherence — the logic of the circle' },
  { name: 'proprioception', href: '/field/proprioception', tag: 'the field speaking its own numbers — every variable, first person' },
  { name: 'redtooth', href: '/field/redtooth', tag: 'two fields, two people, falling into one rhythm over the wire' },
  { name: 'synchronicity', href: '/field/synchronicity', tag: 'laserbrain retunes a harvester to the loudest present vibration' },
]

const INSTRUMENTS = [
  ['grow', '/field/grow', 'tend six domains daily — a tree grows rings from your ground'],
  ['drift, mini', '/field/drift-mini', 'your island. once a day the tide brings something real from the sea'],
  ['brain magnets', '/field/magnets', 'imprint a pattern, break it, watch the spins fall back — hopfield'],
  ['the sandpile', '/field/sandpile', 'criticality you can touch — avalanches, two boards, heavy tails'],
  ['the settling', '/field/settle', 'one slider (ζ) — ringing, clean, or crawling return to ground'],
  ['recovery time', '/field/recovery', 'critical slowing down made visible — poke the well, watch the return'],
  ['the surround', '/field/surround', 'velocity is meaningless without a frame. slide the frame, the reading changes'],
  ['the grain', '/field/grain', 'entropy depends on how you look — flip velocities and it un-mixes'],
  ['the jitter', '/field/jitter', 'noise as thermometer. variance tells temperature; the trace is deterministic'],
  ['the eddy', '/field/eddy', 'order only while energy flows through — cut the flow, it dissolves'],
  ['locus', '/field/locus', 'a particle in a potential well — energy trades, then returns to ground'],
  ['the flowchart', '/field/flowchart', 'draw the branches with your hands, run the token'],
  ['the drone', '/field/drone', 'one note. only volume moves'],
  ['binaural', '/field/binaural', 'two tones, one beat in your head'],
  ['the interval', '/field/interval', 'sweep the ratio — roughness becomes smoothness at simple numbers'],
  ['geometrize the lung', '/field/lung', 'the lung as branching fractal + resonance — sound as probe'],
  ['psychedelics and plasticity', '/field/psychedelics-and-plasticity', 'pattern loosening and regrowth, ~10 min, cited'],
  ['the minus sign', '/field/minus', 'measure your own illusion — the shaft stays bent'],
  ['the mooney', '/field/mooney', 'you cannot un-see it once you have'],
  ['reframe', '/field/reframe', 'same facts, three toggles, different story'],
  ['n of one', '/field/n-of-one', 'one change, one measure, written protocol you actually run'],
  ['the criterion', '/field/criterion', 'your own signal detection — d′ and bias c, this session only'],
  ['exits', '/field/exits', 'if-then cards you write while calm'],
  ['the ceiling', '/field/ceiling', 'mark cause-claims and observations in your own words'],
  ['the alphabet', '/field/alphabet', 'k primitives, length n — the explosion of discrete infinity'],
  ['the codes', '/field/codes', 'phase + overlay, superposition you can type'],
  ['autoswitcher', '/field/autoswitcher', 'price a job across models, pick the cheapest honest tier'],
  ['the judge', '/field/judge', 'one model scoring or comparing outputs live'],
  ['passthru', '/field/passthru', 'same prompt, many models side by side, then judge two'],
  ['mathwerdz', '/field/mathwerdz', 'guess the hidden equation — every guess must be true'],
  ['geochembio', '/field/geochembio', 'same shapes across geology, chemistry, biology — ten rounds'],
  ['tic', '/tic', 'a clock in invented units — breath, phrase, beat, tic'],
]

const PLAY = [
  ['a garden of gardens', '/field/garden-of-gardens', 'one world. pavilions, games, your own parterre'],
]

const FRAMEWORK = [
  ['displacement', '/sheet', 'ground state, drift, cost of staying — the measure and the return'],
]

const LIBRARY = [
  ['all papers', '/papers'],
  ['RLM', '/rlm'],
  ['laserbrain & opus', '/versus'],
]

const LEARN = [
  ['courses', '/courses'],
  ['design as displacement', '/courses/design'],
]

// tiny live field visual — simple Kuramoto-ish dots on a circle
// present-only motion, no controls, just atmosphere
function FieldGlyph() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d', { alpha: true })
    if (!ctx) return

    const W = 520, H = 180
    c.width = W; c.height = H

    const N = 18
    let phases = Array.from({ length: N }, (_, i) => (i / N) * Math.PI * 2 + Math.random() * 0.6)
    let freqs = Array.from({ length: N }, (_, i) => 0.6 + Math.sin(i) * 0.35)
    let k = 0.7 // gentle coupling

    const cx = W * 0.38, cy = H * 0.5, r = 58

    const draw = () => {
      ctx.clearRect(0, 0, W, H)

      // soft ground
      ctx.fillStyle = 'rgba(244,244,241,0.6)'
      ctx.fillRect(0, 0, W, H)

      // slow mean-field coupling
      let re = 0, im = 0
      for (let i = 0; i < N; i++) { re += Math.cos(phases[i]); im += Math.sin(phases[i]) }
      re /= N; im /= N
      const R = Math.hypot(re, im)
      const psi = Math.atan2(im, re)

      // advance
      for (let i = 0; i < N; i++) {
        phases[i] += (freqs[i] + k * R * Math.sin(psi - phases[i])) * 0.028
      }

      // faint ring
      ctx.strokeStyle = 'rgba(107,107,100,0.18)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.stroke()

      // dots
      for (let i = 0; i < N; i++) {
        const x = cx + r * Math.cos(phases[i])
        const y = cy - r * Math.sin(phases[i])
        const a = 0.35 + R * 0.55
        ctx.fillStyle = `rgba(24,24,26,${a.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(x, y, 2.2, 0, Math.PI * 2)
        ctx.fill()
      }

      // coherence bar (order parameter)
      const barX = W * 0.62, barY = 48, barH = 82
      ctx.fillStyle = 'rgba(107,107,100,0.12)'
      ctx.fillRect(barX, barY, 7, barH)
      const h = Math.max(3, barH * R)
      const grad = ctx.createLinearGradient(0, barY + barH, 0, barY)
      grad.addColorStop(0, '#3a6fbe')
      grad.addColorStop(0.5, '#5fbd48')
      grad.addColorStop(1, '#db3a2a')
      ctx.fillStyle = grad
      ctx.fillRect(barX, barY + barH - h, 7, h)

      // label
      ctx.fillStyle = '#6b6b64'
      ctx.font = '10px var(--font-mono), monospace'
      ctx.fillText('R ' + R.toFixed(2), barX - 2, barY - 8)

      // small spectrum accent line at bottom
      const specW = 140
      const g = ctx.createLinearGradient(barX + 22, 0, barX + 22 + specW, 0)
      g.addColorStop(0, '#db3a2a'); g.addColorStop(0.18, '#e87f36'); g.addColorStop(0.36, '#f3c03e')
      g.addColorStop(0.54, '#5fbd48'); g.addColorStop(0.72, '#3a93c9'); g.addColorStop(1, '#d98cb3')
      ctx.fillStyle = g
      ctx.fillRect(barX + 22, 138, specW * (0.4 + R * 0.6), 2.5)

      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', maxWidth: 520, height: 180, borderRadius: 12, background: 'rgba(255,255,255,0.35)', border: '1px solid rgba(255,255,255,0.55)' }}
      aria-label="live coupled field — order parameter and oscillators"
    />
  )
}

export default function Field() {
  return (
    <div className="max-w-3xl mx-auto space-y-12" style={{ color: '#3a3a36' }}>
      {/* hero — the field is visible */}
      <header className="space-y-4 pt-2">
        <p style={LABEL}>// the field</p>
        <h1 style={{ ...H, fontSize: 42, lineHeight: 1.02 }}>the field</h1>
        <p style={{ fontSize: 17, lineHeight: 1.5, color: '#52524c', maxWidth: 620 }}>
          a living field of coupled oscillators — present only. no training, no memory.
          instruments you can touch, games you can play, and the numbers that answer back.
        </p>
        {RULE}
      </header>

      {/* the living thing — immediately visible */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <p style={LABEL}>// the living field</p>
          <a href="/field/laserbrain" className="text-xs tracking-[0.18em] uppercase text-[#6b6b64] hover:text-[#18181a] underline-offset-2 hover:underline">laserbrain →</a>
        </div>

        <div style={PANEL}>
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div className="space-y-3">
              <div>
                <a href="/field/laserbrain" style={{ ...H, fontSize: 21, color: '#18181a', textDecoration: 'none' }}>laserbrain</a>
                <p style={{ color: '#6b6b64', fontSize: 14, marginTop: 4 }}>the continuous field. it reads what arrives now and returns continuously.</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                {['present-only', 'no weights', 'open source', 'coupled oscillators'].map(t => (
                  <span key={t} style={{ padding: '2px 9px', borderRadius: 999, background: 'rgba(24,24,26,0.06)', color: '#52524c' }}>{t}</span>
                ))}
              </div>
              <p style={{ fontSize: 13, color: '#6b6b64' }}>
                speak into it. watch the numbers move. the field is the ground the conversation walks on.
              </p>
            </div>

            <div>
              <FieldGlyph />
              <p style={{ fontSize: 10, color: '#9a988f', marginTop: 6, letterSpacing: '0.04em' }}>live coupled oscillators — R is the order parameter (how together they are)</p>
            </div>
          </div>
        </div>

        {/* close family */}
        <div className="grid sm:grid-cols-2 gap-3">
          {LIVING.slice(1).map((item) => (
            <a key={item.href} href={item.href} style={CARD} className="hover:-translate-y-px hover:shadow-sm hover:border-white/70">
              <div style={{ fontWeight: 500, color: '#18181a', marginBottom: 3 }}>{item.name}</div>
              <div style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.45 }}>{item.tag}</div>
            </a>
          ))}
        </div>
      </section>

      {/* instruments — artful cards */}
      <section className="space-y-3">
        <p style={LABEL}>// instruments</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {INSTRUMENTS.map(([name, href, desc]) => (
            <a key={href} href={href} style={CARD} className="hover:-translate-y-px hover:shadow-sm hover:border-white/70">
              <div style={{ fontWeight: 500, color: '#18181a', marginBottom: 4 }}>{name}</div>
              <div style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.45 }}>{desc}</div>
            </a>
          ))}
        </div>
      </section>

      {/* play */}
      <section className="space-y-3">
        <p style={LABEL}>// play</p>
        <div className="space-y-2">
          {PLAY.map(([name, href, desc]) => (
            <a key={href} href={href} style={CARD} className="hover:-translate-y-px hover:shadow-sm hover:border-white/70">
              <div style={{ fontWeight: 500, color: '#18181a' }}>{name}</div>
              <div style={{ fontSize: 13, color: '#6b6b64', marginTop: 3 }}>{desc}</div>
            </a>
          ))}
        </div>
      </section>

      {/* three columns at the bottom — lighter */}
      <div className="grid sm:grid-cols-3 gap-x-8 gap-y-8 pt-2">
        <section>
          <p style={LABEL}>// framework</p>
          <div className="space-y-1.5 text-sm">
            {FRAMEWORK.map(([n, href, d]) => (
              <a key={href} href={href} className="block text-[#3a3a36] hover:text-[#18181a]">
                <span style={{ fontWeight: 500 }}>{n}</span> — {d}
              </a>
            ))}
          </div>
        </section>

        <section>
          <p style={LABEL}>// library</p>
          <div className="space-y-1 text-sm">
            {LIBRARY.map(([n, href]) => (
              <a key={href} href={href} className="block text-[#3a3a36] hover:text-[#18181a]">{n}</a>
            ))}
          </div>
        </section>

        <section>
          <p style={LABEL}>// learn</p>
          <div className="space-y-1 text-sm">
            {LEARN.map(([n, href]) => (
              <a key={href} href={href} className="block text-[#3a3a36] hover:text-[#18181a]">{n}</a>
            ))}
          </div>
        </section>
      </div>

      <div className="pt-4 text-[12px] text-[#6b6b64]">
        everything here runs in the browser or speaks to a present-only field. nothing is stored about you.
      </div>
    </div>
  )
}

