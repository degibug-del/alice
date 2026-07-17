'use client'

import { useState } from 'react'
import { recordResearch } from '@/lib/research'

interface ResearchRecorderProps {
  mode: string
  ask?: string
  spectralFrequency?: number
  spectralGap?: number
  confidence?: number
}

export default function ResearchRecorder({ mode, ask, spectralFrequency, spectralGap, confidence }: ResearchRecorderProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [resolved, setResolved] = useState<boolean | null>(null)
  const [quality, setQuality] = useState<1 | 2 | 3 | 4 | 5>(3)
  const [resolutionTime, setResolutionTime] = useState<number | null>(null)
  const [notes, setNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async () => {
    if (resolved === null) return

    try {
      await recordResearch({
        ask: ask || 'Not tracked',
        spectralFrequency: spectralFrequency || 0,
        spectralGap: spectralGap || 0,
        spectralConfidence: confidence || 0,
        suggestedMode: mode,
        enteredMode: mode,
        resolved,
        resolutionTime: resolutionTime || undefined,
        resolutionQuality: resolved ? quality : undefined,
        notes: notes || undefined,
      })
      setSubmitted(true)
      setTimeout(() => {
        setIsOpen(false)
        setResolved(null)
        setSubmitted(false)
      }, 1500)
    } catch (err) {
      console.error('Failed to record resolution:', err)
    }
  }

  return (
    <>
      {/* Button to open recorder */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            bottom: 40,
            right: 40,
            padding: '12px 16px',
            background: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            zIndex: 999,
          }}
        >
          Did this help?
        </button>
      )}

      {/* Recorder Modal */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: 40,
            right: 40,
            background: 'white',
            border: '1px solid #e5e5e0',
            borderRadius: 8,
            padding: 24,
            width: 320,
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
            zIndex: 1000,
          }}
        >
          <p style={{ fontSize: 14, fontWeight: 600, color: '#18181a', margin: '0 0 16px 0' }}>
            Help us understand clarity
          </p>

          {!submitted ? (
            <>
              {/* Resolution Question */}
              {resolved === null && (
                <div>
                  <p style={{ fontSize: 12, color: '#6b6b64', margin: '0 0 12px 0' }}>
                    Did this mode help you resolve your ask?
                  </p>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                    <button
                      onClick={() => setResolved(true)}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        background: '#22c55e',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setResolved(false)}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Not yet
                    </button>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      background: '#f4f4f1',
                      color: '#6b6b64',
                      border: 'none',
                      borderRadius: 4,
                      fontSize: 11,
                      cursor: 'pointer',
                    }}
                  >
                    Skip
                  </button>
                </div>
              )}

              {/* Resolution Quality */}
              {resolved && (
                <div>
                  <p style={{ fontSize: 12, color: '#6b6b64', margin: '0 0 12px 0' }}>
                    How clearly did you resolve it?
                  </p>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
                    {[1, 2, 3, 4, 5].map(q => (
                      <button
                        key={q}
                        onClick={() => setQuality(q as any)}
                        style={{
                          flex: 1,
                          padding: '8px 0',
                          background: quality === q ? '#2563eb' : '#e5e5e0',
                          color: quality === q ? 'white' : '#6b6b64',
                          border: 'none',
                          borderRadius: 3,
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {q}
                      </button>
                    ))}
                  </div>

                  <label style={{ display: 'block', fontSize: 11, color: '#6b6b64', marginBottom: 6 }}>
                    Minutes spent:
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={resolutionTime ? Math.floor(resolutionTime / 60) : ''}
                    onChange={e => setResolutionTime(e.target.value ? parseInt(e.target.value) * 60 : null)}
                    placeholder="e.g., 15"
                    style={{
                      width: '100%',
                      padding: '6px 8px',
                      border: '1px solid #e5e5e0',
                      borderRadius: 3,
                      fontSize: 12,
                      marginBottom: 12,
                      boxSizing: 'border-box',
                    }}
                  />

                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="What helped? What didn't?"
                    style={{
                      width: '100%',
                      minHeight: 60,
                      padding: '8px',
                      border: '1px solid #e5e5e0',
                      borderRadius: 3,
                      fontSize: 12,
                      fontFamily: 'inherit',
                      marginBottom: 12,
                      boxSizing: 'border-box',
                      resize: 'vertical',
                    }}
                  />

                  <button
                    onClick={handleSubmit}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      background: '#2563eb',
                      color: 'white',
                      border: 'none',
                      borderRadius: 4,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      marginBottom: 8,
                    }}
                  >
                    Submit
                  </button>
                  <button
                    onClick={() => {
                      setIsOpen(false)
                      setResolved(null)
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      background: '#f4f4f1',
                      color: '#6b6b64',
                      border: 'none',
                      borderRadius: 4,
                      fontSize: 11,
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )}

              {/* Not Resolved */}
              {resolved === false && (
                <div>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="What's blocking you? What would help?"
                    style={{
                      width: '100%',
                      minHeight: 60,
                      padding: '8px',
                      border: '1px solid #e5e5e0',
                      borderRadius: 3,
                      fontSize: 12,
                      fontFamily: 'inherit',
                      marginBottom: 12,
                      boxSizing: 'border-box',
                      resize: 'vertical',
                    }}
                  />

                  <button
                    onClick={handleSubmit}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      background: '#2563eb',
                      color: 'white',
                      border: 'none',
                      borderRadius: 4,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      marginBottom: 8,
                    }}
                  >
                    Submit
                  </button>
                  <button
                    onClick={() => {
                      setIsOpen(false)
                      setResolved(null)
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      background: '#f4f4f1',
                      color: '#6b6b64',
                      border: 'none',
                      borderRadius: 4,
                      fontSize: 11,
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </>
          ) : (
            <div style={{ textAlign: 'center', color: '#22c55e' }}>
              <p style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>Thank you 🙏</p>
              <p style={{ fontSize: 11, color: '#9a988f', margin: '8px 0 0 0' }}>
                Your data helps us understand clarity
              </p>
            </div>
          )}
        </div>
      )}
    </>
  )
}
