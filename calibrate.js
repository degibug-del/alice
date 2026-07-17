const fs = require('fs')

const WEIGHTS = {
  intraGroup: 0.9,
  groupBoundary: 0.8,
  interGroup: 0.6,
  modifier: 0.7,
  context: 0.4,
}

function tokenizeAsk(ask) {
  const tokens = []
  let groupId = 0
  const sentences = ask.split(/[.!?]+/).filter((s) => s.trim())

  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/)
    if (words.length === 0) continue

    const hasSubject = /^(i|we|you|they|he|she|it)/i.test(sentence)
    const hasVerb = /\b(want|need|build|create|understand|know|see|feel|make|do|go)\b/i.test(sentence)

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

    const contextMatch = sentence.match(/\b(for|in|on|with|to|at)\s+([\w\s]+)/)
    if (contextMatch) {
      tokens.push({
        text: `[START Context:${groupId}]`,
        type: 'Boundary',
        groupId,
        groupType: 'Context',
        isBoundary: true,
      })
      const contextWords = contextMatch[2].split(/\s+/).slice(0, 3)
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

function buildMatrix(tokens) {
  const n = tokens.length
  const data = Array(n)
    .fill(null)
    .map(() => Array(n).fill(0))

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const weight = getEdgeWeight(tokens, i, j)
      if (weight > 0) {
        data[i][j] = weight
        data[j][i] = weight
      }
    }
  }

  return data
}

function getEdgeWeight(tokens, i, j) {
  const ti = tokens[i]
  const tj = tokens[j]

  if (ti.isBoundary && tj.isBoundary) return 0

  if (ti.isBoundary || tj.isBoundary) {
    const boundary = ti.isBoundary ? ti : tj
    const other = ti.isBoundary ? tj : ti
    if (boundary.groupId === other.groupId) {
      return WEIGHTS.groupBoundary
    }
    return 0
  }

  if (ti.groupId === tj.groupId && ti.groupType === tj.groupType) {
    return WEIGHTS.intraGroup
  }

  if (Math.abs(i - j) === 1 && ti.groupId !== tj.groupId) {
    return WEIGHTS.interGroup
  }

  if (
    (ti.type === 'Property' && tj.type === 'Entity') ||
    (ti.type === 'Entity' && tj.type === 'Property')
  ) {
    if (Math.abs(i - j) <= 3) return WEIGHTS.modifier
  }

  if (
    (ti.type === 'Context' && (tj.type === 'Action' || tj.type === 'Entity')) ||
    (ti.type === 'Action' || (ti.type === 'Entity' && tj.type === 'Context'))
  ) {
    if (Math.abs(i - j) <= 5) return WEIGHTS.context
  }

  return 0
}

function getDominantEigenvalue(matrix) {
  const n = matrix.length
  if (n === 0) return { lambda: 0, eigenvector: [] }

  let v = Array(n)
    .fill(null)
    .map(() => Math.random())
  let lambda = 0

  for (let iter = 0; iter < 20; iter++) {
    const Av = Array(n).fill(0)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        Av[i] += matrix[i][j] * v[j]
      }
    }

    const norm = Math.sqrt(Av.reduce((sum, x) => sum + x * x, 0))
    if (norm === 0) break

    const vNew = Av.map((x) => x / norm)
    lambda = norm

    const diff = vNew.reduce((sum, _, i) => sum + Math.abs(vNew[i] - v[i]), 0)
    if (diff < 1e-6) break

    v = vNew
  }

  return { lambda, eigenvector: v }
}

function analyzeAsk(ask) {
  const tokens = tokenizeAsk(ask)
  const matrix = buildMatrix(tokens)
  const { lambda: lambda1 } = getDominantEigenvalue(matrix)
  return { lambda1 }
}

