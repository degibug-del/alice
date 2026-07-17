'use client'

import { useEffect, useState } from 'react'
import ModePracticeGuide from '@/components/ModePracticeGuide'
import IntegrationCheckpoint from '@/components/IntegrationCheckpoint'
import { MODE_PRACTICES } from '@/lib/mode-practices'

export default function ModeDetailPage({ params }: { params: { modeId: string } }) {
  const mode = MODE_PRACTICES[params.modeId]
  const [stage, setStage] = useState<'practice' | 'checkpoint'>('practice')
  const [beforeFrequency, setBeforeFrequency] = useState(8)
  const [afterFrequency, setAfterFrequency] = useState(8)

  // Read beforeFrequency from sessionStorage if available
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('beforeFrequency')
      if (stored) {
        const freq = parseFloat(stored)
        if (!isNaN(freq)) {
          setBeforeFrequency(freq)
        }
      }
    }
  }, [])

  if (!mode) {
    return (
      <div
        style={{
          background: '#0f172a',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#cbd5e1',
          fontSize: 16,
        }}
      >
        Mode not found
      </div>
    )
  }

  if (stage === 'practice') {
    return (
      <ModePracticeGuide
        modeId={params.modeId}
        beforeFrequency={beforeFrequency}
        onComplete={after => {
          setAfterFrequency(after)
          setStage('checkpoint')
        }}
      />
    )
  }

  return (
    <IntegrationCheckpoint
      modeId={params.modeId}
      modeName={mode.name}
      beforeFrequency={beforeFrequency}
      afterFrequency={afterFrequency}
    />
  )
}
