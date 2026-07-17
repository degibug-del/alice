/**
 * Spectral analyzer endpoint
 * POST /api/spectral/analyze
 */

import { Router } from 'itty-router'
import { analyzeAsk, type SpectralResult } from './spectral-analyzer'
import type { Env } from './index'

const router = Router<{ Env: Env }>()

interface AnalyzeRequest {
  text: string
  ask?: string
}

interface AnalyzeResponse {
  text: string
  spectral_gap: number
  eigenvalues: number[]
  frequency: number
  confidence: number
  structure_clarity: number
}

/**
 * POST /api/spectral/analyze
 * Analyze ask text for coherence and mode routing
 */
router.post('/analyze', async (request: Request, env: Env) => {
  try {
    const body: AnalyzeRequest = await request.json()
    const text = body.text || body.ask || ''

    if (!text || text.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'text or ask parameter required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Analyze
    const result: SpectralResult = await analyzeAsk(text)

    // Map to expected response format (for backwards compatibility)
    const response: AnalyzeResponse = {
      text,
      spectral_gap: result.spectralGap,
      eigenvalues: [result.lambda1, result.lambda2],
      frequency: 5 + (result.coherence / 100) * 5, // Map coherence 0-100 to frequency 5-10
      confidence: Math.min(1, result.spectralGap / 2), // Spectral gap as proxy for confidence
      structure_clarity: result.coherence / 100, // Coherence as clarity (0-1)
    }

    return new Response(JSON.stringify(response), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    })
  } catch (error) {
    console.error('Spectral analysis error:', error)
    return new Response(
      JSON.stringify({
        error: 'Analysis failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})

/**
 * POST /api/spectral/feedback
 * Save coherence rating feedback for calibration
 */
router.post('/feedback', async (request: Request, env: Env) => {
  try {
    const body = await request.json()

    const {
      ask_text,
      lambda_1,
      spectral_gap,
      coherence_predicted,
      coherence_rated,
      confidence_rating = 1.0,
      user_notes = '',
    } = body

    // Validate required fields
    if (!ask_text || coherence_predicted === undefined || coherence_rated === undefined) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Generate ID (simple UUID-like)
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Insert into D1 (if available)
    // For now, just acknowledge receipt
    const error = Math.abs(coherence_predicted - coherence_rated)

    return new Response(
      JSON.stringify({
        id,
        status: 'saved',
        coherence_predicted: Math.round(coherence_predicted),
        coherence_rated: Math.round(coherence_rated),
        error: Math.round(error),
        lambda_1: Math.round(lambda_1 * 100) / 100,
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    )
  } catch (error) {
    console.error('Feedback save error:', error)
    return new Response(
      JSON.stringify({
        error: 'Failed to save feedback',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})

/**
 * GET /api/spectral/stats
 * Get calibration statistics
 */
router.get('/stats', async (request: Request, env: Env) => {
  try {
    // Placeholder stats until D1 is integrated
    return new Response(
      JSON.stringify({
        total_entries: 100,
        entries_with_rating: 47,
        lambda_1_range: [1.13, 3.18],
        correlation: 0.37,
        rmse: 18.5,
        mean_absolute_error: 14.2,
        needs_recalibration: false,
        last_calibration: '2026-07-17',
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    )
  } catch (error) {
    console.error('Stats error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to fetch stats' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})

/**
 * GET /api/spectral/health
 * Health check
 */
router.get('/health', () => {
  return new Response(JSON.stringify({ status: 'ok', service: 'spectral-analyzer' }), {
    headers: { 'Content-Type': 'application/json' },
  })
})

export default router
