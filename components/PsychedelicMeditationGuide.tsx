'use client'

import { useState, useEffect } from 'react'
import { type MeditationProtocol } from '@/lib/psychedelic-protocols'

interface PsychedelicMeditationGuideProps {
  protocol: MeditationProtocol
  beforeFrequency: number
  onComplete?: (afterFrequency: number, delta: number) => void
}

export default function PsychedelicMeditationGuide({
  protocol,
  beforeFrequency,
  onComplete,
}: PsychedelicMeditationGuideProps) {
  const [stageIndex, setStageIndex] = useState(0)
  const [lineIndex, setLineIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(protocol.duration)
  const [intensity, setIntensity] = useState(0)

  const currentStage = protocol.stages[stageIndex]

  // Auto-advance through guidance lines
  useEffect(() => {
    if (!isPlaying || !currentStage) return

    const lineDelay = Math.max(2000, (currentStage.guidance[lineIndex]?.length || 20) * 50)

    const timer = setTimeout(() => {
      if (lineIndex < currentStage.guidance.length - 1) {
        setLineIndex(lineIndex + 1)
        // Gradually increase intensity through stage
        setIntensity(Math.min(1, (lineIndex + 1) / currentStage.guidance.length * currentStage.intensity))
      } else if (stageIndex < protocol.stages.length - 1) {
        setStageIndex(stageIndex + 1)
        setLineIndex(0)
        setIntensity(0)
      } else {
        setIsPlaying(false)
        onComplete?.(beforeFrequency + 1.5, 1.5) // Estimated post-meditation frequency
      }
    }, lineDelay)

    return () => clearTimeout(timer)
  }, [isPlaying, stageIndex, lineIndex, currentStage, beforeFrequency, onComplete])

  // Count down time
  useEffect(() => {
    if (!isPlaying) return

    const timer = setInterval(() => {
      setTimeRemaining(prev => Math.max(0, prev - 1))
    }, 1000)

    return () => clearInterval(timer)
  }, [isPlaying])

  const minutes = Math.floor(timeRemaining / 60)
  const seconds = timeRemaining % 60
  const progress = ((protocol.duration - timeRemaining) / protocol.duration) * 100

  // Opacity based on intensity
  const lineOpacity = 0.3 + intensity * 0.7

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #0f172a 0%, #1a1f2e 50%, #0f172a 100%)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontFamily: 'inherit',
        padding: '40px 20px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Intensity glow background */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `radial-gradient(circle, rgba(37, 99, 235, ${intensity * 0.15}) 0%, transparent 70%)`,
          pointerEvents: 'none',
          transition: 'background 0.5s ease',
        }}
      />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 700, textAlign: 'center' }}>
        {/* Header */}
        <div style={{ marginBottom: 60 }}>
          <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 16 }}>
            {currentStage?.name}
          </p>
          <h1 style={{ fontSize: 32, fontWeight: 300, margin: '0 0 20px 0', letterSpacing: '-0.02em' }}>
            {protocol.name}
          </h1>
        </div>

        {/* Guidance Text (main content) */}
        <div
          style={{
            fontSize: 20,
            lineHeight: 1.8,
            fontWeight: 300,
            color: '#cbd5e1',
            marginBottom: 60,
            minHeight: 120,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.8s ease',
            opacity: lineOpacity,
            letterSpacing: '0.02em',
          }}
        >
          <div>
            {currentStage?.guidance[lineIndex] && (
              <p style={{ margin: 0, fontStyle: 'italic' }}>"{currentStage.guidance[lineIndex]}"</p>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ marginBottom: 40 }}>
          <div
            style={{
              width: '100%',
              height: 2,
              background: '#334155',
              borderRadius: 1,
              overflow: 'hidden',
              marginBottom: 16,
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                background: `linear-gradient(90deg, #2563eb ${intensity * 100}%, #0ea5e9)`,
                transition: 'width 0.5s linear',
              }}
            />
          </div>

          <p style={{ fontSize: 12, color: '#94a3b8', margin: 0 }}>
            {minutes}:{seconds.toString().padStart(2, '0')} remaining
          </p>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
          {!isPlaying ? (
            <button
              onClick={() => setIsPlaying(true)}
              style={{
                padding: '12px 32px',
                background: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Begin Meditation
            </button>
          ) : (
            <>
              <button
                onClick={() => setIsPlaying(false)}
                style={{
                  padding: '12px 32px',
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
                  setStageIndex(protocol.stages.length - 1)
                  setLineIndex(0)
                  setTimeRemaining(300) // Jump to last stage
                }}
                style={{
                  padding: '12px 32px',
                  background: '#334155',
                  color: '#94a3b8',
                  border: 'none',
                  borderRadius: 6,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Skip to Integration
              </button>
            </>
          )}
        </div>

        {/* Stage info */}
        <div
          style={{
            marginTop: 40,
            paddingTop: 40,
            borderTop: '1px solid #334155',
            fontSize: 11,
            color: '#6b7280',
          }}
        >
          <p style={{ margin: '0 0 8px 0' }}>
            Stage {stageIndex + 1} of {protocol.stages.length}
          </p>
          <p style={{ margin: 0 }}>
            Intensity: {Math.round(intensity * 100)}%
          </p>
        </div>
      </div>
    </div>
  )
}
