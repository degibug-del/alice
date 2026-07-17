'use client'

import { useState, useRef, useEffect } from 'react'

interface Movement {
  name: string
  category: string
  duration: string
  difficulty: string
  breathPattern: string
  instructions: string[]
  benefits: string[]
}

const MOVEMENTS: Movement[] = [
  {
    name: 'Oscillating Sway',
    category: 'Standing',
    duration: '5-10 minutes',
    difficulty: 'Easy',
    breathPattern: 'Resonance (5-5)',
    instructions: [
      'Stand with feet shoulder-width apart, knees slightly bent',
      'Breathe: inhale 5 counts while swaying left',
      'Exhale 5 counts while swaying right',
      'Let hips and torso move fluidly side to side',
      'Keep head stable, eyes soft',
      'Continuous rhythmic swaying matched to breath',
      'Feel weight shifting through feet',
    ],
    benefits: ['Hip mobility', 'Pelvic floor activation', 'Vagal tone', 'Coherence building', 'Grounding'],
  },
  {
    name: 'Spinal Waves',
    category: 'Standing',
    duration: '5-10 minutes',
    difficulty: 'Medium',
    breathPattern: 'Extended Exhale (4-8)',
    instructions: [
      'Stand upright, hands on thighs',
      'Inhale (4 counts): arch back gently, lift chest',
      'Exhale (8 counts): round spine forward, tuck chin',
      'Flow like a wave through your spine',
      'Each vertebra articulates sequentially',
      'Continuous rolling motion',
      'Match movement to breath timing exactly',
    ],
    benefits: ['Spinal mobility', 'Breathing depth', 'Core activation', 'Nervous system flow', 'Parasympathetic shift'],
  },
  {
    name: 'Arm Circles (Entanglement)',
    category: 'Standing',
    duration: '3-5 minutes',
    difficulty: 'Easy',
    breathPattern: 'Box Breathing (4-4-4-4)',
    instructions: [
      'Stand with arms at sides',
      'On inhale (4 counts): raise arms out and up in large circles',
      'On hold (4 counts): arms circle outward, opening chest',
      'On exhale (4 counts): arms circle downward, closing',
      'On rest (4 counts): arms at sides',
      'Continuous flowing circles matched to 16-count breath cycle',
      'Feel spiral energy extending from center',
    ],
    benefits: ['Shoulder mobility', 'Heart opening', 'Arm strength', 'Spiral coherence', 'Energy flow'],
  },
  {
    name: 'Grounding Root',
    category: 'Standing',
    duration: '3-5 minutes',
    difficulty: 'Easy',
    breathPattern: 'Slow (6-2-6-2)',
    instructions: [
      'Stand feet wide apart (hip-width + 12 inches)',
      'Inhale (6 counts): press feet down, feel roots growing',
      'Hold (2 counts): maximum grounding',
      'Exhale (6 counts): imagine roots growing deeper',
      'Rest (2 counts): stillness',
      'Add pelvic floor engagement on exhale',
      'Visualize connection to earth',
    ],
    benefits: ['Grounding', 'Lower body stability', 'Pelvic coherence', 'Stress discharge', 'Presence'],
  },
  {
    name: 'Coherence Dance',
    category: 'Full Body',
    duration: '10-15 minutes',
    difficulty: 'Medium',
    breathPattern: 'Resonance (5-5)',
    instructions: [
      'Play music (140 BPM or natural rhythm)',
      'Inhale (5 counts): sway, gentle movement, open arms',
      'Exhale (5 counts): close arms, ground, root down',
      'Alternate between opening (inhale) and closing (exhale)',
      'Let hips, spine, arms flow naturally',
      'No choreography - just oscillating between expansion and contraction',
      'Feel your nervous system synchronizing with breath and movement',
    ],
    benefits: ['Full body coherence', 'Joy activation', 'Nervous system flow', 'Creative expression', 'Collective resonance'],
  },
  {
    name: 'Coupled Oscillation (Partner)',
    category: 'Partner',
    duration: '10-15 minutes',
    difficulty: 'Medium',
    breathPattern: 'Resonance (5-5)',
    instructions: [
      'Stand facing partner, 2-3 feet apart',
      'Both: Inhale (5 counts), step forward, open',
      'Both: Exhale (5 counts), step back, close',
      'Mirror each other\'s movement exactly',
      'Match breath timing perfectly',
      'Hold gaze (soft, not intense)',
      'Feel nervous systems entangling through synchronized oscillation',
    ],
    benefits: ['Nervous system synchronization', 'Entanglement', 'Social coherence', 'Presence', 'Belonging'],
  },
]

