/**
 * 12 Phronesis Modes as Concrete Practices
 * Each: 5-10 min ritual, specific actions, measurable shifts
 */

export interface ModePractice {
  id: string
  name: string
  description: string
  duration: number // seconds
  frequencyTarget: [number, number] // Hz range
  steps: PracticeStep[]
  embodiment: {
    fashion: string // zeitgeist flavor
    style: string // personal flavor
    dress: string // embodied experience
  }
}

export interface PracticeStep {
  name: string
  duration: number
  instruction: string
  cue: string // what to notice
}

export const MODE_PRACTICES: Record<string, ModePractice> = {
  ground: {
    id: 'ground',
    name: 'Ground',
    description: 'Stabilize. Root into earth. Return to safety.',
    duration: 5 * 60,
    frequencyTarget: [4, 6],
    steps: [
      {
        name: 'Root',
        duration: 90,
        instruction: 'Feet on floor. Press down. Feel the earth holding you. Gravity is your friend.',
        cue: 'Weight. Solidity. Support.',
      },
      {
        name: 'Breath',
        duration: 120,
        instruction: 'Slow breath. In for 4, hold 4, out for 6. Let each exhale ground you deeper.',
        cue: 'Getting heavier. More stable.',
      },
      {
        name: 'Body Scan',
        duration: 120,
        instruction: 'Notice: feet, legs, belly, chest, arms. Are they tense? Release. Sink.',
        cue: 'Where am I holding? Let it go.',
      },
      {
        name: 'Anchor',
        duration: 90,
        instruction: 'Pick a sensation: weight, temperature, texture. Stay here. This is safety.',
        cue: 'I am here. I am present. I am safe.',
      },
    ],
    embodiment: {
      fashion: 'earth, stone, returning',
      style: 'heavy, settled, held',
      dress: 'weight sinking, roots growing down, boundaries strong',
    },
  },

  know: {
    id: 'know',
    name: 'Know',
    description: 'Clarify your actual truth. Cut through confusion.',
    duration: 7 * 60,
    frequencyTarget: [6, 8],
    steps: [
      {
        name: 'Question',
        duration: 120,
        instruction: 'Ask once: "What is true here?" Not what should be. Not what I want. What IS.',
        cue: 'Stop thinking. Listen.',
      },
      {
        name: 'Wait',
        duration: 150,
        instruction: 'Silence. Let the answer surface. No forcing. Answers come from deeper than thought.',
        cue: 'Knowing without thinking.',
      },
      {
        name: 'Verify',
        duration: 120,
        instruction: 'Does it land in your body? Does it feel true? Not comfortable. True.',
        cue: 'Truth has a signature. It rings clear.',
      },
      {
        name: 'State',
        duration: 90,
        instruction: 'Say it out loud. Your truth. Once. Let it be real.',
        cue: 'Speaking truth makes it solid.',
      },
    ],
    embodiment: {
      fashion: 'clarity, revelation, stripping to essence',
      style: 'direct, unadorned, luminous',
      dress: 'fog clearing, seeing through, crystal forming',
    },
  },

  see: {
    id: 'see',
    name: 'See',
    description: 'Perceive patterns. Recognize what was hidden.',
    duration: 8 * 60,
    frequencyTarget: [7, 9],
    steps: [
      {
        name: 'Soft Focus',
        duration: 120,
        instruction: 'Look at the situation without naming it. Let your eyes relax. What patterns emerge?',
        cue: 'Not thinking. Perceiving.',
      },
      {
        name: 'Zoom Out',
        duration: 120,
        instruction: 'Expand. See this moment in context of months, years. What is the shape?',
        cue: 'Bigger picture. Longer timeline.',
      },
      {
        name: 'Pattern Language',
        duration: 120,
        instruction: 'Can you name it? Spiral? Cycle? Fractal? Wave? The name is the seeing.',
        cue: 'Once named, it becomes navigable.',
      },
      {
        name: 'Implication',
        duration: 90,
        instruction: 'If this pattern continues, where does it go? What does it want?',
        cue: 'The pattern has intention.',
      },
    ],
    embodiment: {
      fashion: 'geometry, deep time, fractals',
      style: 'telescopic, fractal-aware, perspective-shifting',
      dress: 'vision expanding, scales falling away, vastness seen',
    },
  },

  flow: {
    id: 'flow',
    name: 'Flow',
    description: 'Surrender to movement. Release resistance.',
    duration: 7 * 60,
    frequencyTarget: [8, 10],
    steps: [
      {
        name: 'Feel Current',
        duration: 120,
        instruction: 'What is moving right now? Energy, emotion, circumstance. Feel the direction.',
        cue: 'Direction. Momentum. Current.',
      },
      {
        name: 'Release Control',
        duration: 150,
        instruction: 'Stop paddling. Hands off. Let the current move you. Trust it.',
        cue: 'Effort decreases. Motion increases.',
      },
      {
        name: 'Dance With It',
        duration: 120,
        instruction: 'Lean into the movement. Not passively. Actively cooperate with what is.',
        cue: 'Partnership with forces.',
      },
      {
        name: 'Notice Grace',
        duration: 90,
        instruction: 'When you stop resisting, what becomes possible? What opens?',
        cue: 'Effortlessness. Elegance.',
      },
    ],
    embodiment: {
      fashion: 'water, wind, change, adaptation',
      style: 'fluid, responsive, grace-filled',
      dress: 'moving with forces, boundaries dissolving into flow, dance',
    },
  },

  grow: {
    id: 'grow',
    name: 'Grow',
    description: 'Expand capacity. Learn from edge.',
    duration: 8 * 60,
    frequencyTarget: [8, 10],
    steps: [
      {
        name: 'Locate Edge',
        duration: 120,
        instruction: 'Where are you just beyond comfortable? What challenge calls you?',
        cue: 'Stretch. Not snap.',
      },
      {
        name: 'Approach Slowly',
        duration: 150,
        instruction: 'Move toward the edge with curiosity, not ambition. Feel the resistance.',
        cue: 'What wants to grow here?',
      },
      {
        name: 'Breathe Into Resistance',
        duration: 120,
        instruction: 'The discomfort is the growth signal. Breathe. Stay. Let your capacity expand.',
        cue: 'Burning is building.',
      },
      {
        name: 'Integrate',
        duration: 90,
        instruction: 'Rest here. Let your nervous system learn this is safe. Capacity increases.',
        cue: 'I am larger now.',
      },
    ],
    embodiment: {
      fashion: 'emergence, becoming, aliveness',
      style: 'expanding, reaching, opening',
      dress: 'skin stretching, boundaries softening, capacity blooming',
    },
  },

  ignite: {
    id: 'ignite',
    name: 'Ignite',
    description: 'Commit. Move with fire.',
    duration: 6 * 60,
    frequencyTarget: [9, 12],
    steps: [
      {
        name: 'Gather Power',
        duration: 120,
        instruction: 'Breathe into your core. Feel your aliveness. Your heat. Your YES.',
        cue: 'Heat. Intensity. Life.',
      },
      {
        name: 'Focus Intent',
        duration: 90,
        instruction: 'Point everything at ONE thing. Not diffuse. Laser. This matters.',
        cue: 'All of me. All at once.',
      },
      {
        name: 'Burn',
        duration: 120,
        instruction: 'Move. Act. Don\'t think. Your body knows. Trust the fire.',
        cue: 'This is now. This is it.',
      },
      {
        name: 'Sustain',
        duration: 90,
        instruction: 'Hold the intensity. Don\'t retreat. Fire requires fuel. Feed it.',
        cue: 'I am burning bright.',
      },
    ],
    embodiment: {
      fashion: 'intensity, commitment, now',
      style: 'fierce, focused, burning',
      dress: 'core ignited, heat radiating, fire channeled',
    },
  },

  learn: {
    id: 'learn',
    name: 'Learn',
    description: 'Become beginner. Receive.',
    duration: 8 * 60,
    frequencyTarget: [6, 8],
    steps: [
      {
        name: 'Unknow',
        duration: 120,
        instruction: 'Release what you think you know. Be empty. Beginner mind.',
        cue: 'Curiosity. Not certainty.',
      },
      {
        name: 'Receive',
        duration: 150,
        instruction: 'Listen deeply. Don\'t interrupt. Don\'t compare. Just receive.',
        cue: 'New information landing.',
      },
      {
        name: 'Digest',
        duration: 120,
        instruction: 'How does this change what I thought? Where does it connect? What opens?',
        cue: 'Integration. Aha.',
      },
      {
        name: 'Embody',
        duration: 90,
        instruction: 'Let this knowing move through you. Not just intellectually. Cells learn too.',
        cue: 'I am changed by this.',
      },
    ],
    embodiment: {
      fashion: 'receptivity, becoming student, deep listening',
      style: 'humble, open, curious',
      dress: 'doors opening, knowledge pouring in, cells learning',
    },
  },

  connect: {
    id: 'connect',
    name: 'Connect',
    description: 'Open to others. Sync.',
    duration: 7 * 60,
    frequencyTarget: [8, 10],
    steps: [
      {
        name: 'Feel Presence',
        duration: 120,
        instruction: 'Other person here. Not your idea of them. Them. Feel the realness.',
        cue: 'There is someone here.',
      },
      {
        name: 'Match',
        duration: 120,
        instruction: 'Breathe with them. Match their energy. Attune. Let your frequencies sync.',
        cue: 'We are on the same wavelength.',
      },
      {
        name: 'Mirror',
        duration: 90,
        instruction: 'Reflect what you see. Not fix. Witness. "I see you."',
        cue: 'Seen and seeing.',
      },
      {
        name: 'Trust The Space',
        duration: 120,
        instruction: 'In this connection, something is possible that wasn\'t alone. Feel it.',
        cue: 'Together we are more.',
      },
    ],
    embodiment: {
      fashion: 'resonance, synchrony, mirroring',
      style: 'attuned, vulnerable, present',
      dress: 'defenses lowering, frequencies aligning, two becoming we',
    },
  },

  transform: {
    id: 'transform',
    name: 'Transform',
    description: 'Alchemize pain into power.',
    duration: 9 * 60,
    frequencyTarget: [7, 9],
    steps: [
      {
        name: 'Face It',
        duration: 150,
        instruction: 'The thing you\'ve been avoiding. Look. Feel. Don\'t flee.',
        cue: 'This is the work.',
      },
      {
        name: 'Let It Destroy',
        duration: 150,
        instruction: 'Who you were holding onto? Let it burn. Old patterns. Old beliefs. Gone.',
        cue: 'Death before rebirth.',
      },
      {
        name: 'Find The Gift',
        duration: 120,
        instruction: 'In the ashes, what is useful? What did you learn? What are you stronger in?',
        cue: 'Transformation is alchemy.',
      },
      {
        name: 'Integrate',
        duration: 120,
        instruction: 'You are not the same. Acknowledge it. Grieve. Celebrate. You are new.',
        cue: 'I am reborn.',
      },
    ],
    embodiment: {
      fashion: 'death and renewal, alchemy, phoenix',
      style: 'fierce, courageous, transformed',
      dress: 'core dissolving, new form crystallizing, power emerging',
    },
  },

  integrate: {
    id: 'integrate',
    name: 'Integrate',
    description: 'Hold all parts together. Become whole.',
    duration: 10 * 60,
    frequencyTarget: [8, 10],
    steps: [
      {
        name: 'Scan All Parts',
        duration: 150,
        instruction: 'Inner child. Sage. Shadow. Lover. Warrior. Lover. All the yous. Notice each.',
        cue: 'Multiplicity is alive.',
      },
      {
        name: 'Stop The War',
        duration: 150,
        instruction: 'They argue. They contradict. Tell them: you all belong. Stop fighting.',
        cue: 'Peace treaty between parts.',
      },
      {
        name: 'Create Council',
        duration: 120,
        instruction: 'Each part has wisdom. Each perspective matters. Can they council together?',
        cue: 'Wholeness through inclusion.',
      },
      {
        name: 'Unified Response',
        duration: 120,
        instruction: 'From all parts together, what do you want to do? Whose wisdom speaks?',
        cue: 'Whole system responding.',
      },
    ],
    embodiment: {
      fashion: 'unity, wholeness, coherence',
      style: 'integrated, multidimensional, sovereign',
      dress: 'all parts visible, singing together, seamless being',
    },
  },

  receive: {
    id: 'receive',
    name: 'Receive',
    description: 'Open to what is given. Gratitude.',
    duration: 6 * 60,
    frequencyTarget: [8, 10],
    steps: [
      {
        name: 'Stop Pushing',
        duration: 120,
        instruction: 'Release effort. Drop the grasping. Just be here.',
        cue: 'Receptivity is not passivity.',
      },
      {
        name: 'Notice Gifts',
        duration: 120,
        instruction: 'What is already here? What has been given? Air. Light. The heart beating.',
        cue: 'Abundance surrounds us.',
      },
      {
        name: 'Say Thank You',
        duration: 90,
        instruction: 'Gratitude is a frequency. Emit it. Feel it move through you.',
        cue: 'Thankfulness opens channels.',
      },
      {
        name: 'Let It Land',
        duration: 90,
        instruction: 'The gift deepens inside you. It changes you to receive it fully.',
        cue: 'Received and transformed.',
      },
    ],
    embodiment: {
      fashion: 'abundance, gratitude, open hands',
      style: 'receptive, generous, flowing',
      dress: 'palms open, heart open, full and giving',
    },
  },

  reflect: {
    id: 'reflect',
    name: 'Reflect',
    description: 'Look back. Extract wisdom.',
    duration: 8 * 60,
    frequencyTarget: [6, 8],
    steps: [
      {
        name: 'Witness',
        duration: 150,
        instruction: 'A time just passed. Look at it without judgment. Just watch.',
        cue: 'Observer perspective.',
      },
      {
        name: 'Extract Patterns',
        duration: 120,
        instruction: 'What repeated? What surprised? What wanted to be seen?',
        cue: 'Patterns hold teachings.',
      },
      {
        name: 'Acknowledge Learning',
        duration: 120,
        instruction: 'What did you learn about yourself? About what matters? Say it.',
        cue: 'Wisdom crystallizes through reflection.',
      },
      {
        name: 'Commit To Integration',
        duration: 90,
        instruction: 'How will you carry this forward? One small action.',
        cue: 'Learning becomes action.',
      },
    ],
    embodiment: {
      fashion: 'wisdom, hindsight, integration',
      style: 'contemplative, gentle, clear-eyed',
      dress: 'looking inward, light illuminating what was, understanding settling',
    },
  },
}
