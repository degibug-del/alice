'use client'

import { useEffect, useRef, useState } from 'react'

interface Oscillator {
  id: number
  x: number
  v: number // velocity
  a: number // acceleration
  mass: number
  color: string
  groundState: number
  cost: number
}

export default function Oscillator() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mode, setMode] = useState<'single' | 'dual' | 'multi'>('single')
  const [oscillators, setOscillators] = useState<Oscillator[]>([])
  const [time, setTime] = useState(0)
  const [paused, setPaused] = useState(false)
  const [displacement, setDisplacement] = useState(0)

  // Initialize oscillators
  useEffect(() => {
    if (mode === 'single') {
      setOscillators([
        { id: 0, x: 0, v: 0, a: 0, mass: 1, color: '#db3a2a', groundState: 0, cost: 0 }
      ])
    } else if (mode === 'dual') {
      setOscillators([
        { id: 0, x: -100, v: 0, a: 0, mass: 1, color: '#db3a2a', groundState: -100, cost: 0 },
        { id: 1, x: 100, v: 0, a: 0, mass: 1, color: '#3a93c9', groundState: 100, cost: 0 }
      ])
    } else {
      setOscillators([
        { id: 0, x: -150, v: 0, a: 0, mass: 1, color: '#db3a2a', groundState: -150, cost: 0 },
        { id: 1, x: 0, v: 0, a: 0, mass: 1, color: '#3a93c9', groundState: 0, cost: 0 },
        { id: 2, x: 150, v: 0, a: 0, mass: 1, color: '#5fbd48', groundState: 150, cost: 0 }
      ])
    }
    setTime(0)
    setDisplacement(0)
  }, [mode])

  // Physics simulation
  useEffect(() => {
    if (paused) return

    const interval = setInterval(() => {
      setTime(t => t + 1)
      setOscillators(prev => {
        const updated = prev.map(osc => {
          // Spring force back to ground state (Hooke's law)
          const springForce = -0.1 * (osc.x - osc.groundState)

          // Damping
          const dampingForce = -0.05 * osc.v

          // Coupling force (entanglement between oscillators)
          let couplingForce = 0
          if (prev.length > 1) {
            prev.forEach(other => {
              if (other.id !== osc.id) {
                const distance = other.x - osc.x
                couplingForce += 0.02 * distance
              }
            })
          }

          const totalForce = springForce + dampingForce + couplingForce
          const newA = totalForce / osc.mass
          const newV = osc.v + newA
          const newX = osc.x + newV

          // Cost: squared displacement from ground state
          const newCost = osc.cost + Math.pow(osc.x - osc.groundState, 2) * 0.01

          return {
            ...osc,
            x: newX,
            v: newV,
            a: newA,
            cost: Math.min(newCost, 9999)
          }
        })
        return updated
      })
    }, 16)

    return () => clearInterval(interval)
  }, [paused])

  // Canvas rendering
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const centerX = W / 2
    const centerY = H / 2

    // Clear
    ctx.fillStyle = '#f4f4f1'
    ctx.fillRect(0, 0, W, H)

    // Grid
    ctx.strokeStyle = 'rgba(24,24,26,0.05)'
    ctx.lineWidth = 1
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, H)
      ctx.stroke()
    }

    // Center line (ground state reference)
    ctx.strokeStyle = 'rgba(24,24,26,0.1)'
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(centerX, 0)
    ctx.lineTo(centerX, H)
    ctx.stroke()
    ctx.setLineDash([])

    // Draw oscillators
    oscillators.forEach((osc, idx) => {
      const screenX = centerX + osc.x * 1.5
      const screenY = centerY + idx * 80 - (oscillators.length - 1) * 40

      // Ground state marker
      const groundScreenX = centerX + osc.groundState * 1.5
      ctx.fillStyle = 'rgba(24,24,26,0.1)'
      ctx.fillRect(groundScreenX - 2, screenY - 30, 4, 60)

      // Oscillator body
      ctx.fillStyle = osc.color
      ctx.beginPath()
      ctx.arc(screenX, screenY, 12, 0, Math.PI * 2)
      ctx.fill()

      // Spring line
      ctx.strokeStyle = osc.color
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.4
      ctx.beginPath()
      ctx.moveTo(groundScreenX, screenY)
      ctx.lineTo(screenX, screenY)
      ctx.stroke()
      ctx.globalAlpha = 1

      // Velocity indicator
      if (Math.abs(osc.v) > 0.1) {
        ctx.strokeStyle = osc.color
        ctx.lineWidth = 1
        ctx.globalAlpha = 0.6
        ctx.beginPath()
        ctx.moveTo(screenX, screenY)
        ctx.lineTo(screenX + osc.v * 3, screenY)
        ctx.stroke()
        ctx.globalAlpha = 1
      }

      // Coupling line (show entanglement)
      if (oscillators.length > 1 && idx < oscillators.length - 1) {
        const next = oscillators[idx + 1]
        const nextScreenX = centerX + next.x * 1.5
        const nextScreenY = centerY + (idx + 1) * 80 - (oscillators.length - 1) * 40
        ctx.strokeStyle = 'rgba(219,58,42,0.2)'
        ctx.lineWidth = 1
        ctx.setLineDash([2, 2])
        ctx.beginPath()
        ctx.moveTo(screenX, screenY)
        ctx.lineTo(nextScreenX, nextScreenY)
        ctx.stroke()
        ctx.setLineDash([])
      }
    })

    // Info
    ctx.fillStyle = '#18181a'
    ctx.font = '12px monospace'
    ctx.fillText(`time: ${time}`, 16, 24)
    ctx.fillText(`mode: ${mode}`, 16, 40)
    if (oscillators.length > 0) {
      const totalCost = oscillators.reduce((sum, o) => sum + o.cost, 0)
      ctx.fillText(`total cost: ${totalCost.toFixed(0)}`, 16, 56)
      ctx.fillText(`displacement: ${Math.abs(oscillators[0].x - oscillators[0].groundState).toFixed(1)}`, 16, 72)
    }
  }, [oscillators, time, mode])

  const handlePull = (idx: number, direction: number) => {
    setOscillators(prev =>
      prev.map((osc, i) => i === idx ? { ...osc, x: osc.x + direction * 30 } : osc)
    )
  }

  return (
    <div style={{ minHeight: '100vh', padding: '40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      <header style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2em', fontWeight: 400, margin: '0 0 12px 0', letterSpacing: '-.02em' }}>The Oscillator</h1>
        <p style={{ fontSize: 14, color: '#9a988f', margin: 0 }}>nervous systems as coupled oscillators. thinking as oscillation. coherence as synchronization.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '40px', maxWidth: '1200px' }}>
        {/* Canvas */}
        <div>
          <canvas
            ref={canvasRef}
            width={600}
            height={400}
            style={{
              border: '1px solid #d8d6cd',
              borderRadius: '8px',
              background: '#fff',
              cursor: 'pointer'
            }}
          />
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '12px' }}>Mode</p>
            <div style={{ display: 'grid', gap: '8px' }}>
              {(['single', 'dual', 'multi'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  style={{
                    padding: '10px',
                    background: mode === m ? '#18181a' : '#fff',
                    color: mode === m ? '#fff' : '#18181a',
                    border: '1px solid #d8d6cd',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'capitalize'
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '12px' }}>Play</p>
            <button
              onClick={() => setPaused(!paused)}
              style={{
                width: '100%',
                padding: '10px',
                background: paused ? '#18181a' : '#d8d6cd',
                color: paused ? '#fff' : '#18181a',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600
              }}
            >
              {paused ? 'Resume' : 'Pause'}
            </button>
          </div>

          <div>
            <p style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '12px' }}>Pull</p>
            <div style={{ display: 'grid', gap: '8px' }}>
              {oscillators.map((osc, idx) => (
                <div key={osc.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    onClick={() => handlePull(idx, -1)}
                    style={{
                      padding: '8px',
                      background: '#fff',
                      border: '1px solid #d8d6cd',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: 11,
                      fontWeight: 600
                    }}
                  >
                    ← Osc {idx}
                  </button>
                  <button
                    onClick={() => handlePull(idx, 1)}
                    style={{
                      padding: '8px',
                      background: '#fff',
                      border: '1px solid #d8d6cd',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: 11,
                      fontWeight: 600
                    }}
                  >
                    Osc {idx} →
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div style={{ fontSize: 11, color: '#6b6b64', lineHeight: '1.6' }}>
            <p style={{ margin: '0 0 8px 0', fontWeight: 600 }}>How to read:</p>
            <p style={{ margin: 0 }}>White box = ground state. Circle = oscillator. Spring = restoring force. Dashed line = coupling/entanglement.</p>
            <p style={{ margin: '8px 0 0 0' }}>Pull one. Watch the cost accumulate. See how connected systems entangle.</p>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '60px', maxWidth: '600px', fontSize: 13, color: '#6b6b64', lineHeight: '1.8' }}>
        <p><b>Ground state:</b> the system's lowest-energy configuration. Where it rests when nothing pushes on it.</p>
        <p><b>Displacement:</b> how far it's been pulled off ground, and by what force (you, in this case).</p>
        <p><b>Cost:</b> the energy spent staying away from ground. The longer displaced, the more it accumulates.</p>
        <p><b>Coupling:</b> when two oscillators are connected (entangled), pulling one affects the other. Nervous systems synchronized → coherence emerges.</p>
      </div>
    </div>
  )
}
