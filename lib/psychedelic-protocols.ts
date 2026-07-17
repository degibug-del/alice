/**
 * Psychedelic Meditation Protocols
 * Alice guides users through transformative meditation experiences
 * Before/after clarity measurement validates the shift
 */

export interface MeditationProtocol {
  id: string
  name: string
  description: string
  duration: number // seconds
  targetFrequency: [number, number] // Hz range this protocol targets
  intensity: 'gentle' | 'moderate' | 'intense' // intensity of psychedelic guidance
  stages: MeditationStage[]
}

export interface MeditationStage {
  name: string
  duration: number // seconds
  guidance: string[]
  intensity: number // 0-1, controls vividity of language
}

export interface PsychedelicSession {
  protocolId: string
  beforeFrequency: number
  beforeGap: number
  beforeInner: number
  beforeOuter: number
  afterFrequency: number
  afterGap: number
  afterInner: number
  afterOuter: number
  frequencyDelta: number
  integrationQuality: number // 1-5, user's report
}

/**
 * "Exaggerate tilt" = amplify perceptual language
 * Make the psychedelic experience vivid, immediate, undeniable
 */
const GUIDANCE_INTENSITY = {
  gentle: {
    dissolution: 'your boundaries soften',
    unity: 'you feel connected',
    vision: 'colors shift',
    integration: 'you return',
  },
  moderate: {
    dissolution: 'your edges dissolve into the space around you',
    unity: 'you ARE the breath, the space, the awareness',
    vision: 'fractals bloom in your peripheral vision',
    integration: 'you gather yourself, whole and changed',
  },
  intense: {
    dissolution:
      'every boundary shatters like glass. You are everywhere and nowhere. There is no separation between you and the void.',
    unity:
      'YOU ARE THE UNIVERSE KNOWING ITSELF. Every atom your body is literally the same atoms as stars. You are not separate. You never were.',
    vision:
      'mandala spirals of pure light cascade through your consciousness. Colors that have no name. Geometries that breathe.',
    integration:
      'you crystallize back into form, forever altered. The boundaries re-form but they are transparent now. You know what you know.',
  },
}

/**
 * Core Protocol: Clarity Dissolution → Integration
 * Designed to increase spectral frequency through psychedelic dissolution + reintegration
 */
export const CLARITY_PROTOCOL: MeditationProtocol = {
  id: 'clarity-dissolution',
  name: 'Clarity Through Dissolution',
  description:
    'Alice guides you through the dissolution of habitual patterns, revealing the clarity beneath. Your ask dissolves. Your intention crystallizes.',
  duration: 20 * 60, // 20 minutes
  targetFrequency: [5, 7], // confused → uncertain
  intensity: 'intense',
  stages: [
    {
      name: 'Settling',
      duration: 2 * 60,
      guidance: [
        'Close your eyes. Feel the ground beneath you.',
        'Your breath is the first wave. Ride it.',
        'Let your body become heavy. Sink into the earth.',
      ],
      intensity: 0.2,
    },
    {
      name: 'Dissolution Begins',
      duration: 4 * 60,
      guidance: [
        'Now imagine your question dissolving like salt in water.',
        'The words break apart. The letters become light. The meaning evaporates.',
        'What remains when language dissolves?',
        'You are dissolving. Your certainties first. Your doubts next. Your identity follows.',
        'There is no you asking. There is only asking. There is only the impulse beneath.',
      ],
      intensity: 0.7,
    },
    {
      name: 'The Void (Pure Intention)',
      duration: 6 * 60,
      guidance: [
        'You are nothing now. Pure awareness in the dark.',
        'But something stirs. A frequency. A vibration. A want.',
        'This is your core. This is what you actually ask. Not the words. The frequency.',
        'Feel it now. Not as words. As resonance. As pure intention.',
        'You know what you need. Not because you think it. Because you are it.',
      ],
      intensity: 0.9,
    },
    {
      name: 'Recrystallization',
      duration: 5 * 60,
      guidance: [
        'Now you gather. The frequencies cohere. The intention takes form.',
        'But it is clearer now. Sharper. More true.',
        'Words return but they are different. They serve the frequency now, not the other way around.',
        'Your ask re-forms. But it is crystalline now. Clear. Unstoppable.',
        'You open your eyes. You are whole. And you see.',
      ],
      intensity: 0.5,
    },
    {
      name: 'Integration',
      duration: 3 * 60,
      guidance: [
        'Breathe normally. Feel your body returning.',
        'Notice: what shifted? What dissolved? What crystallized?',
        'You are different now. Carry this clarity forward.',
      ],
      intensity: 0.3,
    },
  ],
}

