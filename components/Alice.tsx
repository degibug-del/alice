'use client'

import { useState } from 'react'
import Link from 'next/link'
import { routeAsk, modeGuide, type Mode, type AskAnalysis } from '@/lib/alice'
import { recordResearch } from '@/lib/research'

export default function Alice() {
  const [ask, setAsk] = useState('')
  const [analysis, setAnalysis] = useState<AskAnalysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recording, setRecording] = useState(false)
  const [enteredMode, setEnteredMode] = useState<Mode | null>(null)

  const handleAsk = async () => {
    if (!ask.trim()) return

    setLoading(true)
    setError(null)

    try {
      const result = await routeAsk(ask)
      setAnalysis(result)
    } catch (err) {
      setError('Unable to analyze your ask. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleAsk()
    }
  }

  const mode = analysis ? modeGuide[analysis.suggestedMode] : null
  const modeColorMap: Record<Mode, string> = {
    ground: '#1e3a8a',
    know: '#2563eb',
    see: '#06b6d4',
    flow: '#14b8a6',
    grow: '#22c55e',
    ignite: '#84cc16',
    learn: '#eab308',
    connect: '#f59e0b',
    transform: '#ea8c55',
    integrate: '#ef4444',
    receive: '#ec4899',
    reflect: '#db2777',
  }
  const modeColor = analysis ? modeColorMap[analysis.suggestedMode] : '#2563eb'

  return (
    <div style={{ background: 'white', padding: 40, borderRadius: 8, border: '1px solid #e5e5e0' }}>
      <h2 style={{ fontSize: 18, fontWeight: 600, color: '#18181a', marginBottom: 24 }}>
        Ask Alice
      </h2>

      <p style={{ fontSize: 14, color: '#6b6b64', lineHeight: 1.6, marginBottom: 24 }}>
        Alice listens to your ask, measures its clarity, and routes you to the mode that helps most.
      </p>

      {/* Input */}
      <div style={{ marginBottom: 24 }}>
        <textarea
          value={ask}
          onChange={(e) => setAsk(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="What are you asking? What do you need?"
          style={{
            width: '100%',
            minHeight: 100,
            padding: 12,
            border: '1px solid #e5e5e0',
            borderRadius: 6,
            fontFamily: 'inherit',
            fontSize: 14,
            color: '#18181a',
            resize: 'vertical',
          }}
        />
        <p style={{ fontSize: 11, color: '#9a988f', marginTop: 8, margin: 0 }}>
          Ctrl+Enter to ask
        </p>
      </div>

      {/* Ask Button */}
      <button
        onClick={handleAsk}
        disabled={loading || !ask.trim()}
        style={{
          padding: '12px 24px',
          background: '#2563eb',
          color: 'white',
          border: 'none',
          borderRadius: 6,
          fontSize: 14,
          fontWeight: 600,
          cursor: loading || !ask.trim() ? 'not-allowed' : 'pointer',
          opacity: loading || !ask.trim() ? 0.6 : 1,
          marginBottom: 24,
        }}
      >
        {loading ? 'Listening...' : 'Ask Alice'}
      </button>

      {error && (
        <div style={{ color: '#ef4444', fontSize: 14, marginBottom: 24 }}>
          {error}
        </div>
      )}

      {/* Response */}
      {analysis && (
        <div style={{ background: `${modeColor}08`, padding: 24, borderRadius: 6, border: `1px solid ${modeColor}20` }}>
          {/* Spectral Analysis */}
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 12, color: '#9a988f', textTransform: 'uppercase', marginBottom: 8, margin: '0 0 8px 0' }}>
              Clarity Reading
            </p>
            <p style={{ fontSize: 24, fontWeight: 600, color: modeColor, margin: 0 }}>
              {analysis.spectral.frequency.toFixed(1)} Hz
            </p>
            <p style={{ fontSize: 11, color: '#6b6b64', marginTop: 4, margin: '4px 0 0 0' }}>
              Spectral Gap: {analysis.spectral.spectral_gap.toFixed(2)} · Confidence: {(analysis.confidence * 100).toFixed(0)}%
            </p>
          </div>

          {/* Reasoning */}
          <div style={{ borderTop: `1px solid ${modeColor}20`, paddingTop: 16, marginBottom: 20 }}>
            <p style={{ fontSize: 14, color: '#18181a', fontWeight: 600, margin: '0 0 8px 0' }}>
              {analysis.reasoning}
            </p>
          </div>

          {/* Suggested Mode */}
          <div style={{ background: modeColor, color: 'white', padding: 16, borderRadius: 6, marginBottom: 20 }}>
            <p style={{ fontSize: 11, textTransform: 'uppercase', fontWeight: 600, margin: '0 0 8px 0' }}>
              Suggested Mode
            </p>
            <h3 style={{ fontSize: 18, fontWeight: 600, margin: '0 0 8px 0' }}>
              {mode?.name}
            </h3>
            <p style={{ fontSize: 13, lineHeight: 1.6, margin: '0 0 12px 0' }}>
              {mode?.description}
            </p>
            <p style={{ fontSize: 12, fontStyle: 'italic', margin: 0 }}>
              {mode?.action}
            </p>

            {/* Link to Mode */}
            <button
              onClick={async () => {
                setEnteredMode(analysis.suggestedMode)
                // Store analysis in sessionStorage for mode router
                sessionStorage.setItem('lastAnalysis', JSON.stringify(analysis.spectral))
                sessionStorage.setItem('lastAsk', ask)

                // Record initial research data
                try {
                  await recordResearch({
                    ask: ask,
                    spectralFrequency: analysis.spectral.frequency,
                    spectralGap: analysis.spectral.spectral_gap,
                    spectralConfidence: analysis.confidence,
                    suggestedMode: analysis.suggestedMode,
                    enteredMode: analysis.suggestedMode,
                    resolved: false,
                  })
                } catch (err) {
                  console.error('Failed to record research data:', err)
                }

                // Navigate to mode router (which lets user pick mode + see reasoning)
                window.location.href = `/alice-result`
              }}
              style={{
                display: 'inline-block',
                marginTop: 12,
                padding: '8px 16px',
                background: 'white',
                color: modeColor,
                border: 'none',
                borderRadius: 4,
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Choose Mode →
            </button>
          </div>

          {/* Alternatives */}
          {analysis.alternativeModes.length > 0 && (
            <div>
              <p style={{ fontSize: 11, color: '#9a988f', textTransform: 'uppercase', marginBottom: 8, margin: '0 0 8px 0' }}>
                Other Paths
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {analysis.alternativeModes.map((altMode: Mode) => (
                  <Link
                    key={altMode}
                    href={`/modes/${altMode}`}
                    style={{
                      padding: '6px 12px',
                      background: `${modeColor}20`,
                      color: '#18181a',
                      textDecoration: 'none',
                      borderRadius: 4,
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  >
                    {modeGuide[altMode].name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
