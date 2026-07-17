/**
 * Analytics Worker - Aggregates data for insights
 * Uses D1 for queries, KV for caching
 */

import { Router } from 'itty-router'

export interface Env {
  DB: D1Database
  ANALYTICS_CACHE: KVNamespace
}

const router = Router()

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

/**
 * GET /analytics/user/:userId - User metrics
 */
router.get('/analytics/user/:userId', async (req: Request, env: Env) => {
  try {
    const { userId } = req.params

    // Check cache
    const cached = await env.ANALYTICS_CACHE.get(`user_${userId}`)
    if (cached) {
      return new Response(cached, {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Query sessions
    const sessions = await env.DB.prepare('SELECT * FROM sessions WHERE user_id = ? ORDER BY created_at DESC')
      .bind(userId)
      .all()

    if (!sessions.results || sessions.results.length === 0) {
      return new Response(JSON.stringify({ error: 'No sessions found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const data = sessions.results as any[]

    // Calculate metrics
    const totalSessions = data.length
    const avgQuality = data.filter(s => s.integration_quality).reduce((a, b) => a + b.integration_quality, 0) / totalSessions
    const avgFrequencyDelta = data.reduce((a, b) => a + (b.after_frequency - b.before_frequency), 0) / totalSessions
    const shiftRate = (data.filter(s => s.shift_noticed).length / totalSessions) * 100

    const avgBefore = data.reduce((a, b) => a + b.before_frequency, 0) / totalSessions
    const avgAfter = data.reduce((a, b) => a + b.after_frequency, 0) / totalSessions

    // By mode
    const byMode: Record<string, any> = {}
    data.forEach(s => {
      if (!byMode[s.mode_id]) {
        byMode[s.mode_id] = {
          sessions: 0,
          qualities: [],
          deltas: [],
          shifts: 0,
        }
      }
      byMode[s.mode_id].sessions++
      if (s.integration_quality) byMode[s.mode_id].qualities.push(s.integration_quality)
      byMode[s.mode_id].deltas.push(s.after_frequency - s.before_frequency)
      if (s.shift_noticed) byMode[s.mode_id].shifts++
    })

    const modeStats: Record<string, any> = {}
    Object.entries(byMode).forEach(([mode, stats]: any) => {
      modeStats[mode] = {
        sessions: stats.sessions,
        avgQuality: stats.qualities.reduce((a, b) => a + b, 0) / stats.sessions,
        avgDelta: stats.deltas.reduce((a, b) => a + b, 0) / stats.sessions,
        shiftRate: (stats.shifts / stats.sessions) * 100,
      }
    })

    // Top modes
    const topModes = Object.entries(modeStats)
      .sort((a, b) => (b as any)[1].avgQuality - (a as any)[1].avgQuality)
      .slice(0, 3)
      .map(([mode, stats]) => ({ mode, ...stats }))

    // Trends (this week vs last week)
    const now = Date.now()
    const weekMs = 7 * 24 * 60 * 60 * 1000

    const thisWeek = data.filter((s: any) => s.created_at > now - weekMs)
    const lastWeek = data.filter((s: any) => s.created_at > now - 2 * weekMs && s.created_at <= now - weekMs)

    const thisWeekAvg = thisWeek.length > 0 ? thisWeek.reduce((a, b) => a + b.before_frequency, 0) / thisWeek.length : null
    const lastWeekAvg = lastWeek.length > 0 ? lastWeek.reduce((a, b) => a + b.before_frequency, 0) / lastWeek.length : null

    const result = {
      userId,
      totalSessions,
      avgQuality,
      avgFrequencyDelta,
      shiftRate,
      avgBaselineFrequency: avgBefore,
      avgAfterFrequency: avgAfter,
      topModes,
      trends: {
        thisWeekAvg,
        lastWeekAvg,
        change: lastWeekAvg && thisWeekAvg ? thisWeekAvg - lastWeekAvg : null,
      },
      lastUpdated: new Date().toISOString(),
    }

    // Cache for 1 hour
    await env.ANALYTICS_CACHE.put(`user_${userId}`, JSON.stringify(result), { expirationTtl: 3600 })

    return new Response(JSON.stringify(result), {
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
 * GET /analytics/system - System-wide metrics
 */
router.get('/analytics/system', async (req: Request, env: Env) => {
  try {
    // Check cache
    const cached = await env.ANALYTICS_CACHE.get('system_metrics')
    if (cached) {
      return new Response(cached, {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Get all sessions
    const allSessions = await env.DB.prepare('SELECT * FROM sessions ORDER BY created_at DESC LIMIT 1000').all()
    const sessions = allSessions.results as any[]

    if (sessions.length === 0) {
      return new Response(JSON.stringify({ error: 'No data' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Unique users
    const uniqueUsers = new Set(sessions.map(s => s.user_id)).size

    // Overall metrics
    const avgQuality = sessions.filter(s => s.integration_quality).reduce((a, b) => a + b.integration_quality, 0) / sessions.length
    const shiftRate = (sessions.filter(s => s.shift_noticed).length / sessions.length) * 100
    const avgDelta = sessions.reduce((a, b) => a + (b.after_frequency - b.before_frequency), 0) / sessions.length

    // Mode distribution
    const modeDistribution: Record<string, number> = {}
    sessions.forEach(s => {
      modeDistribution[s.mode_id] = (modeDistribution[s.mode_id] || 0) + 1
    })

    // Clarity distribution
    const clarityBands = {
      'Very Confused (< 5)': sessions.filter(s => s.before_frequency < 5).length,
      'Confused (5-6)': sessions.filter(s => s.before_frequency >= 5 && s.before_frequency < 6).length,
      'Uncertain (6-7)': sessions.filter(s => s.before_frequency >= 6 && s.before_frequency < 7).length,
      'Clarifying (7-8)': sessions.filter(s => s.before_frequency >= 7 && s.before_frequency < 8).length,
      'Clear (8-9)': sessions.filter(s => s.before_frequency >= 8 && s.before_frequency < 9).length,
      'Very Clear (9+)': sessions.filter(s => s.before_frequency >= 9).length,
    }

    const result = {
      totalSessions: sessions.length,
      uniqueUsers,
      avgQuality,
      avgFrequencyDelta: avgDelta,
      shiftRate,
      modeDistribution,
      clarityBands,
      lastUpdated: new Date().toISOString(),
    }

    // Cache for 10 minutes
    await env.ANALYTICS_CACHE.put('system_metrics', JSON.stringify(result), { expirationTtl: 600 })

    return new Response(JSON.stringify(result), {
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
 * GET /analytics/mode/:modeId - Mode-specific metrics
 */
router.get('/analytics/mode/:modeId', async (req: Request, env: Env) => {
  try {
    const { modeId } = req.params

    // Check cache
    const cached = await env.ANALYTICS_CACHE.get(`mode_${modeId}`)
    if (cached) {
      return new Response(cached, {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Query sessions for this mode
    const modeSessions = await env.DB.prepare('SELECT * FROM sessions WHERE mode_id = ? ORDER BY created_at DESC')
      .bind(modeId)
      .all()

    if (!modeSessions.results || modeSessions.results.length === 0) {
      return new Response(JSON.stringify({ error: 'No data' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const data = modeSessions.results as any[]

    const totalSessions = data.length
    const avgQuality = data.filter(s => s.integration_quality).reduce((a, b) => a + b.integration_quality, 0) / totalSessions
    const avgDelta = data.reduce((a, b) => a + (b.after_frequency - b.before_frequency), 0) / totalSessions
    const shiftRate = (data.filter(s => s.shift_noticed).length / totalSessions) * 100

    // Completion rate
    const avgBefore = data.reduce((a, b) => a + b.before_frequency, 0) / totalSessions

    const result = {
      modeId,
      totalSessions,
      avgQuality,
      avgFrequencyDelta: avgDelta,
      shiftRate,
      avgBaselineFrequency: avgBefore,
      lastUpdated: new Date().toISOString(),
    }

    // Cache for 1 hour
    await env.ANALYTICS_CACHE.put(`mode_${modeId}`, JSON.stringify(result), { expirationTtl: 3600 })

    return new Response(JSON.stringify(result), {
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
  return new Response(JSON.stringify({ status: 'ok', service: 'analytics-worker' }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})

export default router
