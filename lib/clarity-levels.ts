/**
 * Progressive Reveal System
 * Builds user bandwidth gradually instead of overwhelming with 8 dimensions at once
 */

export type ClarityLevel = 'basic' | 'standard' | 'full'

/**
 * Determine clarity level based on user's session count
 * First ask: basic (frequency only)
 * Second ask: standard (frequency + gap + velocity)
 * Third+: full (all 8 dimensions)
 */
export function getClarityLevel(sessionCount: number, userOverride?: ClarityLevel): ClarityLevel {
  if (userOverride) return userOverride

  if (sessionCount === 0) return 'basic'
  if (sessionCount === 1) return 'standard'
  return 'full'
}

/**
 * What to show at each level
 */
export const CLARITY_DISPLAY = {
  basic: {
    name: 'First Look',
    description: 'See your overall clarity',
    metrics: ['frequency'],
    interpretation: ['frequency'],
  },
  standard: {
    name: 'Deeper Look',
    description: 'See clarity + structure + momentum',
    metrics: ['frequency', 'spectral_gap', 'frequency_velocity', 'frequency_acceleration'],
    interpretation: ['frequency', 'gap', 'velocity', 'acceleration'],
  },
  full: {
    name: 'Full Vision',
    description: 'See all 8 dimensions of your clarity',
    metrics: [
      'frequency',
      'spectral_gap',
      'frequency_velocity',
      'frequency_acceleration',
      'frequency_jerk',
      'frequency_snap',
      'inner_sine_frequency',
      'outer_sine_frequency',
    ],
    interpretation: [
      'frequency',
      'gap',
      'velocity',
      'acceleration',
      'jerk',
      'snap',
      'inner',
      'outer',
    ],
  },
}

/**
 * Get display label for a metric at given level
 */
export function getMetricLabel(metric: string, level: ClarityLevel): string | null {
  const display = CLARITY_DISPLAY[level]
  if (display.interpretation.includes(metric)) {
    return metric.charAt(0).toUpperCase() + metric.slice(1)
  }
  return null
}

/**
 * Filter analysis to only include metrics for this level
 */
export function filterAnalysisForLevel<T extends Record<string, any>>(
  analysis: T,
  level: ClarityLevel
): Partial<T> {
  const filtered: Record<string, any> = {
    text: analysis.text,
    frequency: analysis.frequency,
    spectral_gap: analysis.spectral_gap,
    eigenvalues: analysis.eigenvalues,
    confidence: analysis.confidence,
    structure_clarity: analysis.structure_clarity,
  }

  const metrics = CLARITY_DISPLAY[level].metrics
  if (metrics.includes('frequency_velocity')) filtered.frequency_velocity = analysis.frequency_velocity as any
  if (metrics.includes('frequency_acceleration'))
    filtered.frequency_acceleration = analysis.frequency_acceleration as any
  if (metrics.includes('frequency_jerk')) filtered.frequency_jerk = analysis.frequency_jerk as any
  if (metrics.includes('frequency_snap')) filtered.frequency_snap = analysis.frequency_snap as any
  if (metrics.includes('inner_sine_frequency'))
    filtered.inner_sine_frequency = analysis.inner_sine_frequency as any
  if (metrics.includes('outer_sine_frequency'))
    filtered.outer_sine_frequency = analysis.outer_sine_frequency as any

  return filtered as Partial<T>
}

/**
 * Help text for each level
 */
export const CLARITY_HELP = {
  basic: `You're seeing your overall clarity (frequency). This is your starting point. Come back to this ask and we'll see deeper layers.`,
  standard: `Now you see frequency (overall), gap (structure), and velocity (are you clarifying or diverging?). You're building bandwidth.`,
  full: `Full 8-dimensional view. You're holding: trajectory (velocity, acceleration, jerk, snap), structure (gap), integration (inner vs outer). This is psychedelic-level bandwidth.`,
}

/**
 * Recommendation for user based on level
 */
export function getNextStepRecommendation(level: ClarityLevel, frequency: number): string {
  if (level === 'basic') {
    return `Come back to this ask again and we'll measure deeper layers. Each ask builds your bandwidth.`
  }

  if (level === 'standard') {
    if (frequency < 6) {
      return `Your ask is diverging. Click "Reframe" to see a clearer version, then analyze again.`
    }
    return `Ready for full vision next time. You're building the capacity to see your complexity coherently.`
  }

  return `You're holding 8 dimensions simultaneously. That's integrated intelligence. Enter a mode to put it to work.`
}
