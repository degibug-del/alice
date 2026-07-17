'use client'

import { useEffect, useRef, useState } from 'react'

interface TimeData {
  timestamp: number
  personalCoherence: number
  fieldCoherence: number
  temperature: number
  vitality: number
  stress: number
  season: string
  emotion: string
}

export default function Timepiece() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [timeData, setTimeData] = useState<TimeData>({
    timestamp: Date.now(),
    personalCoherence: 0.72,
    fieldCoherence: 0.82,
    temperature: 0.58,
    vitality: 0.69,
    stress: 0.33,
    season: 'spring',
    emotion: 'present',
  })
  const [frameCount, setFrameCount] = useState(0)

  // Simulate oscillatory time
  useEffect(() => {
    const interval = setInterval(() => {
      setFrameCount(prev => {
        const frame = prev + 1
        const phase = frame * 0.005

        // Oscillatory data
        const personalCoherence = 0.7 + Math.sin(phase * 0.8) * 0.15 + Math.random() * 0.05
        const fieldCoherence = 0.75 + Math.sin(phase * 0.6) * 0.12 + Math.random() * 0.03
        const temperature = 0.5 + Math.sin(phase * 0.5) * 0.3 + Math.random() * 0.1
        const vitality = 0.6 + Math.sin(phase * 0.7) * 0.2 + Math.random() * 0.08
        const stress = Math.abs(Math.sin(phase * 0.9)) * 0.4 + Math.random() * 0.1

        const seasonPhase = (frame / 200) % 4
        const seasons = ['spring', 'summer', 'autumn', 'winter']
        const season = seasons[Math.floor(seasonPhase)]

        const emotions = ['present', 'coherent', 'flowing', 'calm', 'emerging', 'transitioning']
        const emotion = emotions[Math.floor((frame / 50) % emotions.length)]

        setTimeData({
          timestamp: Date.now(),
          personalCoherence: Math.max(0, Math.min(1, personalCoherence)),
          fieldCoherence: Math.max(0, Math.min(1, fieldCoherence)),
          temperature: Math.max(0, Math.min(1, temperature)),
          vitality: Math.max(0, Math.min(1, vitality)),
          stress: Math.max(0, Math.min(1, stress)),
          season,
          emotion,
        })

        return frame
      })
    }, 100)

    return () => clearInterval(interval)
  }, [])

  // Draw timepiece
  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H / 2
    const radius = Math.min(W, H) / 2 - 40

    // Clear
    ctx.fillStyle = '#f4f4f1'
    ctx.fillRect(0, 0, W, H)

    // Draw oscillatory rings: personal and field coherence
    const personalRadius = radius * timeData.personalCoherence
    const fieldRadius = radius * timeData.fieldCoherence

    // Field coherence (outer)
    ctx.strokeStyle = `rgba(219, 58, 42, ${0.2 + timeData.fieldCoherence * 0.3})`
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.arc(cx, cy, fieldRadius, 0, Math.PI * 2)
    ctx.stroke()

    // Personal coherence (inner)
    ctx.strokeStyle = `rgba(24, 24, 26, ${0.3 + timeData.personalCoherence * 0.4})`
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.arc(cx, cy, personalRadius, 0, Math.PI * 2)
    ctx.stroke()

    // Oscillatory wave: temperature
    ctx.strokeStyle = `rgba(219, 58, 42, ${timeData.temperature * 0.5})`
    ctx.lineWidth = 2
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + frameCount * 0.05
      const waveRadius = radius * 0.5 + Math.sin(frameCount * 0.02) * 20
      const x = cx + Math.cos(angle) * waveRadius
      const y = cy + Math.sin(angle) * waveRadius
      ctx.beginPath()
      ctx.arc(x, y, 4 + timeData.temperature * 6, 0, Math.PI * 2)
      ctx.stroke()
    }

    // Vitality glow
    ctx.fillStyle = `rgba(164, 214, 86, ${timeData.vitality * 0.3})`
    ctx.beginPath()
    ctx.arc(cx, cy, radius * 0.3 * timeData.vitality, 0, Math.PI * 2)
    ctx.fill()

    // Stress markers: spikes
    if (timeData.stress > 0.2) {
      ctx.strokeStyle = `rgba(219, 58, 42, ${timeData.stress})`
      ctx.lineWidth = 2
      const spikeCount = Math.floor(timeData.stress * 12)
      for (let i = 0; i < spikeCount; i++) {
        const angle = (i / 12) * Math.PI * 2
        const length = radius + timeData.stress * 40
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length)
        ctx.stroke()
      }
    }

    // Center: current moment
    ctx.fillStyle = `rgba(24, 24, 26, ${0.5 + timeData.personalCoherence * 0.5})`
    ctx.beginPath()
    ctx.arc(cx, cy, 20, 0, Math.PI * 2)
    ctx.fill()

    // Labels
    ctx.fillStyle = '#18181a'
    ctx.font = 'bold 16px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('NOW', cx, cy + 6)

    // Time signature
    ctx.font = '12px monospace'
    ctx.fillStyle = '#9a988f'
    ctx.textAlign = 'center'
    ctx.fillText(new Date().toLocaleTimeString(), cx, cy - radius - 20)

    // Season indicator
    ctx.fillStyle = '#6b6b64'
    ctx.font = '11px monospace'
    ctx.fillText(timeData.season.toUpperCase(), cx, cy + radius + 30)
  }, [timeData, frameCount])

  return (
    <div style={{ minHeight: '100vh', padding: '40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <header style={{ marginBottom: '60px', textAlign: 'center' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600, fontSize: 14 }}>← back</a>
        <h1 style={{ fontSize: '2.4em', fontWeight: 400, margin: '20px 0 0 0', letterSpacing: '-.02em' }}>the phronesis timepiece</h1>
        <p style={{ fontSize: 12, color: '#9a988f', margin: '8px 0 0 0' }}>time measured by coherence, not mechanics</p>
      </header>

      {/* Canvas */}
      <div style={{ marginBottom: '60px' }}>
        <canvas ref={canvasRef} width={600} height={600} style={{ border: '1px solid #d8d6cd', borderRadius: '8px', background: '#f4f4f1' }} />
      </div>

      {/* Readings */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px', maxWidth: '900px', marginBottom: '60px' }}>
        {/* Personal */}
        <div style={{ textAlign: 'center', padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Your Coherence</p>
          <p style={{ fontSize: '32px', fontWeight: 600, color: '#18181a', margin: 0 }}>{(timeData.personalCoherence * 100).toFixed(0)}%</p>
          <p style={{ fontSize: 11, color: '#6b6b64', margin: '8px 0 0 0' }}>where you oscillate</p>
        </div>

        {/* Field */}
        <div style={{ textAlign: 'center', padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Field Coherence</p>
          <p style={{ fontSize: '32px', fontWeight: 600, color: '#db3a2a', margin: 0 }}>{(timeData.fieldCoherence * 100).toFixed(0)}%</p>
          <p style={{ fontSize: 11, color: '#6b6b64', margin: '8px 0 0 0' }}>collective state</p>
        </div>

        {/* Emotion */}
        <div style={{ textAlign: 'center', padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Current State</p>
          <p style={{ fontSize: '20px', fontWeight: 600, color: '#18181a', margin: 0, textTransform: 'capitalize' }}>{timeData.emotion}</p>
          <p style={{ fontSize: 11, color: '#6b6b64', margin: '8px 0 0 0' }}>{timeData.season}</p>
        </div>
      </div>

      {/* Detailed metrics */}
      <div style={{ maxWidth: '900px', padding: '32px', background: 'rgba(219, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px', marginBottom: '40px' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 16px 0' }}>Oscillatory Readings</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
          {[
            { label: 'Temperature', value: timeData.temperature },
            { label: 'Vitality', value: timeData.vitality },
            { label: 'Stress', value: timeData.stress },
          ].map(item => (
            <div key={item.label}>
              <p style={{ fontSize: 11, color: '#6b6b64', margin: '0 0 8px 0' }}>{item.label}</p>
              <div style={{ height: '6px', background: '#e6e4dc', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: `${item.value * 100}%`, height: '100%', background: '#db3a2a', transition: 'width 0.1s' }} />
              </div>
              <p style={{ fontSize: 10, color: '#9a988f', margin: '4px 0 0 0' }}>{(item.value * 100).toFixed(0)}%</p>
            </div>
          ))}
        </div>
      </div>

      {/* Description */}
      <div style={{ maxWidth: '800px', textAlign: 'center', padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
        <p style={{ fontSize: 13, color: '#18181a', lineHeight: 1.7, margin: 0 }}>
          The Phronesis Timepiece measures time by coherence, not mechanics. The center is NOW—the moment where your nervous system meets the collective field. The inner ring is your coherence; the outer ring is the field's. When they align, you are entangled. When they diverge, you are in superposition. Temperature, vitality, and stress oscillate around the center. Watch the rings pulse. Time is not ticking. Time is coherence.
        </p>
      </div>
    </div>
  )
}
