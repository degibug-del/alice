'use client'

import { useState } from 'react'
import { analyzeText, interpretFrequency, interpretInnerFrequency, interpretOuterFrequency, interpretVelocity, interpretAcceleration, interpretJerk, interpretSnap, frequencyBand, type SpectralAnalysis } from '@/lib/spectral-client'
import { generateClarityReframing, type DerivativeState } from '@/lib/clarity-generation'

interface SpectralAnalyzerProps {
  color?: string
  placeholder?: string
}

export default function SpectralAnalyzer({ color = '#2563eb', placeholder = 'Enter text to measure clarity...' }: SpectralAnalyzerProps) {
  const [text, setText] = useState('')
  const [result, setResult] = useState<SpectralAnalysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reframing, setReframing] = useState<string | null>(null)
  const [reframingLoading, setReframingLoading] = useState(false)

  const handleAnalyze = async () => {
    if (!text.trim()) return

    setLoading(true)
    setError(null)

    try {
      const analysis = await analyzeText(text)
      setResult(analysis)
    } catch (err) {
      setError('Analysis failed. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleAnalyze()
    }
  }

  const shouldOfferReframing = result && (
    (result.frequency_velocity !== undefined && result.frequency_velocity < -0.1) ||
    (result.frequency_acceleration !== undefined && result.frequency_acceleration < 0) ||
    (result.frequency < 6.5)
  )

  const handleReframe = async () => {
    if (!result) return

    setReframingLoading(true)
    try {
      const state: DerivativeState = {
        frequency: result.frequency,
        velocity: result.frequency_velocity || 0,
        acceleration: result.frequency_acceleration || 0,
        jerk: result.frequency_jerk || 0,
        snap: result.frequency_snap || 0,
      }
      const improved = await generateClarityReframing(text, state)
      if (improved) {
        setReframing(improved)
        setText(improved)
      }
    } catch (err) {
      console.error('Reframing failed:', err)
    } finally {
      setReframingLoading(false)
    }
  }

  return (
    <div style={{ background: 'white', padding: 40, borderRadius: 8, border: `1px solid ${color}30`, marginBottom: 40 }}>
      <h2 style={{ fontSize: 18, fontWeight: 600, color: '#18181a', marginBottom: 24 }}>
        Spectral Grammar — Language Clarity
      </h2>

      {/* Input */}
      <div style={{ marginBottom: 24 }}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          style={{
            width: '100%',
            minHeight: 100,
            padding: 12,
            border: `1px solid ${color}40`,
            borderRadius: 6,
            fontFamily: 'inherit',
            fontSize: 14,
            color: '#18181a',
            resize: 'vertical',
          }}
        />
        <p style={{ fontSize: 11, color: '#9a988f', marginTop: 8, margin: 0 }}>
          Ctrl+Enter to analyze
        </p>
      </div>

      {/* Analyze Button */}
      <button
        onClick={handleAnalyze}
        disabled={loading || !text.trim()}
        style={{
          padding: '12px 24px',
          background: color,
          color: 'white',
          border: 'none',
          borderRadius: 6,
          fontSize: 14,
          fontWeight: 600,
          cursor: loading || !text.trim() ? 'not-allowed' : 'pointer',
          opacity: loading || !text.trim() ? 0.6 : 1,
          marginBottom: 24,
        }}
      >
        {loading ? 'Analyzing...' : 'Analyze Clarity'}
      </button>

      {error && (
        <div style={{ color: '#ef4444', fontSize: 14, marginBottom: 24 }}>
          {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div style={{ background: `${color}08`, padding: 24, borderRadius: 6, border: `1px solid ${color}20` }}>
          {/* Main Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 20, marginBottom: 24 }}>
            <div>
              <p style={{ fontSize: 11, color: '#9a988f', textTransform: 'uppercase', marginBottom: 4, margin: '0 0 8px 0' }}>Frequency</p>
              <p style={{ fontSize: 24, fontWeight: 600, color, margin: 0 }}>
                {result.frequency.toFixed(1)} Hz
              </p>
              <p style={{ fontSize: 11, color: '#6b6b64', marginTop: 4, margin: '4px 0 0 0' }}>
                {frequencyBand(result.frequency)}
              </p>
            </div>

            <div>
              <p style={{ fontSize: 11, color: '#9a988f', textTransform: 'uppercase', marginBottom: 4, margin: '0 0 8px 0' }}>Spectral Gap</p>
              <p style={{ fontSize: 24, fontWeight: 600, color, margin: 0 }}>
                {result.spectral_gap.toFixed(2)}
              </p>
              <p style={{ fontSize: 11, color: '#6b6b64', marginTop: 4, margin: '4px 0 0 0' }}>
                Structure measure
              </p>
            </div>

            <div>
              <p style={{ fontSize: 11, color: '#9a988f', textTransform: 'uppercase', marginBottom: 4, margin: '0 0 8px 0' }}>Confidence</p>
              <p style={{ fontSize: 24, fontWeight: 600, color, margin: 0 }}>
                {(result.confidence * 100).toFixed(0)}%
              </p>
              <p style={{ fontSize: 11, color: '#6b6b64', marginTop: 4, margin: '4px 0 0 0' }}>
                Analysis certainty
              </p>
            </div>

            {result.inner_sine_frequency && (
              <div>
                <p style={{ fontSize: 11, color: '#9a988f', textTransform: 'uppercase', marginBottom: 4, margin: '0 0 8px 0' }}>Inner Frequency</p>
                <p style={{ fontSize: 24, fontWeight: 600, color, margin: 0 }}>
                  {result.inner_sine_frequency.toFixed(1)} Hz
                </p>
                <p style={{ fontSize: 11, color: '#6b6b64', marginTop: 4, margin: '4px 0 0 0' }}>
                  {interpretInnerFrequency(result.inner_sine_frequency)}
                </p>
              </div>
            )}

            {result.outer_sine_frequency && (
              <div>
                <p style={{ fontSize: 11, color: '#9a988f', textTransform: 'uppercase', marginBottom: 4, margin: '0 0 8px 0' }}>Outer Frequency</p>
                <p style={{ fontSize: 24, fontWeight: 600, color, margin: 0 }}>
                  {result.outer_sine_frequency.toFixed(1)} Hz
                </p>
                <p style={{ fontSize: 11, color: '#6b6b64', marginTop: 4, margin: '4px 0 0 0' }}>
                  {interpretOuterFrequency(result.outer_sine_frequency)}
                </p>
              </div>
            )}
          </div>

          {/* Derivatives */}
          {(result.frequency_velocity !== undefined || result.frequency_acceleration !== undefined || result.frequency_jerk !== undefined || result.frequency_snap !== undefined) && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16, marginBottom: 24 }}>
              {result.frequency_velocity !== undefined && (
                <div style={{ background: result.frequency_velocity > 0.1 ? '#22c55e20' : result.frequency_velocity < -0.1 ? '#ef444420' : '#94a3b820', padding: 12, borderRadius: 6 }}>
                  <p style={{ fontSize: 10, color: '#9a988f', textTransform: 'uppercase', marginBottom: 4, margin: '0 0 6px 0' }}>Velocity (∂f/∂t)</p>
                  <p style={{ fontSize: 16, fontWeight: 600, color: result.frequency_velocity > 0.1 ? '#22c55e' : result.frequency_velocity < -0.1 ? '#ef4444' : '#6b6b64', margin: 0 }}>
                    {result.frequency_velocity.toFixed(2)}
                  </p>
                  <p style={{ fontSize: 10, color: '#6b6b64', marginTop: 4, margin: '4px 0 0 0' }}>
                    {interpretVelocity(result.frequency_velocity)}
                  </p>
                </div>
              )}

              {result.frequency_acceleration !== undefined && (
                <div style={{ background: result.frequency_acceleration > 0.1 ? '#2563eb20' : result.frequency_acceleration < -0.1 ? '#f59e0b20' : '#94a3b820', padding: 12, borderRadius: 6 }}>
                  <p style={{ fontSize: 10, color: '#9a988f', textTransform: 'uppercase', marginBottom: 4, margin: '0 0 6px 0' }}>Acceleration (∂²f/∂t²)</p>
                  <p style={{ fontSize: 16, fontWeight: 600, color: result.frequency_acceleration > 0.1 ? '#2563eb' : result.frequency_acceleration < -0.1 ? '#f59e0b' : '#6b6b64', margin: 0 }}>
                    {result.frequency_acceleration.toFixed(3)}
                  </p>
                  <p style={{ fontSize: 10, color: '#6b6b64', marginTop: 4, margin: '4px 0 0 0' }}>
                    {interpretAcceleration(result.frequency_acceleration)}
                  </p>
                </div>
              )}

              {result.frequency_jerk !== undefined && (
                <div style={{ background: result.frequency_jerk > 0.1 ? '#06b6d420' : result.frequency_jerk < -0.1 ? '#ec489920' : '#94a3b820', padding: 12, borderRadius: 6 }}>
                  <p style={{ fontSize: 10, color: '#9a988f', textTransform: 'uppercase', marginBottom: 4, margin: '0 0 6px 0' }}>Jerk (∂³f/∂t³)</p>
                  <p style={{ fontSize: 16, fontWeight: 600, color: result.frequency_jerk > 0.1 ? '#06b6d4' : result.frequency_jerk < -0.1 ? '#ec4899' : '#6b6b64', margin: 0 }}>
                    {result.frequency_jerk.toFixed(3)}
                  </p>
                  <p style={{ fontSize: 10, color: '#6b6b64', marginTop: 4, margin: '4px 0 0 0' }}>
                    {interpretJerk(result.frequency_jerk)}
                  </p>
                </div>
              )}

              {result.frequency_snap !== undefined && (
                <div style={{ background: result.frequency_snap > 0.1 ? '#a855f720' : result.frequency_snap < -0.1 ? '#14b8a620' : '#94a3b820', padding: 12, borderRadius: 6 }}>
                  <p style={{ fontSize: 10, color: '#9a988f', textTransform: 'uppercase', marginBottom: 4, margin: '0 0 6px 0' }}>Snap (∂⁴f/∂t⁴)</p>
                  <p style={{ fontSize: 16, fontWeight: 600, color: result.frequency_snap > 0.1 ? '#a855f7' : result.frequency_snap < -0.1 ? '#14b8a6' : '#6b6b64', margin: 0 }}>
                    {result.frequency_snap.toFixed(4)}
                  </p>
                  <p style={{ fontSize: 10, color: '#6b6b64', marginTop: 4, margin: '4px 0 0 0' }}>
                    {interpretSnap(result.frequency_snap)}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Reframing Option */}
          {shouldOfferReframing && (
            <div style={{ background: '#2563eb10', border: '1px solid #2563eb30', padding: 16, borderRadius: 6, marginBottom: 24 }}>
              <p style={{ fontSize: 12, color: '#18181a', fontWeight: 600, margin: '0 0 12px 0' }}>
                ✨ Your ask is diverging or unclear. Get a coherent reframing?
              </p>
              <button
                onClick={handleReframe}
                disabled={reframingLoading}
                style={{
                  padding: '8px 16px',
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: 4,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: reframingLoading ? 'not-allowed' : 'pointer',
                  opacity: reframingLoading ? 0.6 : 1,
                }}
              >
                {reframingLoading ? 'Generating...' : 'Reframe for Clarity'}
              </button>
            </div>
          )}

          {reframing && (
            <div style={{ background: '#22c55e10', border: '1px solid #22c55e30', padding: 16, borderRadius: 6, marginBottom: 24 }}>
              <p style={{ fontSize: 12, color: '#18181a', fontWeight: 600, margin: '0 0 8px 0' }}>
                ✓ Reframed ask (more coherent & productive):
              </p>
              <p style={{ fontSize: 13, color: '#18181a', fontStyle: 'italic', margin: 0 }}>
                "{reframing}"
              </p>
            </div>
          )}

          {/* Interpretation */}
          <div style={{ borderTop: `1px solid ${color}20`, paddingTop: 16 }}>
            <p style={{ fontSize: 14, color: '#18181a', fontWeight: 600, margin: '0 0 8px 0' }}>
              {interpretFrequency(result.frequency)}
            </p>
            <p style={{ fontSize: 12, color: '#6b6b64', lineHeight: 1.6, margin: 0 }}>
              The text exhibits {result.structure_clarity > 0.8 ? 'strong' : result.structure_clarity > 0.6 ? 'moderate' : 'weak'} structural coherence with a spectral gap of {result.spectral_gap.toFixed(2)}, indicating{' '}
              {result.frequency > 9 ? 'highly organized' : result.frequency > 7 ? 'well-organized' : result.frequency > 5 ? 'moderately organized' : 'loosely organized'} language.
            </p>
          </div>

          {/* Eigenvalues */}
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${color}20`, fontSize: 11 }}>
            <p style={{ color: '#9a988f', textTransform: 'uppercase', marginBottom: 8, margin: '0 0 8px 0' }}>Eigenvalues</p>
            <div style={{ display: 'flex', gap: 8 }}>
              {result.eigenvalues.slice(0, 3).map((ev, i) => (
                <span key={i} style={{ background: `${color}20`, padding: '4px 8px', borderRadius: 4, fontFamily: 'monospace' }}>
                  λ{i + 1}: {ev.toFixed(2)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
