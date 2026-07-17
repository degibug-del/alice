'use client'

import { useState } from 'react'

interface CoherenceFeedbackProps {
  ask: string
  predictedCoherence: number
  lambda1: number
  spectralGap: number
}

export default function CoherenceFeedback({
  ask,
  predictedCoherence,
  lambda1,
  spectralGap,
}: CoherenceFeedbackProps) {
  const [rating, setRating] = useState<number | null>(null)
  const [notes, setNotes] = useState('')
  const [confidence, setConfidence] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (rating === null) return

    setLoading(true)
    try {
      const response = await fetch('/api/spectral/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ask_text: ask,
          lambda_1: lambda1,
          spectral_gap: spectralGap,
          coherence_predicted: predictedCoherence,
          coherence_rated: rating,
          confidence_rating: confidence ? 1.0 : 0.5,
          user_notes: notes,
        }),
      })

      if (response.ok) {
        setSubmitted(true)
        setTimeout(() => setSubmitted(false), 3000)
      }
    } catch (error) {
      console.error('Feedback submission failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const quickLabels = [
    { label: 'Unclear', value: 25, color: '#ef4444' },
    { label: 'Medium', value: 50, color: '#f59e0b' },
    { label: 'Clear', value: 75, color: '#22c55e' },
    { label: 'Excellent', value: 90, color: '#3b82f6' },
  ]

  const predictionError = rating !== null ? Math.abs(predictedCoherence - rating) : null

  return (
    <div
      style={{
        background: '#fafaf8',
        border: '1px solid #e5e5e0',
        borderRadius: 8,
        padding: 24,
        marginTop: 32,
      }}
    >
      <h3 style={{ fontSize: 16, fontWeight: 600, color: '#18181a', marginBottom: 16 }}>
        Help us improve — how clear was this ask?
      </h3>

      {/* Quick labels */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        {quickLabels.map(({ label, value, color }) => (
          <button
            key={value}
            onClick={() => setRating(value)}
            style={{
              padding: '8px 16px',
              border: rating === value ? `2px solid ${color}` : '1px solid #e5e5e0',
              borderRadius: 6,
              background: rating === value ? color + '10' : 'white',
              color: rating === value ? color : '#6b6b64',
              fontWeight: rating === value ? 600 : 400,
              cursor: 'pointer',
              fontSize: 14,
              transition: 'all 0.2s',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Slider for fine-tuning */}
      {rating !== null && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <label style={{ fontSize: 14, color: '#6b6b64', minWidth: 60 }}>
              Fine-tune:
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={rating}
              onChange={(e) => setRating(parseInt(e.target.value))}
              style={{ flex: 1, cursor: 'pointer' }}
            />
            <span
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#2563eb',
                minWidth: 40,
                textAlign: 'right',
              }}
            >
              {rating}
            </span>
          </div>

          {/* Prediction error feedback */}
          {predictionError !== null && (
            <div
              style={{
                fontSize: 12,
                color: predictionError < 10 ? '#22c55e' : '#f59e0b',
                marginLeft: 72,
              }}
            >
              Predicted: {predictedCoherence} (error: {Math.round(predictionError)})
            </div>
          )}
        </div>
      )}

      {/* Confidence toggle */}
      {rating !== null && (
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={confidence}
              onChange={(e) => setConfidence(e.target.checked)}
              style={{ width: 16, height: 16, cursor: 'pointer' }}
            />
            <span style={{ fontSize: 14, color: '#6b6b64' }}>
              I'm confident about this rating
            </span>
          </label>
        </div>
      )}

      {/* Notes */}
      {rating !== null && (
        <div style={{ marginBottom: 24 }}>
          <textarea
            placeholder="Optional: what made this ask unclear/clear?"
            value={notes}
            onChange={(e) => setNotes(e.target.value.substring(0, 200))}
            style={{
              width: '100%',
              minHeight: 60,
              padding: 12,
              border: '1px solid #e5e5e0',
              borderRadius: 6,
              fontFamily: 'inherit',
              fontSize: 14,
              color: '#18181a',
              resize: 'vertical',
            }}
          />
          <p style={{ fontSize: 11, color: '#9a988f', marginTop: 4, margin: 0 }}>
            {notes.length}/200
          </p>
        </div>
      )}

      {/* Submit button */}
      {rating !== null && (
        <button
          onClick={handleSubmit}
          disabled={loading || submitted}
          style={{
            padding: '12px 24px',
            background: submitted ? '#22c55e' : '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            fontSize: 14,
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
            transition: 'all 0.2s',
          }}
        >
          {loading ? 'Saving...' : submitted ? 'Saved! Thank you' : 'Submit Feedback'}
        </button>
      )}
    </div>
  )
}
