/**
 * Database Worker - Handles all data persistence
 * Uses Cloudflare D1 (SQLite)
 */

import { Router } from 'itty-router'

export interface Env {
  DB: D1Database
  ALLOW_ORIGINS: string
}

const router = Router()

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

/**
 * Initialize database (create tables if needed)
 */
async function initDb(db: D1Database) {
  // Sessions table
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        mode_id TEXT NOT NULL,
        ask TEXT NOT NULL,
        before_frequency REAL NOT NULL,
        after_frequency REAL NOT NULL,
        integration_quality INTEGER,
        shift_noticed BOOLEAN,
        notes TEXT,
        created_at INTEGER NOT NULL,
        INDEX idx_user_id (user_id),
        INDEX idx_mode_id (mode_id)
      )`
    )
    .run()

  // Embodiments table
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS embodiments (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        mode_id TEXT NOT NULL,
        fashion TEXT NOT NULL,
        style TEXT NOT NULL,
        dress TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        UNIQUE(user_id, mode_id),
        INDEX idx_user_id (user_id)
      )`
    )
    .run()

  // User preferences table
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS preferences (
        user_id TEXT PRIMARY KEY,
        theme TEXT DEFAULT 'dark',
        notifications BOOLEAN DEFAULT true,
        timezone TEXT,
        enable_sound BOOLEAN DEFAULT true,
        enable_visuals BOOLEAN DEFAULT true,
        sound_volume REAL DEFAULT 0.3,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`
    )
    .run()

  // Test runs table (for monitoring)
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS test_runs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        ask TEXT NOT NULL,
        clarity_frequency REAL NOT NULL,
        suggested_mode TEXT NOT NULL,
        selected_mode TEXT NOT NULL,
        practice_completed BOOLEAN,
        integration_quality INTEGER,
        frequency_delta REAL,
        shift_noticed BOOLEAN,
        completion_time INTEGER,
        status TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        INDEX idx_user_id (user_id),
        INDEX idx_created_at (created_at)
      )`
    )
    .run()
}

/**
 * POST /sessions - Save a practice session
 */
router.post('/sessions', async (req: Request, env: Env) => {
  try {
    const data = await req.json()
    const { userId, modeId, ask, beforeFrequency, afterFrequency, integrationQuality, shiftNoticed, notes } = data

    const sessionId = `sess_${crypto.randomUUID()}`
    const now = Date.now()

    await env.DB.prepare(
      `INSERT INTO sessions (id, user_id, mode_id, ask, before_frequency, after_frequency, integration_quality, shift_noticed, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(sessionId, userId, modeId, ask, beforeFrequency, afterFrequency, integrationQuality, shiftNoticed, notes, now)
      .run()

    return new Response(JSON.stringify({ success: true, sessionId }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * GET /sessions/:userId - Get all sessions for user
 */
router.get('/sessions/:userId', async (req: Request, env: Env) => {
  try {
    const { userId } = req.params

    const result = await env.DB.prepare('SELECT * FROM sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 100').bind(userId).all()

    return new Response(JSON.stringify(result.results || []), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * POST /embodiments - Save embodiment customization
 */
router.post('/embodiments', async (req: Request, env: Env) => {
  try {
    const data = await req.json()
    const { userId, modeId, fashion, style, dress } = data

    const embodimentId = `emb_${crypto.randomUUID()}`
    const now = Date.now()

    await env.DB.prepare(
      `INSERT INTO embodiments (id, user_id, mode_id, fashion, style, dress, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, mode_id) DO UPDATE SET
       fashion=?, style=?, dress=?, updated_at=?`
    )
      .bind(embodimentId, userId, modeId, fashion, style, dress, now, now, fashion, style, dress, now)
      .run()

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * GET /embodiments/:userId/:modeId - Get embodiment for user + mode
 */
router.get('/embodiments/:userId/:modeId', async (req: Request, env: Env) => {
  try {
    const { userId, modeId } = req.params

    const result = await env.DB.prepare('SELECT * FROM embodiments WHERE user_id = ? AND mode_id = ?')
      .bind(userId, modeId)
      .first()

    return new Response(JSON.stringify(result || null), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * POST /preferences - Save user preferences
 */
router.post('/preferences', async (req: Request, env: Env) => {
  try {
    const data = await req.json()
    const { userId, theme, notifications, timezone, enableSound, enableVisuals, soundVolume } = data

    const now = Date.now()

    await env.DB.prepare(
      `INSERT INTO preferences (user_id, theme, notifications, timezone, enable_sound, enable_visuals, sound_volume, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
       theme=?, notifications=?, timezone=?, enable_sound=?, enable_visuals=?, sound_volume=?, updated_at=?`
    )
      .bind(userId, theme, notifications, timezone, enableSound, enableVisuals, soundVolume, now, now, theme, notifications, timezone, enableSound, enableVisuals, soundVolume, now)
      .run()

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * GET /preferences/:userId - Get user preferences
 */
router.get('/preferences/:userId', async (req: Request, env: Env) => {
  try {
    const { userId } = req.params

    const result = await env.DB.prepare('SELECT * FROM preferences WHERE user_id = ?').bind(userId).first()

    return new Response(JSON.stringify(result || null), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * POST /test-runs - Save a test run
 */
router.post('/test-runs', async (req: Request, env: Env) => {
  try {
    const data = await req.json()
    const {
      userId,
      ask,
      clarityFrequency,
      suggestedMode,
      selectedMode,
      practiceCompleted,
      integrationQuality,
      frequencyDelta,
      shiftNoticed,
      completionTime,
      status,
    } = data

    const testRunId = `test_${crypto.randomUUID()}`
    const now = Date.now()

    await env.DB.prepare(
      `INSERT INTO test_runs (id, user_id, ask, clarity_frequency, suggested_mode, selected_mode, practice_completed, integration_quality, frequency_delta, shift_noticed, completion_time, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        testRunId,
        userId,
        ask,
        clarityFrequency,
        suggestedMode,
        selectedMode,
        practiceCompleted,
        integrationQuality,
        frequencyDelta,
        shiftNoticed,
        completionTime,
        status,
        now
      )
      .run()

    return new Response(JSON.stringify({ success: true, testRunId }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * GET /test-runs - Get recent test runs
 */
router.get('/test-runs', async (req: Request, env: Env) => {
  try {
    const limit = req.url.includes('?') ? new URL(req.url).searchParams.get('limit') || '100' : '100'

    const result = await env.DB.prepare(`SELECT * FROM test_runs ORDER BY created_at DESC LIMIT ?`)
      .bind(parseInt(limit))
      .all()

    return new Response(JSON.stringify(result.results || []), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * Health check
 */
router.get('/health', async () => {
  return new Response(JSON.stringify({ status: 'ok', service: 'database-worker' }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})

/**
 * Init database on first request
 */
router.all('*', async (req: Request, env: Env) => {
  // Initialize DB (idempotent)
  try {
    await initDb(env.DB)
  } catch (err) {
    console.error('DB init error:', err)
  }

  // Route request
  return router.handle(req, env)
})

export default router
