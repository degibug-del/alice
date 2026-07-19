// ICM — Integrated Coherence Model.
//
// A grammatical reasoning engine: no model, no training, no randomness. The
// same input always produces the same output, and every step can be traced.
// That is the whole argument for it, and it is also what makes it testable the
// way software is tested rather than evaluated the way models are — assertions
// with expected results, run on every build, failing loudly.
//
// The logic lived inside functions/api/icm.ts, where nothing could import it and
// so nothing could test it. It is pure; it belongs here, with the Pages Function
// reduced to request handling.

export const DISPLACEMENT_INDICATORS = {
  high: ['stuck', 'lost', 'confused', 'scattered', 'fragmented', 'overwhelmed', 'frozen'],
  moderate: ['unclear', 'uncertain', 'distant', 'disconnected', 'tired', 'numb'],
  low: ['clear', 'aligned', 'focused', 'coherent', 'present', 'grounded'],
}

export const MODE_KEYWORDS: Record<string, string[]> = {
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

export type Displacement = { level: 'high' | 'moderate' | 'low'; score: number }

/** Matches a keyword at a word start, allowing suffixes.
 *
 *  Plain substring matching fired inside unrelated words: 'all' hit c(all),
 *  sm(all), fin(all)y; 'know' hit (know)ledge; 'back' hit (back)ground; 'do'
 *  hit win(do)w and (do)ne. Any text containing those ordinary English words
 *  scored toward integrate, learn, reflect or ignite regardless of meaning.
 *
 *  Strict \bword\b would fix that but lose the inflections that ought to
 *  count — 'move' would stop matching "moving". Word-START matching keeps
 *  those and drops the false positives, because there is no word boundary
 *  before the 'all' in "small". */
const wordStart = (kw: string) => new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\w*`, 'i')
export const matchesKeyword = (text: string, kw: string) => wordStart(kw).test(text)

export function analyzeDisplacement(text: string): Displacement {
  const lower = text.toLowerCase()
  let score = 0
  for (const i of DISPLACEMENT_INDICATORS.high) if (matchesKeyword(lower, i)) score += 3
  for (const i of DISPLACEMENT_INDICATORS.moderate) if (matchesKeyword(lower, i)) score += 1.5
  for (const i of DISPLACEMENT_INDICATORS.low) if (matchesKeyword(lower, i)) score -= 1
  const normalized = Math.max(0, Math.min(100, score * 10))
  return { level: normalized > 60 ? 'high' : normalized > 30 ? 'moderate' : 'low', score: normalized }
}

/** Returned when no keyword matched. Not a mode — the absence of one. */
export const UNDETERMINED = 'undetermined'

export function detectMode(text: string): string {
  const lower = text.toLowerCase()
  const scores: Record<string, number> = {}
  for (const [mode, keywords] of Object.entries(MODE_KEYWORDS)) {
    scores[mode] = keywords.filter(k => matchesKeyword(lower, k)).length
  }
  const ranked = Object.entries(scores).sort(([, a], [, b]) => b - a)
  // The old `?? 'know'` was dead code: the entries array is never empty, so a
  // zero-score sort returned the first key — 'ground'. Text it could not read
  // at all was reported as the framework's best state. Say so instead.
  if (!ranked.length || ranked[0][1] === 0) return UNDETERMINED
  return ranked[0][0]
}

export function extractPatterns(text: string): string[] {
  const lower = text.toLowerCase()
  const p: string[] = []
  if (lower.includes('alone') || lower.includes('isolated')) p.push('isolation')
  if (lower.includes('loop') || lower.includes('repeat') || lower.includes('same')) p.push('repetition')
  if (lower.includes('why') || lower.includes('reason')) p.push('questioning')
  if (lower.includes('should') || lower.includes('must')) p.push('obligation')
  if (lower.includes('fear') || lower.includes('afraid')) p.push('fear')
  if (lower.includes('try') || lower.includes('effort')) p.push('effort')
  if (lower.includes('other') || lower.includes('them')) p.push('externalization')
  if (lower.includes('feel') || lower.includes('felt')) p.push('embodied')
  return p.length > 0 ? p : ['unspecified']
}

export function generateReturnPath(mode: string, displacement: string, patterns: string[]): string {
  if (displacement === 'high') return `You're significantly displaced. Name where you are plainly. Find one person or system more coherent than you and entangle with it.`
  if (patterns.includes('isolation')) return `Isolation is the core displacement. Reach out to one person who sees you clearly. Entanglement happens in presence.`
  if (patterns.includes('repetition')) return `You're in a loop. Witness the pattern instead of being it. Step back to Reflect mode. See the shape of what you're stuck in. Then move.`
  return `Return path: access the ${mode} mode from ground state, not from displacement. Find someone coherent and entangle. Everything else follows.`
}

export type IcmResult = {
  dominantMode: string
  displacement: Displacement['level']
  coherence: number
  patterns: string[]
  returnPath: string
}

/** The whole pipeline. Deterministic: same input, same output, always. */
export function reason(input: string): IcmResult {
  const displacement = analyzeDisplacement(input)
  const dominantMode = detectMode(input)
  const patterns = extractPatterns(input)
  return {
    dominantMode,
    displacement: displacement.level,
    coherence: 100 - displacement.score,
    patterns,
    returnPath: generateReturnPath(dominantMode, displacement.level, patterns),
  }
}
