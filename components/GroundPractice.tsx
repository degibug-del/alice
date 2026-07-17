'use client'

import { useState, useEffect } from 'react'

type Phase = 'intro' | 'breathing' | 'bodyscan' | 'centering' | 'complete'

export default function GroundPractice({ onComplete }: { onComplete?: () => void }) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [timer, setTimer] = useState(0)
  const [breathing, setBreathing] = useState<'in' | 'hold' | 'out' | 'rest' | null>(null)
  const [bodyFocus, setBodyFocus] = useState<string | null>(null)

  useEffect(() => {
    if (phase === 'breathing') {
      const sequence = ['in', 'hold', 'out', 'rest'] as const
      let step = 0
      const durations = [4, 7, 8, 4] // seconds for 4-7-8 breathing

      const interval = setInterval(() => {
        const current = sequence[step % 4]
        setBreathing(current)
        step++

        if (step >= 12) {
          // 3 cycles of 4-7-8 breathing = 12 steps
          setPhase('bodyscan')
          clearInterval(interval)
        }
      }, (durations[step % 4] || 4) * 1000)

      return () => clearInterval(interval)
    }

    if (phase === 'bodyscan') {
      const zones = ['feet', 'legs', 'belly', 'chest', 'arms', 'hands', 'neck', 'head']
      let index = 0

      const timer = setInterval(() => {
        if (index < zones.length) {
          setBodyFocus(zones[index])
          index++
        } else {
          setPhase('centering')
          clearInterval(timer)
        }
      }, 3000) // 3 seconds per zone

      return () => clearInterval(timer)
    }

    if (phase === 'centering') {
      const centerTimer = setTimeout(() => {
        setPhase('complete')
        onComplete?.()
      }, 15000) // 15 seconds centering

      return () => clearTimeout(centerTimer)
    }
  }, [phase, onComplete])

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontFamily: 'inherit',
        padding: '40px 20px',
      }}
    >
      <div style={{ maxWidth: 600, textAlign: 'center' }}>
        {phase === 'intro' && (
          <div>
            <h1 style={{ fontSize: 32, fontWeight: 400, marginBottom: 20, letterSpacing: '-0.02em' }}>
              Ground Yourself
            </h1>
            <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.8, marginBottom: 40 }}>
              Before you explore clarity, settle into your body. This 5-minute practice grounds you in earth,
              breath, and presence.
            </p>
            <button
              onClick={() => setPhase('breathing')}
              style={{
                padding: '12px 32px',
                background: '#0ea5e9',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Begin Practice
            </button>
          </div>
        )}

        {phase === 'breathing' && (
          <div>
            <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 40 }}>
              Breathing
            </p>
            <div
              style={{
                fontSize: 48,
                fontWeight: 300,
                marginBottom: 40,
                height: 80,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
                opacity: breathing ? 1 : 0.5,
              }}
            >
              {breathing === 'in' && '✓ Inhale'}
              {breathing === 'hold' && '⊙ Hold'}
              {breathing === 'out' && '≈ Exhale'}
              {breathing === 'rest' && '○ Rest'}
            </div>
            <p style={{ fontSize: 12, color: '#64748b' }}>4-7-8 breathing pattern</p>
          </div>
        )}

        {phase === 'bodyscan' && (
          <div>
            <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 40 }}>
              Body Awareness
            </p>
            <div
              style={{
                fontSize: 28,
                fontWeight: 300,
                marginBottom: 40,
                height: 80,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.5s ease',
              }}
            >
              {bodyFocus && `Feel your ${bodyFocus}`}
            </div>
            <p style={{ fontSize: 12, color: '#64748b' }}>Scan from ground upward</p>
          </div>
        )}

        {phase === 'centering' && (
          <div>
            <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 40 }}>
              Centering
            </p>
            <div style={{ fontSize: 24, fontWeight: 300, marginBottom: 40, height: 80 }}>
              <p style={{ margin: '0 0 20px 0', color: '#cbd5e1' }}>Feel the ground beneath.</p>
              <p style={{ margin: 0, color: '#cbd5e1', fontSize: 18 }}>You are here. You are whole.</p>
            </div>
          </div>
        )}

        {phase === 'complete' && (
          <div>
            <p style={{ fontSize: 32, fontWeight: 300, marginBottom: 20 }}>✓</p>
            <h2 style={{ fontSize: 24, fontWeight: 400, marginBottom: 20, letterSpacing: '-0.02em' }}>
              Grounded
            </h2>
            <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.8, marginBottom: 40 }}>
              You're stable. Your attention is present. Ready to see clearly.
            </p>
            <button
              onClick={onComplete}
              style={{
                padding: '12px 32px',
                background: '#0ea5e9',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Continue
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
