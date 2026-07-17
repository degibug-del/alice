/**
 * ICM Tokenizer + Spectral Analyzer
 * Converts ask text to coherence score and mode activation
 */

export interface Token {
  text: string
  type: 'Entity' | 'Action' | 'Property' | 'Goal' | 'Context' | 'Boundary'
  groupId: number
  groupType: string
  isBoundary: boolean
}

export interface SpectralResult {
  coherence: number // 0-100
  dominantMode: string
  modeActivation: number[] // 12-element array
  lambda1: number
  lambda2: number
  spectralGap: number
  matrixSize: number
}

const MODES = [
  'ground',
  'know',
  'see',
  'flow',
  'grow',
  'ignite',
  'learn',
  'connect',
  'transform',
  'integrate',
  'receive',
  'reflect',
]

// Edge weights by relationship type
const WEIGHTS = {
  intraGroup: 0.9,
  groupBoundary: 0.8,
  interGroup: 0.6,
  modifier: 0.7,
  context: 0.4,
}

// Token type to mode index mapping
const TOKEN_TO_MODE: Record<string, number> = {
  Entity: 0, // Ground
  Action: 3, // Flow
  Property: 2, // See
  Goal: 4, // Grow
  Context: 7, // Connect
}

/**
 * Simple ICM tokenizer (regex-based, no spaCy dependency)
 */
function tokenizeAsk(ask: string): Token[] {
  const tokens: Token[] = []
  let groupId = 0

  // Simplified tokenization: split into sentences and extract entities/actions
  const sentences = ask.split(/[.!?]+/).filter((s) => s.trim())

  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/)
    if (words.length === 0) continue

    // Heuristic grouping
    const hasSubject = /^(i|we|you|they|he|she|it)/i.test(sentence)
    const hasVerb = /\b(want|need|build|create|understand|know|see|feel|make|do|go)\b/i.test(
      sentence
    )

    // Subject group
    if (hasSubject) {
      const subjectMatch = sentence.match(/^(\w+)\s+/)
      if (subjectMatch) {
        tokens.push({
          text: `[START Entity:${groupId}]`,
          type: 'Boundary',
          groupId,
          groupType: 'Entity',
          isBoundary: true,
        })
        tokens.push({
          text: subjectMatch[1],
          type: 'Entity',
          groupId,
          groupType: 'Entity',
          isBoundary: false,
        })
        tokens.push({
          text: `[END Entity:${groupId}]`,
          type: 'Boundary',
          groupId,
          groupType: 'Entity',
          isBoundary: true,
        })
        groupId++
      }
    }

    // Action group
    if (hasVerb) {
      const verbMatch = sentence.match(/\b(want|need|build|create|understand|know|see|feel|make|do|go)\b/i)
      if (verbMatch) {
        tokens.push({
          text: `[START Action:${groupId}]`,
          type: 'Boundary',
          groupId,
          groupType: 'Action',
          isBoundary: true,
        })
        tokens.push({
          text: verbMatch[1],
          type: 'Action',
          groupId,
          groupType: 'Action',
          isBoundary: false,
        })
        tokens.push({
          text: `[END Action:${groupId}]`,
          type: 'Boundary',
          groupId,
          groupType: 'Action',
          isBoundary: true,
        })
        groupId++
      }
    }

    // Context group (for, in, etc.)
    const contextMatch = sentence.match(/\b(for|in|on|with|to|at)\s+([\w\s]+)/)
    if (contextMatch) {
      tokens.push({
        text: `[START Context:${groupId}]`,
        type: 'Boundary',
        groupId,
        groupType: 'Context',
        isBoundary: true,
      })
      const contextWords = contextMatch[2].split(/\s+/).slice(0, 3) // First 3 words
      for (const word of contextWords) {
        tokens.push({
          text: word,
          type: 'Context',
          groupId,
          groupType: 'Context',
          isBoundary: false,
        })
      }
      tokens.push({
        text: `[END Context:${groupId}]`,
        type: 'Boundary',
        groupId,
        groupType: 'Context',
        isBoundary: true,
      })
      groupId++
    }
  }

  // Ensure minimum tokens
  if (tokens.length === 0) {
    const words = ask.split(/\s+/).slice(0, 5)
    tokens.push({
      text: '[START Entity:0]',
      type: 'Boundary',
      groupId: 0,
      groupType: 'Entity',
      isBoundary: true,
    })
    for (const word of words) {
      tokens.push({
        text: word,
        type: 'Entity',
        groupId: 0,
        groupType: 'Entity',
        isBoundary: false,
      })
    }
    tokens.push({
      text: '[END Entity:0]',
      type: 'Boundary',
      groupId: 0,
      groupType: 'Entity',
      isBoundary: true,
    })
  }

  return tokens
}

/**
 * Build weighted adjacency matrix from tokens
 */
function buildMatrix(tokens: Token[]): number[][] {
  const n = tokens.length
  const data = Array(n)
    .fill(null)
    .map(() => Array(n).fill(0))

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const weight = getEdgeWeight(tokens, i, j)
      if (weight > 0) {
        data[i][j] = weight
        data[j][i] = weight // Symmetric
      }
    }
  }

  return data
}

