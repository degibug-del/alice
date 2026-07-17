/**
 * Zeitgeist: What's alive in each mode THIS WEEK
 * Updated weekly, informs fashion suggestions and mode descriptions
 * Can be backend-driven or curated JSON
 */

export interface ModeZeitgeist {
  modeId: string
  week: string // YYYY-W## format
  fashion: string // What's alive in the zeitgeist
  reason: string // Why this fashion is relevant now
  suggestion: string // Suggestion for how to embody it
  energy: number // 0-1, how alive is this mode this week
  trending: boolean // Is this mode trending upward?
}

/**
 * This week's zeitgeist (curated weekly)
 * In production, this would be fetched from backend or CMS
 */
export function getCurrentZeitgeist(): Record<string, ModeZeitgeist> {
  const week = getWeekString()

  return {
    ground: {
      modeId: 'ground',
      week,
      fashion: 'Returning to roots, earth, stability',
      reason: 'Many are feeling unsettled. Grounding is timeless and deeply needed.',
      suggestion: 'Help people find their ground. Everything else follows.',
      energy: 0.9,
      trending: true,
    },

    know: {
      modeId: 'know',
      week,
      fashion: 'Questions as power, clarity through inquiry',
      reason: 'Socratic method is rising. Good questions matter more than answers.',
      suggestion: 'Sharpen your questions. Precision is revolutionary.',
      energy: 0.85,
      trending: true,
    },

    see: {
      modeId: 'see',
      week,
      fashion: 'Patterns revealed, seeing through illusion',
      reason: 'Information overload creates blind spots. Perception is the antidote.',
      suggestion: 'Learn to see what was hidden. The pattern is the teaching.',
      energy: 0.8,
      trending: false,
    },

    flow: {
      modeId: 'flow',
      week,
      fashion: 'Adaptation wins, fluidity over force',
      reason: 'Rigidity breaks. Flow survives. Nature is the teacher.',
      suggestion: 'Stop pushing. Cooperate with what is moving.',
      energy: 0.8,
      trending: true,
    },

    grow: {
      modeId: 'grow',
      week,
      fashion: 'Expansion at the edge, capacity building',
      reason: 'Everyone is expanding. The edge is the growth point.',
      suggestion: 'Stay at the edge. Comfort kills capacity.',
      energy: 0.85,
      trending: true,
    },

    ignite: {
      modeId: 'ignite',
      week,
      fashion: 'Commitment beats planning, action is clarity',
      reason: 'Planning paralysis is real. Movement creates clarity.',
      suggestion: 'Commit. Move. The path reveals itself through action.',
      energy: 0.9,
      trending: true,
    },

    learn: {
      modeId: 'learn',
      week,
      fashion: 'Beginner mind, receptivity, deep listening',
      reason: 'Everything is changing. Become a student of now.',
      suggestion: 'Release what you know. Receive what wants to be learned.',
      energy: 0.75,
      trending: false,
    },

    connect: {
      modeId: 'connect',
      week,
      fashion: 'Resonance, synchrony, being truly seen',
      reason: 'Isolation is the wound. Connection is the salve.',
      suggestion: 'Find your people. Real connection changes everything.',
      energy: 0.85,
      trending: true,
    },

    transform: {
      modeId: 'transform',
      week,
      fashion: 'Alchemy, phoenix rising, death→rebirth',
      reason: 'Everyone is transforming. Honor the dissolution.',
      suggestion: 'Let old forms die. Alchemy requires fire.',
      energy: 0.8,
      trending: true,
    },

    integrate: {
      modeId: 'integrate',
      week,
      fashion: 'Wholeness, holding paradox, becoming coherent',
      reason: 'Fragmentation is the sickness. Integration is the cure.',
      suggestion: 'Stop warring with yourself. All parts belong.',
      energy: 0.85,
      trending: true,
    },

    receive: {
      modeId: 'receive',
      week,
      fashion: 'Abundance, gratitude, open hands',
      reason: 'Grasping exhausts. Receiving replenishes.',
      suggestion: 'What is already here that you haven\'t noticed?',
      energy: 0.75,
      trending: false,
    },

    reflect: {
      modeId: 'reflect',
      week,
      fashion: 'Wisdom from review, extracting meaning',
      reason: 'Speed kills wisdom. Reflection is how we learn.',
      suggestion: 'Look back. Extract the teaching. Move forward changed.',
      energy: 0.8,
      trending: false,
    },
  }
}

/**
 * Get zeitgeist for a specific mode
 */
export function getModeZeitgeist(modeId: string): ModeZeitgeist | null {
  const all = getCurrentZeitgeist()
  return all[modeId] || null
}

/**
 * Get the week string in YYYY-W## format
 */
function getWeekString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const firstDay = new Date(year, 0, 1)
  const dayOfYear = Math.floor((now.getTime() - firstDay.getTime()) / 86400000)
  const week = Math.ceil((dayOfYear + firstDay.getDay() + 1) / 7)
  return `${year}-W${week.toString().padStart(2, '0')}`
}

/**
 * Get trending modes this week (energy > 0.8 and trending: true)
 */
export function getTrendingModes(): ModeZeitgeist[] {
  const all = getCurrentZeitgeist()
  return Object.values(all)
    .filter(z => z.energy > 0.8 && z.trending)
    .sort((a, b) => b.energy - a.energy)
}

/**
 * Get quieter modes this week (energy < 0.8 and trending: false)
 */
export function getQuietModes(): ModeZeitgeist[] {
  const all = getCurrentZeitgeist()
  return Object.values(all)
    .filter(z => z.energy < 0.8 && !z.trending)
    .sort((a, b) => b.energy - a.energy)
}
