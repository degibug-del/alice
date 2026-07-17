'use client'

import { useEffect, useRef, useState } from 'react'

interface SleepEntry {
  date: string
  bedtime: number // hours (0-24)
  duration: number // hours
  quality: number // 0-10
  coherence: number // 0-100
  notes: string
}

export default function CircadianCoherence() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hour, setHour] = useState(new Date().getHours())
  const [sleepLog, setSleepLog] = useState<SleepEntry[]>([
    { date: '2026-07-14', bedtime: 22, duration: 7.5, quality: 8, coherence: 78, notes: 'Extended exhale before bed' },
    { date: '2026-07-13', bedtime: 23, duration: 6.5, quality: 6, coherence: 62, notes: 'Late work' },
    { date: '2026-07-12', bedtime: 21.5, duration: 8, quality: 9, coherence: 85, notes: 'Cold shower + mandala' },
  ])
  const [newEntry, setNewEntry] = useState({ bedtime: '', duration: '', quality: '' })

  // Draw 24-hour circadian cycle
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H / 2
    const radius = 120

    // Background
    ctx.fillStyle = '#f4f4f1'
    ctx.fillRect(0, 0, W, H)

    // 24-hour circle divided by activity phases
    const phases = [
      { label: 'sleep', start: 0, end: 6, color: '#3a6fbe' },
      { label: 'wake', start: 6, end: 9, color: '#f3c03e' },
      { label: 'work', start: 9, end: 17, color: '#db3a2a' },
      { label: 'wind-down', start: 17, end: 21, color: '#44b08a' },
      { label: 'sleep-prep', start: 21, end: 24, color: '#3a93c9' },
    ]

    // Draw phase rings
    phases.forEach(phase => {
      const startAngle = (phase.start / 24) * Math.PI * 2 - Math.PI / 2
      const endAngle = (phase.end / 24) * Math.PI * 2 - Math.PI / 2

      ctx.fillStyle = phase.color
      ctx.globalAlpha = 0.2
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, radius, startAngle, endAngle)
      ctx.closePath()
      ctx.fill()

      ctx.globalAlpha = 1
    })

    // Hour markers around circle
    ctx.fillStyle = '#9a988f'
    ctx.font = 'bold 10px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (let h = 0; h < 24; h += 3) {
      const angle = (h / 24) * Math.PI * 2 - Math.PI / 2
      const x = cx + Math.cos(angle) * (radius + 30)
      const y = cy + Math.sin(angle) * (radius + 30)
      ctx.fillText(`${h}h`, x, y)
    }

    // Outer circle (24-hour boundary)
    ctx.strokeStyle = '#d8d6cd'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.stroke()

    // Inner circles for coherence levels
    ctx.strokeStyle = '#db3a2a'
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.3
    for (let r = 40; r <= radius; r += 40) {
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.globalAlpha = 1

    // Current hour marker
    const currentAngle = (hour / 24) * Math.PI * 2 - Math.PI / 2
    const currentX = cx + Math.cos(currentAngle) * radius
    const currentY = cy + Math.sin(currentAngle) * radius

    // Outer pulse
    ctx.strokeStyle = '#db3a2a'
    ctx.lineWidth = 3
    ctx.globalAlpha = 0.6
    ctx.beginPath()
    ctx.arc(currentX, currentY, 12, 0, Math.PI * 2)
    ctx.stroke()

    // Center dot
    ctx.fillStyle = '#db3a2a'
    ctx.globalAlpha = 1
    ctx.beginPath()
    ctx.arc(currentX, currentY, 6, 0, Math.PI * 2)
    ctx.fill()

    // Sleep window (optimal: 21:00-22:00 to 6:00-7:00)
    const sleepStart = 21
    const sleepEnd = 7
    ctx.strokeStyle = '#3a6fbe'
    ctx.lineWidth = 3
    ctx.globalAlpha = 0.4
    ctx.beginPath()
    const sleepStartAngle = (sleepStart / 24) * Math.PI * 2 - Math.PI / 2
    ctx.arc(cx, cy, radius - 10, sleepStartAngle, sleepStartAngle + 0.01)
    ctx.stroke()

    // Center label: current time
    ctx.fillStyle = '#18181a'
    ctx.font = 'bold 20px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`${String(hour).padStart(2, '0')}:00`, cx, cy)

    // Phase name
    const currentPhase = phases.find(p => hour >= p.start && hour < p.end)
    ctx.font = '12px monospace'
    ctx.fillStyle = '#9a988f'
    ctx.fillText(currentPhase?.label || 'unknown', cx, cy + 25)
  }, [hour])

  // Update hour every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setHour(new Date().getHours())
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  const handleAddEntry = () => {
    if (newEntry.bedtime && newEntry.duration && newEntry.quality) {
      const entry: SleepEntry = {
        date: new Date().toISOString().split('T')[0],
        bedtime: parseFloat(newEntry.bedtime),
        duration: parseFloat(newEntry.duration),
        quality: parseFloat(newEntry.quality),
        coherence: Math.round(parseFloat(newEntry.quality) * 10 + Math.random() * 5),
        notes: '',
      }
      setSleepLog([entry, ...sleepLog])
      setNewEntry({ bedtime: '', duration: '', quality: '' })
    }
  }

  const avgCoherence = Math.round(sleepLog.reduce((sum, s) => sum + s.coherence, 0) / sleepLog.length)
  const avgQuality = (sleepLog.reduce((sum, s) => sum + s.quality, 0) / sleepLog.length).toFixed(1)
  const avgDuration = (sleepLog.reduce((sum, s) => sum + s.duration, 0) / sleepLog.length).toFixed(1)

  return (
    <div style={{ minHeight: '100vh', padding: '40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      <header style={{ marginBottom: '60px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600, fontSize: 14 }}>← back</a>
        <h1 style={{ fontSize: '2.4em', fontWeight: 400, margin: '20px 0 0 0', letterSpacing: '-.02em' }}>circadian coherence</h1>
        <p style={{ fontSize: 12, color: '#9a988f', margin: '8px 0 0 0' }}>your 24-hour nervous system cycle</p>
      </header>

      {/* 24-hour circle */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '60px' }}>
        <canvas ref={canvasRef} width={500} height={500} style={{ borderRadius: '50%', boxShadow: '0 8px 24px rgba(24, 24, 26, 0.1)' }} />
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', maxWidth: '900px', margin: '0 auto 60px', justifyItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 8px 0' }}>Avg Quality</p>
          <p style={{ fontSize: '28px', fontWeight: 600, color: '#18181a', margin: 0 }}>{avgQuality}/10</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 8px 0' }}>Avg Duration</p>
          <p style={{ fontSize: '28px', fontWeight: 600, color: '#18181a', margin: 0 }}>{avgDuration}h</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 8px 0' }}>Sleep Coherence</p>
          <p style={{ fontSize: '28px', fontWeight: 600, color: '#db3a2a', margin: 0 }}>{avgCoherence}%</p>
        </div>
      </div>

      {/* Sleep log and input */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', maxWidth: '1200px', margin: '0 auto 60px' }}>
        {/* Input form */}
        <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 16px 0' }}>Log Sleep</p>
          <div style={{ display: 'grid', gap: '12px', marginBottom: '16px' }}>
            <div>
              <label style={{ fontSize: 11, color: '#9a988f', display: 'block', marginBottom: '4px' }}>Bedtime (0-24)</label>
              <input
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={newEntry.bedtime}
                onChange={(e) => setNewEntry({ ...newEntry, bedtime: e.target.value })}
                placeholder="22"
                style={{ width: '100%', padding: '8px', border: '1px solid #d8d6cd', borderRadius: '4px', fontSize: '12px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: '#9a988f', display: 'block', marginBottom: '4px' }}>Duration (hours)</label>
              <input
                type="number"
                min="0"
                max="12"
                step="0.5"
                value={newEntry.duration}
                onChange={(e) => setNewEntry({ ...newEntry, duration: e.target.value })}
                placeholder="7.5"
                style={{ width: '100%', padding: '8px', border: '1px solid #d8d6cd', borderRadius: '4px', fontSize: '12px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: '#9a988f', display: 'block', marginBottom: '4px' }}>Quality (0-10)</label>
              <input
                type="number"
                min="0"
                max="10"
                step="0.5"
                value={newEntry.quality}
                onChange={(e) => setNewEntry({ ...newEntry, quality: e.target.value })}
                placeholder="8"
                style={{ width: '100%', padding: '8px', border: '1px solid #d8d6cd', borderRadius: '4px', fontSize: '12px' }}
              />
            </div>
          </div>
          <button
            onClick={handleAddEntry}
            style={{
              width: '100%',
              padding: '10px',
              background: '#18181a',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Add Entry
          </button>
        </div>

        {/* Recent sleep log */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 16px 0' }}>Sleep Log</p>
          <div style={{ display: 'grid', gap: '12px' }}>
            {sleepLog.slice(0, 5).map((entry, i) => (
              <div key={i} style={{ padding: '12px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <p style={{ fontSize: '12px', fontWeight: 600, color: '#18181a', margin: 0 }}>{entry.date}</p>
                  <p style={{ fontSize: '11px', fontWeight: 600, color: '#db3a2a', margin: 0 }}>Coherence: {entry.coherence}%</p>
                </div>
                <div style={{ fontSize: '11px', color: '#6b6b64', margin: 0 }}>
                  {entry.bedtime}:00 → {entry.duration}h sleep · Quality {entry.quality}/10
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Information */}
      <div style={{ maxWidth: '900px', padding: '32px', background: 'rgba(212, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px', margin: '0 auto' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 16px 0' }}>Circadian Phases</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', fontSize: '12px', color: '#6b6b64', lineHeight: 1.6 }}>
          <div>
            <p style={{ fontWeight: 600, color: '#3a6fbe', marginBottom: '8px' }}>Sleep (0-6h)</p>
            <p style={{ margin: 0 }}>Deepest coherence. Lowest cortisol. Body repair, neural consolidation. Optimal: 21:00-7:00. Duration: 7-9 hours.</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#f3c03e', marginBottom: '8px' }}>Wake (6-9h)</p>
            <p style={{ margin: 0 }}>Cortisol rise. Neurological peak. Exercise window. Build coherence with morning light (sunlight within 30min of wake).</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#db3a2a', marginBottom: '8px' }}>Work (9-17h)</p>
            <p style={{ margin: 0 }}>Peak performance window. Coherence maintained through rhythmic work, breaks, movement. Use mandala at work stress peaks.</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#44b08a', marginBottom: '8px' }}>Wind-down (17-21h)</p>
            <p style={{ margin: 0 }}>Transition window. Cortisol decline. Dim light, extended exhale breathing, vagal toning. Melatonin rises 2h before sleep.</p>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <p style={{ fontWeight: 600, color: '#3a93c9', marginBottom: '8px' }}>Sleep Prep (21-24h)</p>
            <p style={{ margin: 0 }}>Final coherence-building window. Mandala slow breathing (6-2-6-2), gargling, humming. No screens. Consistent bedtime trains circadian clock. Sleep coherence = quality. Quality = next day coherence.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