function computeCorrelation(x, y) {
  const n = x.length
  const meanX = x.reduce((a, b) => a + b, 0) / n
  const meanY = y.reduce((a, b) => a + b, 0) / n

  const numerator = x.reduce((sum, xi, i) => sum + (xi - meanX) * (y[i] - meanY), 0)
  const denomX = Math.sqrt(x.reduce((sum, xi) => sum + (xi - meanX) ** 2, 0))
  const denomY = Math.sqrt(y.reduce((sum, yi) => sum + (yi - meanY) ** 2, 0))

  return numerator / (denomX * denomY)
}

async function calibrate() {
  const dataset = JSON.parse(fs.readFileSync('calibration-dataset.json', 'utf-8'))

  console.log(`Calibrating on ${dataset.length} asks...`)
  console.log('')

  const results = []

  for (let i = 0; i < dataset.length; i++) {
    const { ask, expected_coherence } = dataset[i]
    const { lambda1 } = analyzeAsk(ask)
    results.push({
      ask: ask.substring(0, 40),
      expected: expected_coherence,
      lambda1,
    })

    if ((i + 1) % 20 === 0) {
      console.log(`Analyzed ${i + 1}/${dataset.length}...`)
    }
  }

  console.log('')
  console.log('Results:')
  console.log('--------')

  const lambdas = results.map((r) => r.lambda1)
  const expectations = results.map((r) => r.expected)

  const meanLambda = lambdas.reduce((a, b) => a + b, 0) / lambdas.length
  const minLambda = Math.min(...lambdas)
  const maxLambda = Math.max(...lambdas)

  console.log(`λ₁ range: ${minLambda.toFixed(4)} to ${maxLambda.toFixed(4)} (mean: ${meanLambda.toFixed(4)})`)
  console.log(`Expected coherence range: ${Math.min(...expectations)} to ${Math.max(...expectations)}`)
  console.log('')

  // Linear regression
  const n = results.length
  const sumX = lambdas.reduce((a, b) => a + b, 0)
  const sumY = expectations.reduce((a, b) => a + b, 0)
  const sumXY = results.reduce((sum, r) => sum + r.lambda1 * r.expected, 0)
  const sumX2 = lambdas.reduce((sum, x) => sum + x * x, 0)

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)
  const intercept = (sumY - slope * sumX) / n

  console.log('Linear fit: coherence = λ₁ * slope + intercept')
  console.log(`  slope = ${slope.toFixed(6)}`)
  console.log(`  intercept = ${intercept.toFixed(6)}`)
  console.log('')

  // Percentile calibration
  const sortedLambdas = [...lambdas].sort((a, b) => a - b)
  const lambda_p10 = sortedLambdas[Math.floor(n * 0.1)]
  const lambda_p90 = sortedLambdas[Math.floor(n * 0.9)]

  console.log('Percentile calibration:')
  console.log(`  λ₁ at 10th percentile: ${lambda_p10.toFixed(4)}`)
  console.log(`  λ₁ at 90th percentile: ${lambda_p90.toFixed(4)}`)
  console.log('')

  console.log('Recommended calibration constants:')
  console.log(`  LAMBDA_MIN = ${lambda_p10.toFixed(2)}`)
  console.log(`  LAMBDA_MAX = ${lambda_p90.toFixed(2)}`)
  console.log('')

  // Correlation check
  const predictedCoherence = results.map((r) =>
    Math.max(0, Math.min(100, slope * r.lambda1 + intercept))
  )
  const correlation = computeCorrelation(predictedCoherence, expectations)
  console.log(`Correlation (λ₁ → coherence): ${correlation.toFixed(4)}`)
  console.log('')

  // Save results
  fs.writeFileSync(
    'calibration-results.json',
    JSON.stringify(
      {
        total_asks: dataset.length,
        lambda_min: lambda_p10,
        lambda_max: lambda_p90,
        lambda_mean: meanLambda,
        slope,
        intercept,
        correlation,
        timestamp: new Date().toISOString(),
        results,
      },
      null,
      2
    )
  )

  console.log('Results saved to calibration-results.json')
}

calibrate().catch(console.error)
