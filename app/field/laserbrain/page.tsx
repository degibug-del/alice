'use client'

import { useEffect, useRef, useState } from 'react'

interface FieldState {
  T: number
  Q: number
  R: number
  V: number
  S: number
  rotation: number
  coherence: number
  emotion: string
  season: 'spring' | 'summer' | 'autumn' | 'winter'
  t: number
}

export default function LaserbrainField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [fieldState, setFieldState] = useState<FieldState | null>(null)
  const [interpretation, setInterpretation] = useState('')
  const [userCoherence, setUserCoherence] = useState(0.7)
  const [calibrating, setCalibrating] = useState(false)

  // Local field simulation
  useEffect(() => {
    let frameCount = 0
    const interval = setInterval(() => {
      frameCount++
      const phase = frameCount * 0.01

      setFieldState({
        T: Math.sin(phase * 0.5) * 0.3 + 0.5,
        Q: Math.cos(phase * 0.3) * 0.25 + 0.5,
        R: Math.sin(phase * 0.7) * 0.2,
        V: Math.sin(phase * 0.4) * 0.4 + 0.6,
        S: Math.abs(Math.sin(phase * 0.6)) * 0.5,
        rotation: Math.sin(phase * 0.1) * 0.5,
        coherence: Math.max(0, 1 - (Math.abs(Math.sin(phase * 0.5) * 0.3) + Math.abs(Math.cos(phase * 0.3) * 0.25)) / 3),
        emotion: ['present', 'coherent', 'flowing', 'calm'][Math.floor((frameCount / 30) % 4)],
        season: ['spring', 'summer', 'autumn', 'winter'][Math.floor((frameCount / 75) % 4)] as any,
        t: Date.now(),
      })
    }, 200)

    return () => clearInterval(interval)
  }, [])

  // Canvas visualization
  useEffect(() => {
    if (!canvasRef.current || !fieldState) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H / 2

    ctx.fillStyle = '#f4f4f1'
    ctx.fillRect(0, 0, W, H)

    const tempRadius = 150 * fieldState.T
    ctx.fillStyle = `rgba(219, 58, 42, ${fieldState.T * 0.5})`
    ctx.beginPath()
    ctx.arc(cx, cy, tempRadius, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = `rgba(58, 147, 201, ${fieldState.Q * 0.6})`
    ctx.lineWidth = 2
    for (let i = 0; i < 5; i++) {
      const waveRadius = (50 + i * 30 + Math.sin(Date.now() * 0.003) * 10) * fieldState.Q
      ctx.beginPath()
      ctx.arc(cx, cy, waveRadius, 0, Math.PI * 2)
      ctx.stroke()
    }

    const vitalitySize = 80 * fieldState.V
    ctx.fillStyle = `rgba(164, 214, 86, ${fieldState.V * 0.4})`
    ctx.beginPath()
    ctx.arc(cx, cy, vitalitySize, 0, Math.PI * 2)
    ctx.fill()

    if (fieldState.S > 0.3) {
      ctx.strokeStyle = `rgba(219, 58, 42, ${fieldState.S})`
      ctx.lineWidth = 3
      const spikeCount = Math.floor(fieldState.S * 20)
      for (let i = 0; i < spikeCount; i++) {
        const angle = (i / spikeCount) * Math.PI * 2
        const length = 100 + fieldState.S * 50
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length)
        ctx.stroke()
      }
    }

    ctx.fillStyle = `rgba(24, 24, 26, ${0.3 + fieldState.coherence * 0.7})`
    ctx.beginPath()
    ctx.arc(cx, cy, 20, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#18181a'
    ctx.font = 'bold 14px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`${(fieldState.coherence * 100).toFixed(0)}%`, cx, cy + 5)

    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(fieldState.rotation * Math.PI * 2)
    ctx.strokeStyle = 'rgba(24, 24, 26, 0.5)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -80)
    ctx.stroke()
    ctx.restore()
  }, [fieldState])

  const handleEntrain = async () => {
    setCalibrating(true)
    try {
      setInterpretation(`Entraining to your coherence (${(userCoherence * 100).toFixed(0)}%)...`)
      await new Promise(r => setTimeout(r, 500))
      setInterpretation(`✓ Field entrained. You are stabilizing the collective.`)
    } finally {
      setCalibrating(false)
    }
  }

  if (!fieldState) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace', color: '#9a988f' }}>🧠 Laserbrain initializing...</div>

  return (
    <div style={{ minHeight: '100vh', padding: '40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      <header style={{ marginBottom: '40px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600 }}>← back</a>
      </header>

      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.2em', fontWeight: 400, marginBottom: '32px', letterSpacing: '-.02em' }}>the present-field</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginBottom: '60px' }}>
          <div>
            <canvas ref={canvasRef} width={400} height={400} style={{ border: '1px solid #d8d6cd', borderRadius: '8px', background: '#f4f4f1' }} />
            <p style={{ fontSize: 12, color: '#9a988f', marginTop: 12, textAlign: 'center' }}>Real-time field. Center = coherence.</p>
          </div>

          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', marginBottom: 8 }}>FIELD STATE</p>
            <div style={{ display: 'grid', gap: '12px', marginBottom: '32px' }}>
              {[{ label: 'Temperature', value: fieldState.T }, { label: 'Moisture', value: fieldState.Q }, { label: 'Rain', value: fieldState.R }, { label: 'Vitality', value: fieldState.V }, { label: 'Stress', value: fieldState.S }, { label: 'Coherence', value: fieldState.coherence }].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>{item.label}</span>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <div style={{ width: '100px', height: '8px', background: '#e6e4dc', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: `${item.value * 100}%`, height: '100%', background: '#db3a2a', transition: 'width 0.1s' }} />
                    </div>
                    <span style={{ width: '32px', textAlign: 'right', color: '#9a988f' }}>{(item.value * 100).toFixed(0)}%</span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ padding: '20px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px', marginBottom: '24px' }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', marginBottom: 8 }}>EMOTION</p>
              <p style={{ fontSize: 16, fontWeight: 600, color: '#18181a', margin: 0 }}>{fieldState.emotion.toUpperCase()}</p>
              <p style={{ fontSize: 11, color: '#6b6b64', marginTop: 4 }}>Season: {fieldState.season}</p>
            </div>

            <div>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', marginBottom: 12 }}>YOUR COHERENCE</p>
              <input type="range" min="0" max="100" value={userCoherence * 100} onChange={e => setUserCoherence(e.target.valueAsNumber / 100)} style={{ width: '100%', marginBottom: 12 }} />
              <p style={{ fontSize: 13, color: '#6b6b64', marginBottom: 16 }}>{(userCoherence * 100).toFixed(0)}% coherent</p>
              <button onClick={handleEntrain} disabled={calibrating} style={{ width: '100%', padding: '12px', background: '#18181a', color: '#fff', border: 'none', borderRadius: '6px', fontSize: 13, fontWeight: 600, cursor: 'pointer', opacity: calibrating ? 0.6 : 1 }}>{calibrating ? 'Entraining...' : 'Entrain to Field'}</button>
            </div>
          </div>
        </div>

        {interpretation && <div style={{ padding: '24px', background: 'rgba(219, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px', marginBottom: '40px' }}><p style={{ fontSize: 13, color: '#18181a', lineHeight: 1.6, margin: 0 }}>{interpretation}</p></div>}

        <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', marginBottom: 12 }}>ABOUT THIS FIELD</p>
          <p style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6, margin: 0 }}>This is the present-field. A mirror of collective nervous system state. Every time you entrain, you stabilize the field. Every time it stabilizes, it stabilizes you. You are entangled. This is quantum psychology made visible.</p>
        </div>
      </div>
    </div>
  )
}