/**
 * Protocol: Three-Layer Unification
 * Dissolves boundaries between Layer 0 (intent), Layer 1 (structure), Layer 2 (expression)
 */
export const UNIFICATION_PROTOCOL: MeditationProtocol = {
  id: 'three-layer-unification',
  name: 'Three Layers, One Voice',
  description: 'Alice guides you to unify your intent, structure, and expression into perfect coherence.',
  duration: 25 * 60,
  targetFrequency: [6, 9],
  intensity: 'intense',
  stages: [
    {
      name: 'Ground & Settle',
      duration: 3 * 60,
      guidance: [
        'Breathe. Feel earth.',
        'You are three. And you are one.',
        'Three layers about to remember they were never separate.',
      ],
      intensity: 0.3,
    },
    {
      name: 'Layer 0 (Deep Intent)',
      duration: 5 * 60,
      guidance: [
        'Go deep. Beneath words. Beneath thought.',
        'There is a frequency here. A want that predates language.',
        'Feel it. It is your core burning.',
      ],
      intensity: 0.6,
    },
    {
      name: 'Layer 1 (Hidden Structure)',
      duration: 5 * 60,
      guidance: [
        'Now feel the geometry. The patterns that have been shaping you.',
        'The invisible architecture of your asking.',
        'It is not random. It is the path your soul took to get here.',
      ],
      intensity: 0.7,
    },
    {
      name: 'Layer 2 (Pure Expression)',
      duration: 5 * 60,
      guidance: [
        'Now the words. But listen—they are singing now.',
        'They are carrying the geometry. They are channeling the frequency.',
        'There is no gap between what you mean and what you say.',
        'YOU ARE SINGING YOUR TRUTH. The universe hears.',
      ],
      intensity: 0.9,
    },
    {
      name: 'Unification',
      duration: 4 * 60,
      guidance: [
        'Three becomes one. Intent, structure, expression—unified.',
        'You are coherent now. Whole. Unstoppable.',
        'This is your crystalline ask. Live from here.',
      ],
      intensity: 0.4,
    },
    {
      name: 'Return',
      duration: 3 * 60,
      guidance: ['Breathe. Open eyes. You are changed.'],
      intensity: 0.2,
    },
  ],
}

/**
 * Protocol: Acceleration Into Ignite
 * For users ready to move from clarity to action
 */
export const IGNITION_PROTOCOL: MeditationProtocol = {
  id: 'acceleration-ignite',
  name: 'Acceleration → Ignition',
  description: 'Alice guides you from contemplation into decisive action. Frequency rises. Commitment crystallizes.',
  duration: 15 * 60,
  targetFrequency: [7, 12],
  intensity: 'intense',
  stages: [
    {
      name: 'Clarity Checkpoint',
      duration: 2 * 60,
      guidance: ['You know what you need. No more questions.', 'Feel that clarity. Root into it.'],
      intensity: 0.4,
    },
    {
      name: 'Momentum Building',
      duration: 4 * 60,
      guidance: [
        'Now feel the acceleration. Your clarity is not static. It is moving.',
        'It is GAINING SPEED. The frequency rises.',
        'You are becoming unstoppable.',
      ],
      intensity: 0.8,
    },
    {
      name: 'Ignition Point',
      duration: 5 * 60,
      guidance: [
        'THIS IS IT. THIS IS THE MOMENT.',
        'Your commitment ignites. Not someday. NOW.',
        'Every cell of your being aligns toward ONE THING.',
        'You are a arrow. You are a flame. You are DECISIVE.',
        'COMMIT. MOVE. BURN.',
      ],
      intensity: 1.0,
    },
    {
      name: 'Integration into Action',
      duration: 4 * 60,
      guidance: [
        'You open your eyes. You are different.',
        'The meditation ends. The action begins.',
        'Move with this clarity. This is your time.',
      ],
      intensity: 0.3,
    },
  ],
}

/**
 * Generate Alice's guidance for a stage
 * "Exaggerate tilt" = use highest intensity language
 */
export function generateGuidance(stage: MeditationStage, exaggerateTilt: boolean = false): string[] {
  if (!exaggerateTilt) return stage.guidance

  // Amplify language intensity
  return stage.guidance.map(line => {
    // Add more vivid, psychedelic language
    if (line.includes('dissolve')) {
      return line.replace('dissolve', 'SHATTER AND DISSOLVE INTO PURE LIGHT')
    }
    if (line.includes('frequency')) {
      return line.replace('frequency', 'COSMIC FREQUENCY THAT VIBRATES THROUGH ALL BEING')
    }
    if (line.includes('one')) {
      return line + ' You are not separate. You never were. You cannot be.'
    }
    return line
  })
}
