'use client'

import { type SpectralAnalysis } from '@/lib/spectral-client'

interface SpectralRadarProps {
  analysis: SpectralAnalysis
  showLabels?: boolean
}

export default function SpectralRadar({ analysis, showLabels = true }: SpectralRadarProps) {
  const size = 300
  const center = size / 2
  const maxRadius = 100

  // Normalize values to -1 to 1 scale
  const normalize = (value: number, max: number = 1) => Math.max(-1, Math.min(1, value / max))

  const values = {
    frequency: normalize((analysis.frequency - 8) / 4), // 4-12 Hz → -1 to 1
    velocity: normalize(analysis.frequency_velocity || 0, 1),
    acceleration: normalize(analysis.frequency_acceleration || 0, 1),
    jerk: normalize(analysis.frequency_jerk || 0, 0.5),
    snap: normalize(analysis.frequency_snap || 0, 0.3),
    gap: normalize(analysis.spectral_gap, 2),
    inner: normalize((analysis.inner_sine_frequency || 6) - 6, 3), // 4-9 Hz → -1 to 1
    outer: normalize((analysis.outer_sine_frequency || 8) - 8, 4), // 6-12 Hz → -1 to 1
  }

  // Octagon points
  const angles = [0, 45, 90, 135, 180, 225, 270, 315].map(a => (a * Math.PI) / 180)
  const labels = ['Frequency', 'Velocity', 'Acceleration', 'Jerk', 'Snap', 'Gap', 'Inner', 'Outer']
  const vals = Object.values(values)

  // Get color based on value
  const getColor = (value: number) => {
    if (value > 0.5) return '#22c55e' // strong positive - green
    if (value > 0) return '#84cc16' // positive - lime
    if (value > -0.3) return '#94a3b8' // near zero - gray
    if (value > -0.7) return '#f59e0b' // negative - orange
    return '#ef4444' // strong negative - red
  }

  // Build octagon background
  const bgPoints = angles.map(angle => {
    const x = center + Math.cos(angle - Math.PI / 2) * (maxRadius * 0.7)
    const y = center + Math.sin(angle - Math.PI / 2) * (maxRadius * 0.7)
    return `${x},${y}`
  })
  const bgPath = `M ${bgPoints.join(' L ')} Z`

  // Build data polygon
  const dataPoints = angles.map((angle, i) => {
    const radius = maxRadius * Math.max(0, (1 + vals[i]) / 2) // Normalize to 0-1
    const x = center + Math.cos(angle - Math.PI / 2) * radius
    const y = center + Math.sin(angle - Math.PI / 2) * radius
    return `${x},${y}`
  })
  const dataPath = `M ${dataPoints.join(' L ')} Z`

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
        {/* Background grid */}
        <circle cx={center} cy={center} r={maxRadius * 0.35} fill="none" stroke="#475569" strokeWidth="1" opacity="0.3" />
        <circle cx={center} cy={center} r={maxRadius * 0.7} fill="none" stroke="#475569" strokeWidth="1" opacity="0.3" />

        {/* Axes */}
        {angles.map((angle, i) => {
          const x2 = center + Math.cos(angle - Math.PI / 2) * maxRadius
          const y2 = center + Math.sin(angle - Math.PI / 2) * maxRadius
          return <line key={i} x1={center} y1={center} x2={x2} y2={y2} stroke="#334155" strokeWidth="1" opacity="0.5" />
        })}

        {/* Background octagon */}
        <path d={bgPath} fill="#1e293b" stroke="#475569" strokeWidth="1" opacity="0.5" />

        {/* Data polygon */}
        <path d={dataPath} fill="#2563eb20" stroke="#2563eb" strokeWidth="2" />

        {/* Data points */}
        {dataPoints.map((_, i) => {
          const radius = maxRadius * Math.max(0, (1 + vals[i]) / 2)
          const angle = angles[i]
          const x = center + Math.cos(angle - Math.PI / 2) * radius
          const y = center + Math.sin(angle - Math.PI / 2) * radius
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="4"
              fill={getColor(vals[i])}
              stroke="#0f172a"
              strokeWidth="2"
              style={{ cursor: 'pointer' }}
            >
              <title>{`${labels[i]}: ${(vals[i] * 100).toFixed(0)}%`}</title>
            </circle>
          )
        })}

        {/* Labels */}
        {showLabels &&
          angles.map((angle, i) => {
            const x = center + Math.cos(angle - Math.PI / 2) * (maxRadius * 1.15)
            const y = center + Math.sin(angle - Math.PI / 2) * (maxRadius * 1.15)
            return (
              <text
                key={`label-${i}`}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="11"
                fill="#9ca3af"
                fontWeight="500"
              >
                {labels[i]}
              </text>
            )
          })}
      </svg>

      {/* Legend */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 12,
          fontSize: 11,
          color: '#6b7280',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 12, height: 12, background: '#22c55e', borderRadius: 2 }} />
          Strong positive
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 12, height: 12, background: '#84cc16', borderRadius: 2 }} />
          Positive
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 12, height: 12, background: '#94a3b8', borderRadius: 2 }} />
          Neutral
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 12, height: 12, background: '#ef4444', borderRadius: 2 }} />
          Strong negative
        </div>
      </div>

      {/* Summary */}
      <div style={{ fontSize: 12, color: '#9ca3af', textAlign: 'center', maxWidth: 400 }}>
        <p style={{ margin: '8px 0 0 0' }}>
          8-dimensional clarity view: how integrated are your frequency, trajectory, and structure?
        </p>
      </div>
    </div>
  )
}