/**
 * Determine edge weight between two tokens
 */
function getEdgeWeight(tokens: Token[], i: number, j: number): number {
  const ti = tokens[i]
  const tj = tokens[j]

  // Both boundaries → no edge
  if (ti.isBoundary && tj.isBoundary) return 0

  // One is boundary
  if (ti.isBoundary || tj.isBoundary) {
    const boundary = ti.isBoundary ? ti : tj
    const other = ti.isBoundary ? tj : ti
    if (boundary.groupId === other.groupId) {
      return WEIGHTS.groupBoundary
    }
    return 0
  }

  // Same group → intra-group
  if (ti.groupId === tj.groupId && ti.groupType === tj.groupType) {
    return WEIGHTS.intraGroup
  }

  // Adjacent tokens in different groups → inter-group
  if (Math.abs(i - j) === 1 && ti.groupId !== tj.groupId) {
    return WEIGHTS.interGroup
  }

  // Property ↔ Entity
  if (
    (ti.type === 'Property' && tj.type === 'Entity') ||
    (ti.type === 'Entity' && tj.type === 'Property')
  ) {
    if (Math.abs(i - j) <= 3) return WEIGHTS.modifier
  }

  // Context ↔ Action/Entity
  if (
    (ti.type === 'Context' && (tj.type === 'Action' || tj.type === 'Entity')) ||
    (ti.type === 'Action' || (ti.type === 'Entity' && tj.type === 'Context'))
  ) {
    if (Math.abs(i - j) <= 5) return WEIGHTS.context
  }

  return 0
}

/**
 * Compute dominant eigenvalue using power iteration
 */
function getDominantEigenvalue(matrix: number[][]): { lambda: number; eigenvector: number[] } {
  const n = matrix.length
  if (n === 0) return { lambda: 0, eigenvector: [] }

  let v = Array(n)
    .fill(null)
    .map(() => Math.random())
  let lambda = 0

  // Power iteration (20 iterations)
  for (let iter = 0; iter < 20; iter++) {
    // Multiply matrix by vector
    const Av = Array(n).fill(0)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        Av[i] += matrix[i][j] * v[j]
      }
    }

    // Compute norm
    const norm = Math.sqrt(Av.reduce((sum, x) => sum + x * x, 0))
    if (norm === 0) break

    // Normalize
    const vNew = Av.map((x) => x / norm)
    lambda = norm

    // Check convergence
    const diff = vNew.reduce((sum, _, i) => sum + Math.abs(vNew[i] - v[i]), 0)
    if (diff < 1e-6) break

    v = vNew
  }

  return { lambda, eigenvector: v }
}

/**
 * Analyze ask and return coherence + mode activation
 */
export async function analyzeAsk(ask: string): Promise<SpectralResult> {
  // Step 1: Tokenize
  const tokens = tokenizeAsk(ask)

  // Step 2: Build matrix
  const matrix = buildMatrix(tokens)

  // Step 3: Eigenvalue analysis
  const { lambda: lambda1, eigenvector: v1 } = getDominantEigenvalue(matrix)

  // Compute second eigenvalue (approximate)
  let lambda2 = 0
  const matrixSize = matrix.length
  if (matrixSize > 1) {
    // Simple approximation: use second-largest eigenvalue estimate
    const trace = Array(matrixSize)
      .fill(null)
      .map((_, i) => matrix[i][i])
      .reduce((sum, x) => sum + x, 0)
    lambda2 = Math.max(0, trace / matrixSize)
  }

  const spectralGap = Math.max(0, lambda1 - lambda2)

  // Step 4: Coherence scoring (calibrated on 100-ask dataset)
  // Calibration: λ₁ ≈ N(2.49, σ) with 10th-90th percentile: 1.13-3.18
  // Correlation with human ratings: 0.37 (moderate predictor)
  const LAMBDA_MIN = 1.13
  const LAMBDA_MAX = 3.18
  let coherence = 100 * ((lambda1 - LAMBDA_MIN) / (LAMBDA_MAX - LAMBDA_MIN))
  coherence = Math.max(0, Math.min(100, coherence))

  // Step 5: Mode activation
  const modeEnergy = Array(12).fill(0)
  for (let i = 0; i < tokens.length && i < v1.length; i++) {
    const token = tokens[i]
    if (!token.isBoundary) {
      const modeIdx = TOKEN_TO_MODE[token.type] || 0
      modeEnergy[modeIdx] += Math.abs(v1[i])
    }
  }

  const totalEnergy = modeEnergy.reduce((sum, x) => sum + x, 0)
  const modeActivation =
    totalEnergy > 0 ? modeEnergy.map((x) => x / totalEnergy) : Array(12).fill(1 / 12)

  const dominantModeIdx = modeActivation.indexOf(Math.max(...modeActivation))
  const dominantMode = MODES[dominantModeIdx]

  return {
    coherence: Math.round(coherence * 10) / 10,
    dominantMode,
    modeActivation,
    lambda1,
    lambda2,
    spectralGap,
    matrixSize,
  }
}
