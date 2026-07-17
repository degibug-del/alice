'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import AliceModeRouter from '@/components/AliceModeRouter'
import CoherenceFeedback from '@/components/CoherenceFeedback'
import type { SpectralAnalysis } from '@/lib/spectral-client'

export const dynamic = 'force-dynamic'

export default function AliceResultPage() {
  const searchParams = useSearchParams()
  const [analysis, setAnalysis] = useState<SpectralAnalysis | null>(null)
  const [ask, setAsk] = useState<string | null>(null)

  useEffect(() => {
    // Get analysis from sessionStorage (passed from Alice)
    const storedAnalysis = sessionStorage.getItem('lastAnalysis')
    const storedAsk = sessionStorage.getItem('lastAsk')

    if (storedAnalysis && storedAsk) {
      try {
        setAnalysis(JSON.parse(storedAnalysis))
        setAsk(storedAsk)
      } catch (err) {
        console.error('Failed to parse analysis:', err)
      }
    }
  }, [])

  if (!analysis || !ask) {
    return (
      <div
        style={{
          background: '#0f172a',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#cbd5e1',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 16 }}>Loading analysis...</p>
          <p style={{ fontSize: 12, color: '#6b7280', marginTop: 12 }}>
            Or <a href="/alice" style={{ color: '#2563eb' }}>return to Alice</a>
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      <AliceModeRouter analysis={analysis} ask={ask} />
      {analysis && ask && (
        <div style={{ maxWidth: 800, margin: '0 auto', paddingBottom: 40 }}>
          <CoherenceFeedback
            ask={ask}
            predictedCoherence={Math.round(analysis.structure_clarity * 100)}
            lambda1={analysis.eigenvalues?.[0] || 2.5}
            spectralGap={analysis.spectral_gap}
          />
        </div>
      )}
    </>
  )
}