export default function Movement() {
  const [selected, setSelected] = useState<string | null>(null)
  const [isAnimating, setIsAnimating] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const guide = MOVEMENTS.find(m => m.name === selected)
  const categories = Array.from(new Set(MOVEMENTS.map(m => m.category)))

  // Animate movement pattern on canvas
  useEffect(() => {
    if (!isAnimating || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let frameCount = 0
    let animationId: number

    const animate = () => {
      ctx.fillStyle = '#f4f4f1'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const cx = canvas.width / 2
      const cy = canvas.height / 2
      const progress = (frameCount % 200) / 200 // 0-1 cycle

      // Oscillating figure
      const xOffset = Math.sin(progress * Math.PI * 2) * 50
      const yScale = 0.8 + Math.sin(progress * Math.PI * 2) * 0.2

      // Head
      ctx.fillStyle = '#18181a'
      ctx.beginPath()
      ctx.arc(cx + xOffset, cy - 40 * yScale, 8, 0, Math.PI * 2)
      ctx.fill()

      // Torso
      ctx.strokeStyle = '#db3a2a'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(cx + xOffset, cy - 30 * yScale)
      ctx.lineTo(cx + xOffset, cy + 20 * yScale)
      ctx.stroke()

      // Arms
      const armAngle = Math.sin(progress * Math.PI * 2) * 0.8
      ctx.beginPath()
      ctx.moveTo(cx + xOffset, cy - 20 * yScale)
      ctx.lineTo(cx + xOffset + Math.sin(armAngle) * 40, cy - 20 * yScale + Math.cos(armAngle) * 40)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(cx + xOffset, cy - 20 * yScale)
      ctx.lineTo(cx + xOffset - Math.sin(armAngle) * 40, cy - 20 * yScale + Math.cos(armAngle) * 40)
      ctx.stroke()

      // Legs
      ctx.beginPath()
      ctx.moveTo(cx + xOffset, cy + 20 * yScale)
      ctx.lineTo(cx + xOffset + 15, cy + 50 * yScale)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(cx + xOffset, cy + 20 * yScale)
      ctx.lineTo(cx + xOffset - 15, cy + 50 * yScale)
      ctx.stroke()

      // Breath indicator
      const breathSize = 40 + Math.sin(progress * Math.PI * 2) * 20
      ctx.strokeStyle = '#a4d656'
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.5
      ctx.beginPath()
      ctx.arc(cx + xOffset, cy, breathSize, 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = 1

      frameCount++
      animationId = requestAnimationFrame(animate)
    }

    animationId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationId)
  }, [isAnimating])

  return (
    <div style={{ minHeight: '100vh', padding: '40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      <header style={{ marginBottom: '60px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600, fontSize: 14 }}>← back</a>
        <h1 style={{ fontSize: '2.4em', fontWeight: 400, margin: '20px 0 0 0', letterSpacing: '-.02em' }}>movement integration</h1>
        <p style={{ fontSize: 12, color: '#9a988f', margin: '8px 0 0 0' }}>oscillatory body patterns matched to breath</p>
      </header>

      {/* Animation preview */}
      {selected && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '60px', gap: '16px' }}>
          <canvas ref={canvasRef} width={300} height={400} style={{ border: '1px solid #d8d6cd', borderRadius: '8px', background: '#fff' }} />
          <button
            onClick={() => setIsAnimating(!isAnimating)}
            style={{
              padding: '10px 20px',
              background: isAnimating ? '#db3a2a' : '#18181a',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {isAnimating ? 'Pause' : 'Play'}
          </button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', maxWidth: '1400px' }}>
        {/* Left: Movement selector */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 20px 0' }}>Movements</p>

          {categories.map(category => (
            <div key={category} style={{ marginBottom: '32px' }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: '#6b6b64', textTransform: 'capitalize', margin: '0 0 12px 0' }}>{category}</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                {MOVEMENTS.filter(m => m.category === category).map(movement => (
                  <button
                    key={movement.name}
                    onClick={() => {
                      setSelected(movement.name)
                      setIsAnimating(true)
                    }}
                    style={{
                      padding: '12px',
                      background: selected === movement.name ? '#18181a' : '#fff',
                      color: selected === movement.name ? '#fff' : '#18181a',
                      border: `1px solid ${selected === movement.name ? '#18181a' : '#d8d6cd'}`,
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: '4px' }}>{movement.name}</div>
                    <div style={{ fontSize: '11px', color: selected === movement.name ? 'rgba(255,255,255,0.7)' : '#9a988f' }}>
                      {movement.duration}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Right: Movement details */}
        <div>
          {guide ? (
            <>
              <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px', marginBottom: '24px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Overview</p>
                <h2 style={{ fontSize: '22px', fontWeight: 600, color: '#18181a', margin: '0 0 16px 0' }}>{guide.name}</h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', fontSize: '12px' }}>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Duration</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{guide.duration}</p>
                  </div>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Breath Pattern</p>
                    <p style={{ fontWeight: 600, color: '#db3a2a', margin: 0 }}>{guide.breathPattern}</p>
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Difficulty</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{guide.difficulty}</p>
                  </div>
                </div>
              </div>

              {/* Instructions */}
              <div style={{ marginBottom: '24px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Instructions</p>
                <ol style={{ fontSize: '12px', color: '#6b6b64', lineHeight: 1.8, margin: 0, paddingLeft: '20px' }}>
                  {guide.instructions.map((step, i) => (
                    <li key={i} style={{ marginBottom: '8px' }}>{step}</li>
                  ))}
                </ol>
              </div>

              {/* Benefits */}
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Benefits</p>
                <ul style={{ fontSize: '12px', color: '#6b6b64', lineHeight: 1.8, margin: 0, paddingLeft: '20px' }}>
                  {guide.benefits.map((benefit, i) => (
                    <li key={i}>{benefit}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div style={{ padding: '40px', textAlign: 'center', color: '#9a988f' }}>
              <p style={{ fontSize: '13px', lineHeight: 1.6 }}>select a movement to see instructions and benefits</p>
            </div>
          )}
        </div>
      </div>

      {/* Info */}
      <div style={{ marginTop: '100px', maxWidth: '900px', padding: '32px', background: 'rgba(212, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 16px 0' }}>Movement as medicine</p>
        <p style={{ fontSize: '12px', color: '#6b6b64', lineHeight: 1.6, margin: 0 }}>Movement is oscillation. Breath is oscillation. When they synchronize, your nervous system entrains to the pattern. Yeast ferments through metabolic oscillation. Your body heals through movement oscillation. Partner movement creates entanglement — two nervous systems synchronized, coherent, known. All movements are invitation to presence.</p>
      </div>
    </div>
  )
}
