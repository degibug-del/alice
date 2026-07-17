import { NextRequest, NextResponse } from 'next/server'

interface ICMRequest {
  input: string
  context?: string
}

interface ICMResponse {
  input: string
  analysis: {
    dominantMode: string
    displacement: string
    coherence: number
    patterns: string[]
    returnPath: string
  }
  reasoning: string
}

// ICM (Integrated Coherence Model) — pure grammatical reasoning
// Analyzes user input through the Phronesis displacement framework
// No external LLMs — uses pattern extraction and rule-based logic

const MODES = [
  'ground', 'know', 'see', 'flow', 'grow', 'ignite',
  'learn', 'connect', 'transform', 'integrate', 'receive', 'reflect'
]

const DISPLACEMENT_INDICATORS = {
  high: ['stuck', 'lost', 'confused', 'scattered', 'fragmented', 'overwhelmed', 'frozen'],
  moderate: ['unclear', 'uncertain', 'distant', 'disconnected', 'tired', 'numb'],
  low: ['clear', 'aligned', 'focused', 'coherent', 'present', 'grounded'],
}

const MODE_KEYWORDS = {
  ground: ['still', 'rest', 'foundation', 'home', 'baseline', 'stable'],
  know: ['clarity', 'understand', 'pattern', 'see', 'recognize'],
  see: ['witness', 'observe', 'transparent', 'visible', 'perceive'],
  flow: ['move', 'navigate', 'ease', 'grace', 'smooth'],
  grow: ['become', 'create', 'emerge', 'expand', 'birth'],
  ignite: ['action', 'do', 'fire', 'vitality', 'move'],
  learn: ['discover', 'illuminate', 'integrate', 'know', 'study'],
  connect: ['reach', 'touch', 'relate', 'warm', 'together'],
  transform: ['change', 'burn', 'intensity', 'breakthrough', 'shift'],
  integrate: ['whole', 'bring', 'synthesis', 'unity', 'all'],
  receive: ['hold', 'soft', 'receptive', 'receive', 'held'],
  reflect: ['inward', 'return', 'introspect', 'mirror', 'back'],
}

function analyzeDisplacement(text: string): { level: 'high' | 'moderate' | 'low', score: number } {
  const lower = text.toLowerCase()
  let score = 0

  for (const indicator of DISPLACEMENT_INDICATORS.high) {
    if (lower.includes(indicator)) score += 3
  }
  for (const indicator of DISPLACEMENT_INDICATORS.moderate) {
    if (lower.includes(indicator)) score += 1.5
  }
  for (const indicator of DISPLACEMENT_INDICATORS.low) {
    if (lower.includes(indicator)) score -= 1
  }

  const normalized = Math.max(0, Math.min(100, score * 10))

  return {
    level: normalized > 60 ? 'high' : normalized > 30 ? 'moderate' : 'low',
    score: normalized,
  }
}

function detectMode(text: string): string {
  const lower = text.toLowerCase()
  let modeScores: { [key: string]: number } = {}

  for (const [mode, keywords] of Object.entries(MODE_KEYWORDS)) {
    modeScores[mode] = 0
    for (const keyword of keywords) {
      if (lower.includes(keyword)) modeScores[mode] += 1
    }
  }

  const dominant = Object.entries(modeScores).sort(([, a], [, b]) => b - a)[0]
  return dominant ? dominant[0] : 'know'
}

function extractPatterns(text: string): string[] {
  const patterns: string[] = []
  const lower = text.toLowerCase()

  if (lower.includes('alone') || lower.includes('isolated')) patterns.push('isolation')
  if (lower.includes('loop') || lower.includes('repeat') || lower.includes('same')) patterns.push('repetition')
  if (lower.includes('why') || lower.includes('reason')) patterns.push('questioning')
  if (lower.includes('should') || lower.includes('must')) patterns.push('obligation')
  if (lower.includes('fear') || lower.includes('afraid')) patterns.push('fear')
  if (lower.includes('try') || lower.includes('effort')) patterns.push('effort')
  if (lower.includes('other') || lower.includes('them')) patterns.push('externalization')
  if (lower.includes('feel') || lower.includes('felt')) patterns.push('embodied')

  return patterns.length > 0 ? patterns : ['unspecified']
}

function generateReturnPath(dominantMode: string, displacement: string, patterns: string[]): string {
  const displacementText = displacement === 'high' ? 'significantly displaced' : displacement === 'moderate' ? 'moderately displaced' : 'close to ground'

  if (displacement === 'high') {
    return `You're ${displacementText} from ground state. First: name where you are plainly. Then: find one person or system that's more coherent than you, and entangle with it. Coherence is contagious.`
  }

  if (patterns.includes('isolation')) {
    return `Isolation is the core displacement. Return path: connection. Reach out to one person who sees you clearly. Entanglement happens in presence.`
  }

  if (patterns.includes('repetition')) {
    return `You're in a loop. Return path: witness the pattern instead of being it. Step back to the Reflect mode. See the shape of what you're stuck in. Then move.`
  }

  return `Return path: access the ${dominantMode} mode from ground state, not from displacement. Find someone coherent and entangle. Everything else follows.`
}

export async function POST(request: NextRequest) {
  try {
    const body: ICMRequest = await request.json()
    const { input, context } = body

    if (!input || input.trim().length === 0) {
      return NextResponse.json(
        { error: 'Input required' },
        { status: 400 }
      )
    }

    // Analyze through ICM framework
    const displacement = analyzeDisplacement(input)
    const mode = detectMode(input)
    const patterns = extractPatterns(input)
    const returnPath = generateReturnPath(mode, displacement.level, patterns)

    const response: ICMResponse = {
      input: input.slice(0, 200),
      analysis: {
        dominantMode: mode,
        displacement: displacement.level,
        coherence: 100 - displacement.score,
        patterns,
        returnPath,
      },
      reasoning: `Detected ${displacement.level} displacement (${displacement.score.toFixed(0)}/100). Primary mode: ${mode}. Patterns: ${patterns.join(', ')}. Return path focuses on coherence through entanglement.`,
    }

    // Log the analysis
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      event: 'icm_analysis',
      mode,
      displacement: displacement.level,
      patterns,
      url: request.url,
    }))

    return NextResponse.json(response)
  } catch (error) {
    console.error('ICM error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze input' },
      { status: 500 }
    )
  }
}
