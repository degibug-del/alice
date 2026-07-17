'use client'

import { useState } from 'react'
import { analyzeText, type SpectralAnalysis } from '@/lib/spectral-client'
import { generateSuggestions, type SuggestionSet } from '@/lib/studio-suggestions'

interface AnalysisStep {
  iteration: number
  ask: string
  analysis: SpectralAnalysis | null
  coherence: number
}

export default function StudioPage() {
  const [ask, setAsk] = useState('')
  const [analysis, setAnalysis] = useState<SpectralAnalysis | null>(null)
  const [suggestions, setSuggestions] = useState<SuggestionSet | null>(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState<AnalysisStep[]>([])

  const handleAnalyze = async () => {
    if (!ask.trim()) return

    setLoading(true)
    try {
      const result = await analyzeText(ask)
      const coherence = Math.round((result.structure_clarity || 0) * 100)

      setAnalysis(result)

      const step: AnalysisStep = {
        iteration: history.length,
        ask,
        analysis: result,
        coherence,
      }
      setHistory([...history, step])

      // Generate suggestions (no API call - rule-based)
      if (coherence < 75) {
        const suggestionSet = generateSuggestions(
          ask,
          coherence,
          result.spectral_gap,
          result.frequency
        )
        setSuggestions(suggestionSet)
      } else {
        setSuggestions(null)
      }
    } catch (error) {
      console.error('Analysis failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApplySuggestion = (suggestion: string) => {
    setAsk(suggestion)
    setSuggestions(null)
    // User reviews before analyzing
  }

  const coherence = analysis ? Math.round((analysis.structure_clarity || 0) * 100) : null
  const coherenceColor =
    coherence === null
      ? '#9a988f'
      : coherence >= 75
        ? '#22c55e'
        : coherence >= 50
          ? '#f59e0b'
          : '#ef4444'

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 20px' }}>
      {/* Header */}
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 600, color: '#18181a', marginBottom: 8 }}>
          Studio 2.0
        </h1>
        <p style={{ fontSize: 14, color: '#6b6b64', lineHeight: 1.6 }}>
          Refine your ask iteratively. Studio analyzes coherence and suggests improvements until
          your ask is crystal clear.
        </p>
      </div>

      {/* Main input section */}
      <div
        style={{
          background: 'white',
          border: '1px solid #e5e5e0',
          borderRadius: 8,
          padding: 24,
          marginBottom: 32,
        }}
      >
        <textarea
          value={ask}
          onChange={(e) => setAsk(e.target.value)}
          placeholder="What are you asking? What do you want to accomplish?"
          style={{
            width: '100%',
            minHeight: 120,
            padding: 16,
            border: '1px solid #e5e5e0',
            borderRadius: 6,
            fontFamily: 'inherit',
            fontSize: 16,
            color: '#18181a',
            resize: 'vertical',
            marginBottom: 16,
          }}
        />

        <button
          onClick={handleAnalyze}
          disabled={loading || !ask.trim()}
          style={{
            padding: '12px 24px',
            background: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            fontSize: 14,
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? 'Analyzing...' : 'Analyze Coherence'}
        </button>
      </div>

      {/* Analysis results */}
      {analysis && (
        <div
          style={{
            background: '#fafaf8',
            border: `2px solid ${coherenceColor}`,
            borderRadius: 8,
            padding: 24,
            marginBottom: 32,
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
            {/* Coherence */}
            <div>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: coherenceColor,
                  marginBottom: 4,
                }}
              >
                {coherence}%
              </div>
              <div style={{ fontSize: 12, color: '#6b6b64' }}>Coherence</div>
            </div>

            {/* λ₁ */}
            <div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#2563eb', marginBottom: 4 }}>
                {(analysis.eigenvalues?.[0] || 0).toFixed(2)}
              </div>
              <div style={{ fontSize: 12, color: '#6b6b64' }}>λ₁</div>
            </div>

            {/* Spectral gap */}
            <div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#7c3aed', marginBottom: 4 }}>
                {(analysis.spectral_gap || 0).toFixed(2)}
              </div>
              <div style={{ fontSize: 12, color: '#6b6b64' }}>Gap</div>
            </div>

            {/* Frequency */}
            <div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#0891b2', marginBottom: 4 }}>
                {(analysis.frequency || 0).toFixed(1)}
              </div>
              <div style={{ fontSize: 12, color: '#6b6b64' }}>Frequency</div>
            </div>
          </div>

          {/* Status message */}
          <div
            style={{
              marginTop: 20,
              paddingTop: 20,
              borderTop: '1px solid #e5e5e0',
              fontSize: 14,
              color: '#6b6b64',
            }}
          >
            {coherence !== null && coherence >= 75 ? (
              <span style={{ color: '#22c55e', fontWeight: 600 }}>
                ✓ Excellent clarity. Your ask is well-structured and ready.
              </span>
            ) : coherence !== null && coherence >= 50 ? (
              <span style={{ color: '#f59e0b', fontWeight: 600 }}>
                ~ Fair clarity. Consider the suggestions to improve further.
              </span>
            ) : coherence !== null ? (
              <span style={{ color: '#ef4444', fontWeight: 600 }}>
                ⚠ Low clarity. Studio can help refine this ask.
              </span>
            ) : null}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {suggestions && (
        <div
          style={{
            background: 'white',
            border: '1px solid #e5e5e0',
            borderRadius: 8,
            padding: 24,
            marginBottom: 32,
          }}
        >
          <h3 style={{ fontSize: 16, fontWeight: 600, color: '#18181a', marginBottom: 12 }}>
            Studio Suggestions
          </h3>

          <p style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6, marginBottom: 20 }}>
            <strong>Why:</strong> {suggestions.reasoning}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {suggestions.suggestions.map((suggestion, idx) => (
              <div
                key={idx}
                style={{
                  background: '#fafaf8',
                  border: '1px solid #e5e5e0',
                  borderRadius: 6,
                  padding: 16,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#2563eb'
                  e.currentTarget.style.background = '#eff6ff'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e5e5e0'
                  e.currentTarget.style.background = '#fafaf8'
                }}
              >
                <p style={{ fontSize: 14, color: '#18181a', lineHeight: 1.5, marginBottom: 12 }}>
                  {suggestion}
                </p>
                <button
                  onClick={() => handleApplySuggestion(suggestion)}
                  style={{
                    padding: '8px 16px',
                    background: '#2563eb',
                    color: 'white',
                    border: 'none',
                    borderRadius: 4,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Use this version
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History/trajectory */}
      {history.length > 1 && (
        <div
          style={{
            background: 'white',
            border: '1px solid #e5e5e0',
            borderRadius: 8,
            padding: 24,
          }}
        >
          <h3 style={{ fontSize: 16, fontWeight: 600, color: '#18181a', marginBottom: 16 }}>
            Refinement History
          </h3>

          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            {history.map((step, idx) => (
              <div key={idx} style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    background:
                      step.coherence >= 75
                        ? '#dcfce7'
                        : step.coherence >= 50
                          ? '#fef3c7'
                          : '#fee2e2',
                    border: `2px solid ${
                      step.coherence >= 75
                        ? '#22c55e'
                        : step.coherence >= 50
                          ? '#f59e0b'
                          : '#ef4444'
                    }`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#18181a',
                    marginBottom: 8,
                  }}
                >
                  {step.coherence}
                </div>
                <div style={{ fontSize: 11, color: '#6b6b64' }}>v{step.iteration + 1}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 16, fontSize: 13, color: '#6b6b64', lineHeight: 1.5 }}>
            Total improvement: <strong>{coherence ? coherence - history[0].coherence : 0}%</strong>
          </div>
        </div>
      )}
    </div>
  )
}
