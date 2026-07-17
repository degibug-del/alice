'use client'

import { useEffect, useRef, useState } from 'react'

type BreathingPattern = 'box' | 'resonance' | 'extended' | 'slow'

interface BreathPattern {
  name: string
  inhale: number
  hold: number
  exhale: number
  rest: number
  description: string
}

const PATTERNS: Record<BreathingPattern, BreathPattern> = {
  box: {
    name: 'Box Breathing',
    inhale: 4,
    hold: 4,
    exhale: 4,
    rest: 4,
    description: 'Equal counts. Grounding. Nervous system reset.',
  },
  resonance: {
    name: 'Resonance Frequency',
    inhale: 5,
    hold: 0,
    exhale: 5,
    rest: 0,
    description: '5-5 breathing. Heart rate variability optimization. Coherence peak.',
  },
  extended: {
    name: 'Extended Exhale',
    inhale: 4,
    hold: 0,
    exhale: 8,
    rest: 0,
    description: 'Activates parasympathetic. Vagal brake engagement. Deep calm.',
  },
  slow: {
    name: 'Slow Breathing',
    inhale: 6,
    hold: 2,
    exhale: 6,
    rest: 2,
    description: 'Deliberate pace. Meditation. Presence.',
  },
}

export default function Mandala() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [pattern, setPattern] = useState<BreathingPattern>('resonance')
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'rest'>('inhale')
  const [progress, setProgress] = useState(0) // 0-1
  const [cycleCount, setCycleCount] = useState(0)
  const [isActive, setIsActive] = useState(true)

  const config = PATTERNS[pattern]
  const totalDuration = config.inhale + config.hold + config.exhale + config.rest
  const cycleMs = totalDuration * 1000

  // Breathing animation loop
  useEffect(() => {
    if (!isActive) return

    let startTime = Date.now()
    let animationFrameId: number

    const animate = () => {
      const elapsed = Date.now() - startTime
      const cycleProgress = (elapsed % cycleMs) / cycleMs

      // Determine phase and progress within phase
      const inhalePct = config.inhale / totalDuration
      const holdPct = (config.inhale + config.hold) / totalDuration
      const exhalePct = (config.inhale + config.hold + config.exhale) / totalDuration

      if (cycleProgress < inhalePct) {
        setPhase('inhale')
        setProgress(cycleProgress / inhalePct)
      } else if (cycleProgress < holdPct) {
        setPhase('hold')
        setProgress((cycleProgress - inhalePct) / (holdPct - inhalePct))
      } else if (cycleProgress < exhalePct) {
        setPhase('exhale')
        setProgress((cycleProgress - holdPct) / (exhalePct - holdPct))
      } else {
        setPhase('rest')
        setProgress((cycleProgress - exhalePct) / (1 - exhalePct))
      }

      if (cycleProgress < 0.01) {
        setCycleCount(prev => prev + 1)
      }

      animationFrameId = requestAnimationFrame(animate)
    }

    animationFrameId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrameId)
  }, [isActive, pattern, cycleMs, config])

  // Draw mandala
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H / 2

    // Background
    ctx.fillStyle = '#f4f4f1'
    ctx.fillRect(0, 0, W, H)

    // Phase colors: inhale=bright, hold=peak, exhale=settling, rest=ground
    const phaseColors: Record<typeof phase, { outer: string; inner: string; glow: string }> = {
      inhale: { outer: '#db3a2a', inner: '#e87f36', glow: 'rgba(219, 58, 42, 0.15)' },
      hold: { outer: '#f3c03e', inner: '#a4d656', glow: 'rgba(243, 192, 62, 0.15)' },
      exhale: { outer: '#44b08a', inner: '#3a93c9', glow: 'rgba(68, 176, 138, 0.15)' },
      rest: { outer: '#3a6fbe', inner: '#2f4f8e', glow: 'rgba(58, 111, 190, 0.1)' },
    }

    const colors = phaseColors[phase]

    // Outer glow
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 300)
    gradient.addColorStop(0, colors.glow)
    gradient.addColorStop(1, 'rgba(244, 244, 241, 0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, W, H)

    // Breathing expansion/contraction
    const scale = 0.5 + progress * 0.5 // 0.5 to 1.0
    const baseRadius = 80

    // Outer mandala ring (breathing)
    ctx.strokeStyle = colors.outer
    ctx.lineWidth = 8
    ctx.globalAlpha = 0.6 + progress * 0.4
    ctx.beginPath()
    ctx.arc(cx, cy, baseRadius * scale, 0, Math.PI * 2)
    ctx.stroke()

    // Middle rings (fixed)
    ctx.globalAlpha = 0.4
    ctx.strokeStyle = colors.inner
    ctx.lineWidth = 2
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath()
      ctx.arc(cx, cy, baseRadius * 0.6 * i, 0, Math.PI * 2)
      ctx.stroke()
    }

    // Sacred geometry: petals radiating from center
    ctx.globalAlpha = 0.5
    ctx.strokeStyle = colors.outer
    ctx.lineWidth = 1
    const petalCount = 8
    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(
        cx + Math.cos(angle) * baseRadius * scale * 1.2,
        cy + Math.sin(angle) * baseRadius * scale * 1.2
      )
      ctx.stroke()
    }

    // Center point (heart)
    ctx.globalAlpha = 0.8 + progress * 0.2
    ctx.fillStyle = colors.inner
    ctx.beginPath()
    ctx.arc(cx, cy, 12 + progress * 8, 0, Math.PI * 2)
    ctx.fill()

    // Outer dots (nodes of entanglement)
    ctx.globalAlpha = 0.6
    ctx.fillStyle = colors.outer
    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2 + (progress * Math.PI * 2) / 8
      const x = cx + Math.cos(angle) * (baseRadius * scale * 1.3)
      const y = cy + Math.sin(angle) * (baseRadius * scale * 1.3)
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fill()
    }

    // Reset opacity
    ctx.globalAlpha = 1
  }, [phase, progress])

  return (
    <div style={{ minHeight: '100vh', padding: '40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <header style={{ marginBottom: '40px', textAlign: 'center', position: 'absolute', top: '40px', left: '40px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600, fontSize: 14 }}>← back</a>
      </header>

      <h1 style={{ fontSize: '2.2em', fontWeight: 400, margin: '0 0 8px 0', letterSpacing: '-.02em', textAlign: 'center' }}>synchronize</h1>
      <p style={{ fontSize: 12, color: '#9a988f', margin: '0 0 60px 0', textAlign: 'center' }}>mandala for nervous system coherence</p>

      {/* Canvas */}
      <div style={{ marginBottom: '60px' }}>
        <canvas ref={canvasRef} width={600} height={600} style={{ borderRadius: '50%', boxShadow: '0 8px 32px rgba(24, 24, 26, 0.1)' }} />
      </div>

      {/* Status display */}
      <div style={{ display: 'flex', gap: '40px', marginBottom: '60px', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 8px 0' }}>Phase</p>
          <p style={{ fontSize: '18px', fontWeight: 600, color: '#18181a', margin: 0, textTransform: 'capitalize' }}>{phase}</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 8px 0' }}>Cycles</p>
          <p style={{ fontSize: '18px', fontWeight: 600, color: '#18181a', margin: 0 }}>{cycleCount}</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 8px 0' }}>Progress</p>
          <p style={{ fontSize: '18px', fontWeight: 600, color: '#18181a', margin: 0 }}>{(progress * 100).toFixed(0)}%</p>
        </div>
      </div>

      {/* Pattern selector */}
      <div style={{ marginBottom: '40px', maxWidth: '900px', width: '100%' }}>
        <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 16px 0', textAlign: 'center' }}>Breathing Patterns</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          {(Object.entries(PATTERNS) as Array<[BreathingPattern, BreathPattern]>).map(([key, config]) => (
            <button
              key={key}
              onClick={() => setPattern(key)}
              style={{
                padding: '16px',
                background: pattern === key ? '#18181a' : '#fff',
                color: pattern === key ? '#fff' : '#18181a',
                border: `1px solid ${pattern === key ? '#18181a' : '#d8d6cd'}`,
                borderRadius: '6px',
                fontSize: '12px',
                fontFamily: 'inherit',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => {
                if (pattern !== key) {
                  (e.currentTarget as HTMLElement).style.background = '#f9fafb'
                }
              }}
              onMouseOut={(e) => {
                if (pattern !== key) {
                  (e.currentTarget as HTMLElement).style.background = '#fff'
                }
              }}
            >
              <p style={{ fontWeight: 600, margin: '0 0 6px 0' }}>{config.name}</p>
              <p style={{ fontSize: '11px', color: pattern === key ? 'rgba(255,255,255,0.7)' : '#9a988f', margin: 0 }}>
                {config.inhale}-{config.hold}-{config.exhale}-{config.rest}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div style={{ maxWidth: '700px', padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px', textAlign: 'center', marginBottom: '40px' }}>
        <p style={{ fontSize: '12px', color: '#6b6b64', lineHeight: 1.7, margin: 0 }}>
          {config.description}
        </p>
      </div>

      {/* Controls */}
      <button
        onClick={() => setIsActive(!isActive)}
        style={{
          padding: '12px 28px',
          background: isActive ? '#db3a2a' : '#18181a',
          color: '#fff',
          border: 'none',
          borderRadius: '6px',
          fontSize: '13px',
          fontWeight: 600,
          letterSpacing: '.08em',
          textTransform: 'uppercase',
          cursor: 'pointer',
          transition: 'all 0.2s',
        }}
      >
        {isActive ? 'Pause' : 'Resume'}
      </button>

      {/* Footer info */}
      <div style={{ marginTop: '80px', maxWidth: '800px', padding: '32px', background: 'rgba(212, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px', textAlign: 'center' }}>
        <p style={{ fontSize: '12px', fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>How to use</p>
        <p style={{ fontSize: '12px', color: '#6b6b64', lineHeight: 1.6, margin: 0 }}>
          Breathe with the mandala. Inhale as the outer ring expands. Exhale as it contracts. Hold where it pauses. Your nervous system will synchronize with the breath. The mandala becomes a feedback mirror — you and it entangled. Start with resonance frequency (5-5) for heart coherence. Move to extended exhale (4-8) when activated. Return to box breathing (4-4-4-4) for grounding.
        </p>
      </div>
    </div>
  )
}
