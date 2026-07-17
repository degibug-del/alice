'use client'

import { useEffect, useRef, useState } from 'react'

interface CoherenceRecord {
  timestamp: number
  userCoherence: number
  fieldCoherence: number
  teamAvg: number
}

export default function CoherenceTracking() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [history, setHistory] = useState<CoherenceRecord[]>([])

  useEffect(() => {
    const now = Date.now()
    const sampleData: CoherenceRecord[] = Array.from({ length: 60 }, (_, i) => ({
      timestamp: now - (60 - i) * 10000,
      userCoherence: 0.7 + Math.sin(i * 0.2) * 0.15 + Math.random() * 0.05,
      fieldCoherence: 0.75 + Math.sin(i * 0.15) * 0.1 + Math.random() * 0.03,
      teamAvg: 0.72 + Math.sin(i * 0.18) * 0.12,
    }))
    setHistory(sampleData)

    const interval = setInterval(() => {
      setHistory(prev => {
        const now = Date.now()
        const lastRecord = prev[prev.length - 1]
        const newRecord: CoherenceRecord = {
          timestamp: now,
          userCoherence: Math.max(0, Math.min(1, lastRecord.userCoherence + (Math.random() - 0.5) * 0.1)),
          fieldCoherence: Math.max(0, Math.min(1, lastRecord.fieldCoherence + (Math.random() - 0.5) * 0.05)),
          teamAvg: Math.max(0, Math.min(1, lastRecord.teamAvg + (Math.random() - 0.5) * 0.08)),
        }
        return [...prev.slice(-59), newRecord]
      })
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!canvasRef.current || history.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const padding = 40
    const graphW = W - padding * 2
    const graphH = H - padding * 2

    ctx.fillStyle = '#f4f4f1'
    ctx.fillRect(0, 0, W, H)

    ctx.strokeStyle = 'rgba(200, 200, 200, 0.1)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 10; i++) {
      const y = padding + (graphH / 10) * i
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(W - padding, y)
      ctx.stroke()
    }

    const colors = [
      { color: '#18181a', label: 'Your Coherence' },
      { color: '#db3a2a', label: 'Field State' },
      { color: '#3a93c9', label: 'Team Average' },
    ]

    colors.forEach((col, idx) => {
      ctx.strokeStyle = col.color
      ctx.lineWidth = 2
      ctx.beginPath()

      history.forEach((record, i) => {
        const x = padding + (i / (history.length - 1)) * graphW
        let y = 0

        if (idx === 0) y = padding + graphH - record.userCoherence * graphH
        else if (idx === 1) y = padding + graphH - record.fieldCoherence * graphH
        else y = padding + graphH - record.teamAvg * graphH

        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })

      ctx.stroke()
    })

    ctx.fillStyle = '#9a988f'
    ctx.font = '11px monospace'
    ctx.textAlign = 'right'
    for (let i = 0; i <= 10; i++) {
      const y = padding + (graphH / 10) * i
      ctx.fillText(`${(100 - i * 10).toFixed(0)}%`, padding - 10, y + 4)
    }

    colors.forEach((col, i) => {
      ctx.fillStyle = col.color
      ctx.fillRect(W - 200, 20 + i * 20, 8, 8)
      ctx.fillStyle = '#18181a'
      ctx.font = '12px monospace'
      ctx.textAlign = 'left'
      ctx.fillText(col.label, W - 185, 26 + i * 20)
    })
  }, [history])

  const latest = history[history.length - 1]
  const userTrend = history.length > 1 ? (history[history.length - 1].userCoherence - history[history.length - 2].userCoherence) * 100 : 0

  return (
    <div style={{ minHeight: '100vh', padding: '40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      <header style={{ marginBottom: '40px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600 }}>← back</a>
      </header>

      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.2em', fontWeight: 400, marginBottom: '32px', letterSpacing: '-.02em' }}>coherence over time</h1>

        <div style={{ marginBottom: '60px', padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
          <canvas ref={canvasRef} width={1200} height={400} style={{ width: '100%', height: 'auto', display: 'block' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '40px' }}>
          {latest && (
            <>
              <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', marginBottom: 8 }}>YOUR COHERENCE</p>
                <p style={{ fontSize: 28, fontWeight: 600, color: '#18181a', margin: '0 0 8px 0' }}>{(latest.userCoherence * 100).toFixed(0)}%</p>
                <p style={{ fontSize: 12, color: userTrend > 0 ? '#44b08a' : '#db3a2a', margin: 0 }}>{userTrend > 0 ? '↑' : '↓'} {Math.abs(userTrend).toFixed(1)}% last update</p>
              </div>

              <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', marginBottom: 8 }}>FIELD COHERENCE</p>
                <p style={{ fontSize: 28, fontWeight: 600, color: '#18181a', margin: '0 0 8px 0' }}>{(latest.fieldCoherence * 100).toFixed(0)}%</p>
                <p style={{ fontSize: 12, color: '#6b6b64', margin: 0 }}>Collective state</p>
              </div>

              <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', marginBottom: 8 }}>TEAM AVERAGE</p>
                <p style={{ fontSize: 28, fontWeight: 600, color: '#18181a', margin: '0 0 8px 0' }}>{(latest.teamAvg * 100).toFixed(0)}%</p>
                <p style={{ fontSize: 12, color: '#6b6b64', margin: 0 }}>All members</p>
              </div>
            </>
          )}
        </div>

        <div style={{ padding: '24px', background: 'rgba(219, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px' }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', marginBottom: 12 }}>ABOUT THIS TRACKING</p>
          <p style={{ fontSize: 13, color: '#18181a', lineHeight: 1.6, margin: 0 }}>This chart shows coherence over time: your personal coherence, the field's collective coherence, and your team's average. Use this to see when you are most entangled with your people.</p>
        </div>
      </div>
    </div>
  )
}
