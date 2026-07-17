/**
 * Alice — Ask Invocation Layer
 * Reads asks, measures clarity via Spectral Grammar (8 derivatives, 3 layers),
 * invokes the mode that generates coherence across all three layers
 */

import { analyzeText, type SpectralAnalysis } from './spectral-client'

export type Mode =
  | 'ground'
  | 'know'
  | 'see'
  | 'flow'
  | 'grow'
  | 'ignite'
  | 'learn'
  | 'connect'
  | 'transform'
  | 'integrate'
  | 'receive'
  | 'reflect'

export interface AskAnalysis {
  text: string
  spectral: SpectralAnalysis
  suggestedMode: Mode
  confidence: number
  reasoning: string
  alternativeModes: Mode[]
}

/**
 * Invoke the appropriate mode based on ask clarity & derivative state
 * Analyzes 8 derivatives across 3 layers of meaning to select mode
 */
export async function routeAsk(ask: string): Promise<AskAnalysis> {
  // Measure clarity via Spectral Grammar (8 derivatives)
  const spectral = await analyzeText(ask)

  // Determine mode based on frequency + derivative state
  const f = spectral.frequency
  const gap = spectral.spectral_gap

  let suggestedMode: Mode
  let reasoning: string
  let alternativeModes: Mode[]

  if (f < 5) {
    // Fragmented/confused → Know (clarify yourself)
    suggestedMode = 'know'
    reasoning = 'Your ask is fragmented. Start by clarifying what you actually want.'
    alternativeModes = ['reflect', 'ground']
  } else if (f < 6) {
    // Confused → Know or Reflect
    suggestedMode = 'know'
    reasoning = 'Multiple interpretations detected. Clarify your core question first.'
    alternativeModes = ['reflect', 'see']
  } else if (f < 7) {
    // Uncertain → Reflect or See
    suggestedMode = 'reflect'
    reasoning = "Some ambiguity in your ask. Reflect on what you're really asking."
    alternativeModes = ['see', 'know']
  } else if (f < 8) {
    // Clear → Flow, Grow, or Ignite (action modes)
    if (gap > 1.8) {
      suggestedMode = 'ignite' // Very structured → action
      reasoning = 'Your ask is clear and structured. Time to act.'
      alternativeModes = ['grow', 'flow']
    } else {
      suggestedMode = 'flow'
      reasoning = 'Your ask is clear. Navigate toward resolution.'
      alternativeModes = ['grow', 'ignite']
    }
  } else if (f < 9) {
    // Very clear → Ignite (decisive action) or Grow (creative)
    suggestedMode = 'ignite'
    reasoning = 'Excellent clarity. Ready for decisive action.'
    alternativeModes = ['grow', 'connect']
  } else {
    // Crystalline → Connect, Transform, Integrate (share/expand)
    suggestedMode = 'connect'
    reasoning = 'Brilliant clarity. Ready to connect & share.'
    alternativeModes = ['transform', 'integrate']
  }

  return {
    text: ask,
    spectral,
    suggestedMode,
    confidence: spectral.confidence,
    reasoning,
    alternativeModes,
  }
}

/**
 * Mode descriptions for Alice's responses
 */
export const modeGuide: Record<Mode, { name: string; description: string; action: string }> = {
  ground: {
    name: 'Ground',
    description: 'Foundation. Before moving, feel the earth beneath you.',
    action: 'Pause. Center yourself. What are you truly asking from?',
  },
  know: {
    name: 'Know',
    description: 'Clarity. Define what you want to understand.',
    action: "Write your question clearly. Keep refining until it's sharp.",
  },
  see: {
    name: 'See',
    description: 'Perception. Look at the situation from multiple angles.',
    action: 'Examine your assumptions. What are you not seeing?',
  },
  flow: {
    name: 'Flow',
    description: 'Navigation. Move with intention, adapting as you go.',
    action: 'Take the next small step. Notice what emerges.',
  },
  grow: {
    name: 'Grow',
    description: 'Creation. Expand your capacity and possibilities.',
    action: "What would your best self do? Build toward that.",
  },
  ignite: {
    name: 'Ignite',
    description: 'Action. Commit. Move decisively.',
    action: "What's the one thing that matters? Do it.",
  },
  learn: {
    name: 'Learn',
    description: 'Discovery. Acquire new understanding.',
    action: 'Study. Ask questions. Let curiosity guide you.',
  },
  connect: {
    name: 'Connect',
    description: 'Relationship. Build bridges with others.',
    action: 'Reach out. Share your experience. Ask for help.',
  },
  transform: {
    name: 'Transform',
    description: 'Change. Fundamental shift in perspective or being.',
    action: "Let go of what no longer serves. Embrace what's emerging.",
  },
  integrate: {
    name: 'Integrate',
    description: 'Wholeness. Weave disparate parts into coherence.',
    action: 'Bring it all together. Find the pattern.',
  },
  receive: {
    name: 'Receive',
    description: "Receptivity. Open to what's arriving.",
    action: 'Listen. Allow. Trust what comes.',
  },
  reflect: {
    name: 'Reflect',
    description: 'Introspection. Know yourself more deeply.',
    action: 'Turn inward. What is this asking of you?',
  },
}

/**
 * Generate Alice's response to an ask
 */
export async function aliceResponds(ask: string): Promise<string> {
  const analysis = await routeAsk(ask)
  const mode = modeGuide[analysis.suggestedMode]

  return `
I sense your ask: "${ask}"

**Spectral clarity: ${analysis.spectral.frequency.toFixed(1)} Hz**

${analysis.reasoning}

→ **${mode.name} mode**: ${mode.description}
   *${mode.action}*

Alternative paths: ${analysis.alternativeModes.map(m => modeGuide[m].name).join(', ')}
  `.trim()
}
