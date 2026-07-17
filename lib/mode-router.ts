/**
 * Router: Clarity state → Best mode(s)
 * Uses ask frequency + derivatives to suggest modes
 */

import { MODE_PRACTICES } from './mode-practices'

export interface ModeRoute {
  primary: string // modeId of best match
  alternates: string[] // other good options
  reasoning: string // why this mode
}

/**
 * Route an ask to the best mode(s) based on clarity state
 */
export function routeAskToModes(
  frequency: number,
  velocity?: number,
  acceleration?: number,
  gap?: number
): ModeRoute {
  const candidates: Array<{
    modeId: string
    score: number
    reason: string
  }> = []

  // Ground (4-6 Hz): Use when confused, anxious, unfocused
  if (frequency < 6) {
    candidates.push({
      modeId: 'ground',
      score: 10 - frequency * 0.5, // Higher score for lower clarity
      reason: 'You need stability first. Ground before climbing.',
    })
  }

  // Know (6-8 Hz): Use when seeking clarity on a question
  if (frequency >= 6 && frequency < 8) {
    candidates.push({
      modeId: 'know',
      score: 10 - Math.abs(frequency - 7), // Peak at 7 Hz
      reason: 'Your question is ready to be clarified. Now is the time to know.',
    })
  }

  // See (7-9 Hz): Use when patterns need recognition
  if (frequency >= 7 && frequency <= 9) {
    if (gap && gap > 0.5) {
      // High spectral gap = strong structure, ready to see pattern
      candidates.push({
        modeId: 'see',
        score: 10 * (gap / 2), // Score by structure clarity
        reason: 'Your structure is visible. Now perceive the whole pattern.',
      })
    }
  }

  // Flow (8-10 Hz): Use when ready to move, stop resisting
  if (frequency >= 8 && velocity !== undefined && velocity > 0) {
    candidates.push({
      modeId: 'flow',
      score: 5 + velocity * 5, // Score by momentum
      reason: 'You have momentum. Stop resisting. Flow with what is moving.',
    })
  }

  // Grow (8-10 Hz): Use when at edge, ready to expand
  if (frequency >= 8 && acceleration !== undefined && Math.abs(acceleration) > 0.2) {
    candidates.push({
      modeId: 'grow',
      score: 5 + Math.abs(acceleration) * 10, // Score by intensity of change
      reason: 'You are at the edge. Push through. Capacity expands here.',
    })
  }

  // Ignite (9-12 Hz): Use when ready to commit and act
  if (frequency >= 9) {
    candidates.push({
      modeId: 'ignite',
      score: frequency - 8, // Peak at high frequency
      reason: 'You are clear and energized. Ignite. Act now.',
    })
  }

  // Learn (6-8 Hz): Use when confused by new info
  if (frequency >= 5 && frequency < 7 && gap !== undefined && gap < 0.5) {
    // Low structure = information hasn't landed yet
    candidates.push({
      modeId: 'learn',
      score: 5,
      reason: 'New knowledge is landing. Become a beginner. Receive.',
    })
  }

  // Connect (8-10 Hz): Use when others are involved
  // (Would need relational context to detect — for now, manual suggestion)

  // Transform (7-9 Hz): Use when facing pain, need alchemy
  // (Would need emotional content analysis)

  // Integrate (8-10 Hz): Use when parts are conflicting
  // (Would need pattern of contradictions)

  // Receive (8-10 Hz): Use when exhausted from effort
  // (Would need to detect pushing-too-hard state)

  // Reflect (6-8 Hz): Use when reviewing a cycle
  // (Would need temporal context)

  // Sort by score (highest first)
  candidates.sort((a, b) => b.score - a.score)

  if (candidates.length === 0) {
    // Default: Ground (always safe)
    return {
      primary: 'ground',
      alternates: ['know', 'reflect'],
      reasoning: 'No strong match detected. Ground first, then clarify.',
    }
  }

  // Primary is highest score
  const primary = candidates[0]

  // Alternates are next two scoring candidates (but different modes)
  const alternates = candidates
    .slice(1)
    .filter((_, i) => i < 2)
    .map(c => c.modeId)

  return {
    primary: primary.modeId,
    alternates,
    reasoning: primary.reason,
  }
}

/**
 * Get frequency band name (for display)
 */
export function frequencyBandName(frequency: number): string {
  if (frequency < 5) return 'Deeply confused'
  if (frequency < 6) return 'Confused'
  if (frequency < 7) return 'Uncertain'
  if (frequency < 8) return 'Clarifying'
  if (frequency < 9) return 'Clear'
  if (frequency < 10) return 'Very clear'
  if (frequency <= 12) return 'Crystalline'
  return 'Beyond measure'
}

/**
 * Get all modes available (for selector)
 */
export function getAllModes() {
  return Object.entries(MODE_PRACTICES).map(([id, mode]) => ({
    id,
    name: mode.name,
    description: mode.description,
    frequencyTarget: mode.frequencyTarget,
    duration: mode.duration,
  }))
}
