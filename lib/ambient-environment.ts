/**
 * Ambient Environment: Sounds + Visuals during practice
 * Binaural beats, background sounds, visual effects
 */

export interface AmbientConfig {
  enableSound: boolean
  enableVisuals: boolean
  soundVolume: number // 0-1
  beatFrequency: number // Hz (4-12 for theta-alpha)
}

/**
 * Get default config
 */
export function getDefaultConfig(): AmbientConfig {
  return {
    enableSound: true,
    enableVisuals: true,
    soundVolume: 0.3,
    beatFrequency: 7, // Alpha (7-12 Hz)
  }
}

/**
 * Generate binaural beat audio
 * Left ear: carrier frequency (e.g., 100 Hz)
 * Right ear: carrier + beat frequency (e.g., 100 + 7 = 107 Hz)
 * Perceived beat: 7 Hz
 */
export function generateBinauralBeats(
  durationSeconds: number,
  beatFrequency: number,
  volume: number = 0.3
): AudioBuffer | null {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const sampleRate = audioContext.sampleRate
    const totalSamples = durationSeconds * sampleRate

    // Create stereo buffer
    const buffer = audioContext.createBuffer(2, totalSamples, sampleRate)
    const leftChannel = buffer.getChannelData(0)
    const rightChannel = buffer.getChannelData(1)

    const carrierFrequency = 150 // Hz (well above hearing range for beats)

    for (let i = 0; i < totalSamples; i++) {
      const time = i / sampleRate

      // Left ear: pure carrier
      const leftOscillation = Math.sin(2 * Math.PI * carrierFrequency * time)

      // Right ear: carrier + beat frequency
      const rightOscillation = Math.sin(2 * Math.PI * (carrierFrequency + beatFrequency) * time)

      // Apply volume and fade in/out
      let fadeFactor = 1
      if (i < sampleRate * 0.5) {
        // Fade in over 0.5 seconds
        fadeFactor = i / (sampleRate * 0.5)
      } else if (i > totalSamples - sampleRate * 0.5) {
        // Fade out over 0.5 seconds
        fadeFactor = (totalSamples - i) / (sampleRate * 0.5)
      }

      leftChannel[i] = leftOscillation * volume * fadeFactor
      rightChannel[i] = rightOscillation * volume * fadeFactor
    }

    return buffer
  } catch (err) {
    console.error('Failed to generate binaural beats:', err)
    return null
  }
}

/**
 * Play binaural beats during practice
 */
export function playBinauralBeats(config: AmbientConfig): (() => void) | null {
  if (!config.enableSound) return null

  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const buffer = generateBinauralBeats(300, config.beatFrequency, config.soundVolume) // 5 min

    if (!buffer) return null

    const source = audioContext.createBufferSource()
    source.buffer = buffer
    source.connect(audioContext.destination)
    source.start(0)

    // Return stop function
    return () => {
      try {
        source.stop()
      } catch (err) {
        console.error('Error stopping audio:', err)
      }
    }
  } catch (err) {
    console.error('Failed to play binaural beats:', err)
    return null
  }
}

/**
 * Generate ambient visual effect style
 * Returns CSS/animation values based on frequency
 */
export function getAmbientVisuals(frequency: number): {
  gradientColor: string
  glowIntensity: number
  breatheRate: number // seconds
} {
  // Theta (4-6 Hz): deep blue, slow
  if (frequency <= 6) {
    return {
      gradientColor: 'rgba(30, 58, 138, 0.2)',
      glowIntensity: 0.1,
      breatheRate: 4, // Slow breathe
    }
  }

  // Alpha (7-9 Hz): light blue, medium
  if (frequency <= 9) {
    return {
      gradientColor: 'rgba(37, 99, 235, 0.15)',
      glowIntensity: 0.15,
      breatheRate: 2.5,
    }
  }

  // Beta (10-12 Hz): green, faster
  return {
    gradientColor: 'rgba(34, 197, 94, 0.1)',
    glowIntensity: 0.2,
    breatheRate: 1.5,
  }
}

/**
 * CSS for ambient visual breathing effect
 */
export function getAmbientAnimationCSS(glowIntensity: number, breatheRate: number): string {
  return `
    @keyframes breathe {
      0%, 100% { opacity: ${0.3 + glowIntensity * 0.2}; }
      50% { opacity: ${0.5 + glowIntensity * 0.3}; }
    }
    .ambient-breathe {
      animation: breathe ${breatheRate}s ease-in-out infinite;
    }
  `
}

/**
 * Save ambient preferences
 */
export function saveAmbientPreferences(config: AmbientConfig) {
  localStorage.setItem('ambient_config', JSON.stringify(config))
}

/**
 * Load ambient preferences
 */
export function loadAmbientPreferences(): AmbientConfig {
  try {
    const stored = localStorage.getItem('ambient_config')
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (err) {
    console.error('Failed to load ambient config:', err)
  }
  return getDefaultConfig()
}
