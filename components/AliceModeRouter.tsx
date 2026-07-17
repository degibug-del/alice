'use client'

import { useRouter } from 'next/navigation'
import { routeAskToModes, frequencyBandName, getAllModes } from '@/lib/mode-router'
import type { SpectralAnalysis } from '@/lib/spectral-client'

interface AliceModeRouterProps {
  analysis: SpectralAnalysis
  ask: string
}

export default function AliceModeRouter({ analysis, ask }: AliceModeRouterProps) {
  const router = useRouter()
  const route = routeAskToModes(
    analysis.frequency,
    analysis.frequency_velocity,
    analysis.frequency_acceleration,
    analysis.spectral_gap
  )

  const allModes = getAllModes()
  const primaryMode = allModes.find(m => m.id === route.primary)
  const altModes = allModes.filter(m => route.alternates.includes(m.id))

  const handleStartPractice = (modeId: string) => {
    // Store the ask context in sessionStorage for the mode practice
    sessionStorage.setItem('currentAsk', ask)
    sessionStorage.setItem('beforeFrequency', analysis.frequency.toString())
    sessionStorage.setItem('currentModeId', modeId)
    router.push(`/modes/${modeId}`)
  }

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #0f172a 0%, #1a2f4a 100%)',
        minHeight: '100vh',
        color: 'white',
        padding: '40px 20px',
        fontFamily: 'inherit',
      }}
    >
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 50, textAlign: 'center' }}>
          <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 16 }}>
            Alice Suggests
          </p>
          <h1 style={{ fontSize: 36, fontWeight: 300, margin: '0 0 24px 0', letterSpacing: '-0.02em' }}>
            {route.reasoning}
          </h1>
          <p style={{ fontSize: 14, color: '#cbd5e1', maxWidth: 600, margin: '0 auto', lineHeight: 1.8 }}>
            Your clarity: <strong style={{ color: '#2563eb' }}>{frequencyBandName(analysis.frequency)}</strong>{' '}
            ({analysis.frequency.toFixed(1)} Hz)
          </p>
        </div>

        {/* Clarity breakdown */}
        <div
          style={{
            background: '#1a2f4a',
            border: '1px solid #334155',
            padding: 24,
            borderRadius: 8,
            marginBottom: 40,
            fontSize: 13,
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <p style={{ color: '#6b7280', textTransform: 'uppercase', fontSize: 11, margin: '0 0 4px 0' }}>
                Frequency
              </p>
              <p style={{ color: '#2563eb', fontSize: 18, fontWeight: 600, margin: 0 }}>
                {analysis.frequency.toFixed(1)} Hz
              </p>
            </div>
            <div>
              <p style={{ color: '#6b7280', textTransform: 'uppercase', fontSize: 11, margin: '0 0 4px 0' }}>
                Gap (Structure)
              </p>
              <p style={{ color: '#22c55e', fontSize: 18, fontWeight: 600, margin: 0 }}>
                {analysis.spectral_gap?.toFixed(2) || '—'}
              </p>
            </div>
            {analysis.frequency_velocity !== undefined && (
              <div>
                <p style={{ color: '#6b7280', textTransform: 'uppercase', fontSize: 11, margin: '0 0 4px 0' }}>
                  Velocity
                </p>
                <p style={{ color: '#f59e0b', fontSize: 18, fontWeight: 600, margin: 0 }}>
                  {analysis.frequency_velocity.toFixed(2)}
                </p>
              </div>
            )}
            {analysis.frequency_acceleration !== undefined && (
              <div>
                <p style={{ color: '#6b7280', textTransform: 'uppercase', fontSize: 11, margin: '0 0 4px 0' }}>
                  Acceleration
                </p>
                <p style={{ color: '#f59e0b', fontSize: 18, fontWeight: 600, margin: 0 }}>
                  {analysis.frequency_acceleration.toFixed(2)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Primary mode */}
        {primaryMode && (
          <div style={{ marginBottom: 40 }}>
            <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 12 }}>
              Best Match
            </p>
            <div
              style={{
                background: '#1a2f4a',
                border: '2px solid #2563eb',
                padding: 32,
                borderRadius: 8,
                textAlign: 'center',
              }}
            >
              <h2 style={{ fontSize: 28, fontWeight: 600, margin: '0 0 12px 0' }}>
                {primaryMode.name}
              </h2>
              <p style={{ fontSize: 14, color: '#cbd5e1', margin: '0 0 24px 0' }}>
                {primaryMode.description}
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 24, fontSize: 12 }}>
                <span style={{ color: '#6b7280' }}>
                  ⏱ {Math.floor(primaryMode.duration / 60)} min
                </span>
                <span style={{ color: '#6b7280' }}>
                  〰️ {primaryMode.frequencyTarget[0]}–{primaryMode.frequencyTarget[1]} Hz
                </span>
              </div>
              <button
                onClick={() => handleStartPractice(primaryMode.id)}
                style={{
                  padding: '14px 48px',
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: 6,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = '#1d4ed8'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = '#2563eb'
                }}
              >
                Begin {primaryMode.name} Practice
              </button>
            </div>
          </div>
        )}

        {/* Alternative modes */}
        {altModes.length > 0 && (
          <div>
            <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 12 }}>
              Other Options
            </p>
            <div style={{ display: 'grid', gap: 12 }}>
              {altModes.map(mode => (
                <div
                  key={mode.id}
                  style={{
                    background: '#1a2f4a',
                    border: '1px solid #334155',
                    padding: 16,
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = '#475569'
                    e.currentTarget.style.background = '#1e3a5f'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = '#334155'
                    e.currentTarget.style.background = '#1a2f4a'
                  }}
                  onClick={() => handleStartPractice(mode.id)}
                >
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 600, margin: '0 0 4px 0' }}>
                      {mode.name}
                    </p>
                    <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
                      {mode.description}
                    </p>
                  </div>
                  <div style={{ fontSize: 12, color: '#6b7280', textAlign: 'right' }}>
                    <p style={{ margin: 0 }}>→</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Note */}
        <div
          style={{
            marginTop: 40,
            paddingTop: 30,
            borderTop: '1px solid #334155',
            fontSize: 12,
            color: '#6b7280',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: 0 }}>
            Pick a mode. Follow the practice. Integration happens afterward. Then you return for the next ask.
          </p>
        </div>
      </div>
    </div>
  )
}
