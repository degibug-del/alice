'use client'

import { useState } from 'react'

interface CheckpointData {
  modeId: string
  beforeFrequency: number
  afterFrequency: number
  integrationQuality: number // 1-5
  shiftNoticed: boolean
  notes: string
  timestamp: number
}

interface IntegrationCheckpointProps {
  modeId: string
  modeName: string
  beforeFrequency: number
  afterFrequency: number
  onComplete?: (data: CheckpointData) => void
}

export default function IntegrationCheckpoint({
  modeId,
  modeName,
  beforeFrequency,
  afterFrequency,
  onComplete,
}: IntegrationCheckpointProps) {
  const [quality, setQuality] = useState<number | null>(null)
  const [shiftNoticed, setShiftNoticed] = useState<boolean | null>(null)
  const [notes, setNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const delta = (afterFrequency - beforeFrequency).toFixed(2)
  const deltaColor = parseFloat(delta) > 0 ? '#22c55e' : parseFloat(delta) < 0 ? '#ef4444' : '#94a3b8'

  const handleSubmit = () => {
    if (quality === null || shiftNoticed === null) return

    const data: CheckpointData = {
      modeId,
      beforeFrequency,
      afterFrequency,
      integrationQuality: quality,
      shiftNoticed,
      notes,
      timestamp: Date.now(),
    }

    // Store to localStorage
    const checkpoints = JSON.parse(localStorage.getItem('integrationCheckpoints') || '[]')
    checkpoints.push(data)
    localStorage.setItem('integrationCheckpoints', JSON.stringify(checkpoints))

    setSubmitted(true)
    onComplete?.(data)
  }

  if (submitted) {
    return (
      <div
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1a2f4a 100%)',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          padding: '40px 20px',
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: 500 }}>
          <p style={{ fontSize: 48, margin: '0 0 12px 0' }}>✓</p>
          <h2 style={{ fontSize: 28, fontWeight: 300, margin: '0 0 16px 0', letterSpacing: '-0.02em' }}>
            Integration Complete
          </h2>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.8 }}>
            Your practice has been recorded. The frequency shift from {beforeFrequency.toFixed(1)} to{' '}
            {afterFrequency.toFixed(1)} Hz demonstrates {quality && quality > 3 ? 'significant integration' : 'meaningful engagement'}.
          </p>
          <p style={{ fontSize: 12, color: '#6b7280', marginTop: 20 }}>
            Return to {modeName} when you need it again.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #0f172a 0%, #1a2f4a 100%)',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        padding: '40px 20px',
      }}
    >
      <div style={{ maxWidth: 500 }}>
        <div style={{ marginBottom: 40 }}>
          <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 8 }}>
            Integration Checkpoint
          </p>
          <h1 style={{ fontSize: 32, fontWeight: 300, margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
            {modeName}
          </h1>
          <p style={{ fontSize: 14, color: '#cbd5e1', margin: 0 }}>
            How did the practice land?
          </p>
        </div>

        {/* Frequency Delta */}
        <div
          style={{
            background: '#1a2f4a',
            border: '1px solid #334155',
            padding: 20,
            borderRadius: 8,
            marginBottom: 32,
          }}
        >
          <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', margin: '0 0 8px 0' }}>
            Frequency Shift
          </p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>{beforeFrequency.toFixed(1)} Hz</span>
            <span style={{ fontSize: 20, color: deltaColor, fontWeight: 600 }}>→</span>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>{afterFrequency.toFixed(1)} Hz</span>
            <span style={{ fontSize: 16, color: deltaColor, fontWeight: 600, marginLeft: 'auto' }}>
              {parseFloat(delta) > 0 ? '+' : ''}
              {delta} Hz
            </span>
          </div>
        </div>

        {/* Integration Quality */}
        <div style={{ marginBottom: 32 }}>
          <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', marginBottom: 12 }}>
            How integrated do you feel?
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            {[1, 2, 3, 4, 5].map(q => (
              <button
                key={q}
                onClick={() => setQuality(q)}
                style={{
                  flex: 1,
                  padding: '12px 8px',
                  background: quality === q ? '#2563eb' : '#1a2f4a',
                  border: quality === q ? '1px solid #2563eb' : '1px solid #334155',
                  color: quality === q ? 'white' : '#94a3b8',
                  borderRadius: 6,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {q}
              </button>
            ))}
          </div>
          <p style={{ fontSize: 11, color: '#6b7280', marginTop: 8 }}>
            1 = scattered | 5 = coherent
          </p>
        </div>

        {/* Shift Noticed */}
        <div style={{ marginBottom: 32 }}>
          <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', marginBottom: 12 }}>
            Did you notice a shift?
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setShiftNoticed(true)}
              style={{
                flex: 1,
                padding: '12px',
                background: shiftNoticed === true ? '#22c55e' : '#1a2f4a',
                border: shiftNoticed === true ? '1px solid #22c55e' : '1px solid #334155',
                color: shiftNoticed === true ? 'white' : '#94a3b8',
                borderRadius: 6,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              Yes
            </button>
            <button
              onClick={() => setShiftNoticed(false)}
              style={{
                flex: 1,
                padding: '12px',
                background: shiftNoticed === false ? '#ef4444' : '#1a2f4a',
                border: shiftNoticed === false ? '1px solid #ef4444' : '1px solid #334155',
                color: shiftNoticed === false ? 'white' : '#94a3b8',
                borderRadius: 6,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              No
            </button>
          </div>
        </div>

        {/* Notes */}
        <div style={{ marginBottom: 32 }}>
          <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', marginBottom: 8 }}>
            Anything else? (optional)
          </p>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="What shifted? What felt alive? Anything to remember?"
            style={{
              width: '100%',
              minHeight: 80,
              background: '#1a2f4a',
              border: '1px solid #334155',
              color: '#cbd5e1',
              padding: 12,
              borderRadius: 6,
              fontSize: 13,
              fontFamily: 'inherit',
              resize: 'vertical',
            }}
          />
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={quality === null || shiftNoticed === null}
          style={{
            width: '100%',
            padding: '12px',
            background: quality !== null && shiftNoticed !== null ? '#2563eb' : '#334155',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            fontSize: 14,
            fontWeight: 600,
            cursor: quality !== null && shiftNoticed !== null ? 'pointer' : 'not-allowed',
            opacity: quality !== null && shiftNoticed !== null ? 1 : 0.5,
            transition: 'all 0.2s',
          }}
        >
          Complete Integration
        </button>
      </div>
    </div>
  )
}
