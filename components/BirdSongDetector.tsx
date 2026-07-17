'use client'

import { useState, useEffect, useRef } from 'react'

interface DetectionResult {
  detected: boolean
  confidence: number
  frequency: number
  timestamp: number
  birdType?: string
}

export default function BirdSongDetector() {
  const [isListening, setIsListening] = useState(false)
  const [detections, setDetections] = useState<DetectionResult[]>([])
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState('')
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number | null>(null)

  // Bird song frequency ranges (Hz)
  const BIRD_RANGES = {
    sparrow: { min: 3000, max: 8000 },
    cardinal: { min: 1500, max: 4000 },
    chickadee: { min: 2000, max: 7000 },
    robin: { min: 2000, max: 6000 },
    wren: { min: 4000, max: 9000 },
  }

  // Identify bird type from frequency
  const identifyBird = (frequency: number): string | undefined => {
    for (const [bird, range] of Object.entries(BIRD_RANGES)) {
      if (frequency >= range.min && frequency <= range.max) {
        return bird
      }
    }
    return undefined
  }

  // Detect bird song from audio analysis
  const detectBirdSong = (dataArray: Uint8Array, frequency: number): boolean => {
    // Bird songs typically:
    // 1. Have energy in mid-to-high frequencies (2-9 kHz)
    // 2. Show rhythmic patterns (peaks and valleys)
    // 3. Have moderate energy (not too quiet, not too loud)

    // Get energy in bird frequency range
    const midFreqBins = dataArray.slice(Math.floor(dataArray.length * 0.15), Math.floor(dataArray.length * 0.7))
    const midEnergy = midFreqBins.reduce((a, b) => a + b) / midFreqBins.length

    // Get energy distribution (look for peaks)
    let peaks = 0
    for (let i = 1; i < midFreqBins.length - 1; i++) {
      if (midFreqBins[i] > midFreqBins[i - 1] && midFreqBins[i] > midFreqBins[i + 1]) {
        peaks++
      }
    }

    // High energy in bird range + rhythmic patterns
    const hasHighMidEnergy = midEnergy > 60
    const hasRhythmicPattern = peaks > midFreqBins.length * 0.15

    return hasHighMidEnergy && hasRhythmicPattern
  }

  // Generate response tone
  const playResponseTone = (birdType: string) => {
    if (!audioContextRef.current) return

    const ctx = audioContextRef.current
    const now = ctx.currentTime

    // Bird response: ascending then descending chirp sequence
    const notes = [5000, 6000, 5500, 7000, 6000, 5000] // Hz

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.3, now + i * 0.1)
      gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.08)

      osc.start(now + i * 0.1)
      osc.stop(now + i * 0.1 + 0.08)
    })
  }

  // Start listening
  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      audioContextRef.current = audioContext

      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 2048
      analyserRef.current = analyser

      const source = audioContext.createMediaStreamSource(stream)
      source.connect(analyser)

      setIsListening(true)
      detectAudio()
    } catch (err) {
      setFeedback('Microphone access denied')
    }
  }

  // Detect audio in real-time
  const detectAudio = () => {
    if (!analyserRef.current || !isListening) return

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
    analyserRef.current.getByteFrequencyData(dataArray)

    // Calculate dominant frequency
    let maxEnergy = 0
    let maxIndex = 0
    for (let i = 0; i < dataArray.length; i++) {
      if (dataArray[i] > maxEnergy) {
        maxEnergy = dataArray[i]
        maxIndex = i
      }
    }

    const nyquist = (audioContextRef.current?.sampleRate || 44100) / 2
    const frequency = (maxIndex / dataArray.length) * nyquist

    // Detect if this looks like bird song
    if (detectBirdSong(dataArray, frequency) && maxEnergy > 100) {
      const birdType = identifyBird(frequency)
      const detection: DetectionResult = {
        detected: true,
        confidence: Math.min(100, (maxEnergy / 255) * 100),
        frequency,
        timestamp: Date.now(),
        birdType,
      }

      setDetections(prev => [...prev.slice(-9), detection]) // Keep last 10

      // Play response
      playResponseTone(birdType || 'unknown')
      setScore(prev => prev + 10)
      setFeedback(`🐦 Detected: ${birdType || 'mystery bird'}!`)
    }

    rafRef.current = requestAnimationFrame(detectAudio)
  }

  // Stop listening
  const stopListening = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
    }
    setIsListening(false)
    setFeedback('')
  }

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #0f2e1a 0%, #1a3a24 100%)',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontFamily: 'inherit',
        padding: '40px 20px',
      }}
    >
      <div style={{ maxWidth: 600, textAlign: 'center' }}>
        <h1 style={{ fontSize: 40, fontWeight: 300, marginBottom: 12, letterSpacing: '-0.03em' }}>
          🐦 Bird Song Detector
        </h1>

        <p style={{ fontSize: 14, color: '#b0d4c7', marginBottom: 40, lineHeight: 1.8 }}>
          Play your speaker and let the birds sing. If Alice hears them, she'll sing back.
          <br />
          Detect bird songs, earn points, prove the system can hear and respond.
        </p>

        {/* Score */}
        <div style={{ marginBottom: 40 }}>
          <p style={{ fontSize: 48, fontWeight: 600, color: '#22c55e', margin: 0 }}>
            {score}
          </p>
          <p style={{ fontSize: 12, color: '#7da89e', margin: '8px 0 0 0' }}>
            detections
          </p>
        </div>

        {/* Control Button */}
        <button
          onClick={isListening ? stopListening : startListening}
          style={{
            padding: '16px 48px',
            background: isListening ? '#ef4444' : '#22c55e',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            fontSize: 16,
            fontWeight: 600,
            cursor: 'pointer',
            marginBottom: 40,
            transition: 'all 0.3s ease',
          }}
        >
          {isListening ? '⊙ Listening...' : '▶ Start Listening'}
        </button>

        {/* Feedback */}
        {feedback && (
          <div
            style={{
              background: '#22c55e20',
              border: '1px solid #22c55e40',
              padding: 20,
              borderRadius: 6,
              marginBottom: 40,
              fontSize: 16,
              color: '#22c55e',
              minHeight: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {feedback}
          </div>
        )}

        {/* Live Frequency Display */}
        {isListening && detections.length > 0 && (
          <div
            style={{
              background: '#1a3a24',
              border: '1px solid #22c55e40',
              padding: 20,
              borderRadius: 6,
              marginBottom: 40,
              fontSize: 12,
            }}
          >
            <p style={{ color: '#7da89e', textTransform: 'uppercase', marginBottom: 12, margin: 0 }}>
              Last Detection
            </p>
            <p style={{ fontSize: 18, color: '#22c55e', margin: '8px 0' }}>
              {detections[detections.length - 1].frequency.toFixed(0)} Hz
            </p>
            <p style={{ fontSize: 12, color: '#7da89e', margin: '8px 0 0 0' }}>
              Confidence: {detections[detections.length - 1].confidence.toFixed(0)}%
            </p>
          </div>
        )}

        {/* Detection History */}
        {detections.length > 0 && (
          <div>
            <p style={{ fontSize: 12, color: '#7da89e', textTransform: 'uppercase', marginBottom: 12 }}>
              Detection History
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
                gap: 8,
              }}
            >
              {detections.map((d, i) => (
                <div
                  key={i}
                  style={{
                    background: '#1a3a24',
                    border: '1px solid #22c55e40',
                    padding: 12,
                    borderRadius: 4,
                    fontSize: 11,
                  }}
                >
                  <p style={{ color: '#22c55e', fontWeight: 600, margin: 0 }}>
                    {d.birdType || '🐦'}
                  </p>
                  <p style={{ color: '#7da89e', margin: '4px 0 0 0' }}>
                    {d.frequency.toFixed(0)} Hz
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div
          style={{
            marginTop: 40,
            paddingTop: 40,
            borderTop: '1px solid #22c55e30',
            fontSize: 12,
            color: '#7da89e',
          }}
        >
          <p style={{ margin: '0 0 8px 0' }}>
            🎵 Play bird song audio from Spotify, YouTube, or a real bird outside
          </p>
          <p style={{ margin: '0 0 8px 0' }}>
            🔊 Alice listens and detects song patterns in the mid-high frequencies
          </p>
          <p style={{ margin: 0 }}>
            🎶 If detected, Alice responds with a chirp sequence
          </p>
        </div>
      </div>
    </div>
  )
}
