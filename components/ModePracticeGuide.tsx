'use client'

import React, { useState } from 'react'
import { MODE_PRACTICES, type ModePractice } from '@/lib/mode-practices'

interface ModePracticeGuideProps {
  modeId: string
  beforeFrequency: number
  onComplete?: (afterFrequency: number) => void
}

export default function ModePracticeGuide({
  modeId,
  beforeFrequency,
  onComplete,
}: ModePracticeGuideProps) {
  const mode = MODE_PRACTICES[modeId]
  if (!mode) return null

  const [stepIndex, setStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(mode.steps[0].duration)
  const [stageStartTime, setStageStartTime] = useState<number | null>(null)

  const currentStep = mode.steps[stepIndex]
  const progress = ((stepIndex) / mode.steps.length) * 100

  // Timer effect
  React.useEffect(() => {
    if (!isPlaying) return

    if (stageStartTime === null) {
      setStageStartTime(Date.now())
    }

    const elapsed = Math.floor((Date.now() - (stageStartTime || Date.now())) / 1000)
    const remaining = Math.max(0, currentStep.duration - elapsed)

    if (remaining === 0) {
      if (stepIndex < mode.steps.length - 1) {
        setStepIndex(stepIndex + 1)
        setStageStartTime(null)
        setTimeRemaining(mode.steps[stepIndex + 1].duration)
      } else {
        setIsPlaying(false)
        // Estimate post-practice frequency based on mode target
        const estimatedAfter = (mode.frequencyTarget[0] + mode.frequencyTarget[1]) / 2
        onComplete?.(estimatedAfter)
      }
    } else {
      setTimeRemaining(remaining)
    }
  }, [isPlaying, stageStartTime, stepIndex, currentStep, mode, onComplete])

  const minutes = Math.floor(timeRemaining / 60)
  const seconds = timeRemaining % 60

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #0f172a 0%, #1a2f4a 100%)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        padding: '40px 20px',
      }}
    >
      <div style={{ maxWidth: 700, width: '100%' }}>
        {/* Header */}
        <div style={{ marginBottom: 50, textAlign: 'center' }}>
          <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 12 }}>
            {mode.name} Practice
          </p>
          <h1 style={{ fontSize: 40, fontWeight: 300, margin: '0 0 16px 0', letterSpacing: '-0.03em' }}>
            {currentStep.name}
          </h1>
          <p style={{ fontSize: 14, color: '#cbd5e1', margin: 0 }}>
            {mode.description}
          </p>
        </div>

        {/* Instruction */}
        <div
          style={{
            background: '#1a2f4a',
            border: '1px solid #334155',
            padding: 32,
            borderRadius: 8,
            marginBottom: 40,
            minHeight: 120,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 18, lineHeight: 1.8, color: '#cbd5e1', margin: 0 }}>
              {currentStep.instruction}
            </p>
          </div>
        </div>

        {/* Cue */}
        <div
          style={{
            background: '#1a3a24',
            border: '1px solid #22c55e30',
            padding: 16,
            borderRadius: 6,
            marginBottom: 40,
            textAlign: 'center',
          }}
        >
          <p style={{ fontSize: 12, color: '#7da89e', textTransform: 'uppercase', marginBottom: 8, margin: 0 }}>
            Notice
          </p>
          <p style={{ fontSize: 14, color: '#22c55e', margin: 0, fontStyle: 'italic' }}>
            {currentStep.cue}
          </p>
        </div>

        {/* Timer */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <p style={{ fontSize: 48, fontWeight: 300, color: '#2563eb', margin: '0 0 8px 0' }}>
            {minutes}:{seconds.toString().padStart(2, '0')}
          </p>
          <p style={{ fontSize: 12, color: '#6b7280' }}>
            Step {stepIndex + 1} of {mode.steps.length}
          </p>
        </div>

        {/* Progress Bar */}
        <div
          style={{
            width: '100%',
            height: 4,
            background: '#334155',
            borderRadius: 2,
            overflow: 'hidden',
            marginBottom: 32,
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #2563eb 0%, #0ea5e9 100%)',
              transition: 'width 0.5s linear',
            }}
          />
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          {!isPlaying ? (
            <button
              onClick={() => setIsPlaying(true)}
              style={{
                padding: '14px 40px',
                background: '#2563eb',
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
          ) : (
            <>
              <button
                onClick={() => setIsPlaying(false)}
                style={{
                  padding: '14px 40px',
                  background: '#475569',
                  color: 'white',
                  border: 'none',
                  borderRadius: 6,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Pause
              </button>
              <button
                onClick={() => {
                  setIsPlaying(false)
                  setStepIndex(mode.steps.length - 1)
                }}
                style={{
                  padding: '14px 40px',
                  background: '#334155',
                  color: '#94a3b8',
                  border: 'none',
                  borderRadius: 6,
                  fontSize: 14,
                  cursor: 'pointer',
                }}
              >
                Skip to End
              </button>
            </>
          )}
        </div>

        {/* Info */}
        <div
          style={{
            marginTop: 50,
            paddingTop: 30,
            borderTop: '1px solid #334155',
            fontSize: 12,
            color: '#6b7280',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: '0 0 8px 0' }}>
            <strong>Frequency target:</strong> {mode.frequencyTarget[0]}–{mode.frequencyTarget[1]} Hz
          </p>
          <p style={{ margin: 0 }}>
            <strong>Total duration:</strong> {Math.floor(mode.duration / 60)} minutes
          </p>
        </div>
      </div>
    </div>
  )
}
