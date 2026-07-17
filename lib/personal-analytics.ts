/**
 * Personal Analytics: User's own growth trajectory
 * Not benchmarks or comparisons. Just: "Here's how YOU are evolving."
 */

export interface UserSession {
  modeId: string
  ask: string
  beforeFrequency: number
  afterFrequency: number
  frequencyDelta: number
  integrationQuality: number // 1-5
  shiftNoticed: boolean
  notes: string
  timestamp: number
  durationMinutes: number
}

/**
 * Load all sessions from localStorage
 */
export function loadUserSessions(): UserSession[] {
  if (typeof window === 'undefined') return []

  try {
    const raw = localStorage.getItem('integrationCheckpoints')
    if (!raw) return []

    const checkpoints = JSON.parse(raw)
    return checkpoints.map((cp: any) => ({
      modeId: cp.modeId,
      ask: cp.ask || '',
      beforeFrequency: cp.beforeFrequency || 0,
      afterFrequency: cp.afterFrequency || 0,
      frequencyDelta: (cp.afterFrequency || 0) - (cp.beforeFrequency || 0),
      integrationQuality: cp.integrationQuality || 0,
      shiftNoticed: cp.shiftNoticed || false,
      notes: cp.notes || '',
      timestamp: cp.timestamp || 0,
      durationMinutes: cp.durationMinutes || 0,
    }))
  } catch (err) {
    console.error('Failed to load sessions:', err)
    return []
  }
}

/**
 * Get stats for all sessions
 */
export function getOverallStats() {
  const sessions = loadUserSessions()
  if (sessions.length === 0) return null

  const frequencies = sessions.map(s => s.beforeFrequency)
  const deltas = sessions.map(s => s.frequencyDelta)
  const qualities = sessions.map(s => s.integrationQuality)
  const shifts = sessions.filter(s => s.shiftNoticed).length

  return {
    totalSessions: sessions.length,
    averageBaselineFrequency: frequencies.reduce((a, b) => a + b, 0) / frequencies.length,
    averageFrequencyDelta: deltas.reduce((a, b) => a + b, 0) / deltas.length,
    averageIntegrationQuality: qualities.reduce((a, b) => a + b, 0) / qualities.length,
    shiftRate: (shifts / sessions.length) * 100, // % of sessions where shift noticed
    timeSpan: sessions.length > 1 ? sessions[sessions.length - 1].timestamp - sessions[0].timestamp : 0,
  }
}

/**
 * Get stats by mode (which modes work best for you?)
 */
export function getStatsByMode(): Record<string, {
  mode: string
  sessions: number
  averageBaselineFrequency: number
  averageFrequencyDelta: number
  averageIntegrationQuality: number
  shiftRate: number
}> {
  const sessions = loadUserSessions()
  const byMode: Record<string, UserSession[]> = {}

  sessions.forEach(s => {
    if (!byMode[s.modeId]) byMode[s.modeId] = []
    byMode[s.modeId].push(s)
  })

  const stats: Record<string, any> = {}
  Object.entries(byMode).forEach(([modeId, modeSessions]) => {
    const frequencies = modeSessions.map(s => s.beforeFrequency)
    const deltas = modeSessions.map(s => s.frequencyDelta)
    const qualities = modeSessions.map(s => s.integrationQuality)
    const shifts = modeSessions.filter(s => s.shiftNoticed).length

    stats[modeId] = {
      mode: modeId,
      sessions: modeSessions.length,
      averageBaselineFrequency: frequencies.reduce((a, b) => a + b, 0) / frequencies.length,
      averageFrequencyDelta: deltas.reduce((a, b) => a + b, 0) / deltas.length,
      averageIntegrationQuality: qualities.reduce((a, b) => a + b, 0) / qualities.length,
      shiftRate: (shifts / modeSessions.length) * 100,
    }
  })

  return stats
}

/**
 * Get baseline frequency trend (are you getting clearer overall?)
 */
export function getFrequencyTrend(): {
  thisWeek: number | null
  lastWeek: number | null
  change: number | null
  direction: 'up' | 'down' | 'flat' | null
} {
  const sessions = loadUserSessions()
  if (sessions.length === 0) return { thisWeek: null, lastWeek: null, change: null, direction: null }

  const now = Date.now()
  const weekMs = 7 * 24 * 60 * 60 * 1000

  const thisWeekSessions = sessions.filter(s => s.timestamp > now - weekMs)
  const lastWeekSessions = sessions.filter(s => s.timestamp > now - 2 * weekMs && s.timestamp <= now - weekMs)

  const thisWeek = thisWeekSessions.length > 0
    ? thisWeekSessions.reduce((a, b) => a + b.beforeFrequency, 0) / thisWeekSessions.length
    : null

  const lastWeek = lastWeekSessions.length > 0
    ? lastWeekSessions.reduce((a, b) => a + b.beforeFrequency, 0) / lastWeekSessions.length
    : null

  if (!thisWeek || !lastWeek) return { thisWeek, lastWeek, change: null, direction: null }

  const change = thisWeek - lastWeek
  const direction = change > 0.1 ? 'up' : change < -0.1 ? 'down' : 'flat'

  return { thisWeek, lastWeek, change, direction }
}

/**
 * Get integration quality trend (are you integrating better?)
 */
export function getIntegrationTrend(): {
  thisWeek: number | null
  lastWeek: number | null
  change: number | null
  direction: 'up' | 'down' | 'flat' | null
} {
  const sessions = loadUserSessions()
  if (sessions.length === 0) return { thisWeek: null, lastWeek: null, change: null, direction: null }

  const now = Date.now()
  const weekMs = 7 * 24 * 60 * 60 * 1000

  const thisWeekSessions = sessions.filter(s => s.timestamp > now - weekMs)
  const lastWeekSessions = sessions.filter(s => s.timestamp > now - 2 * weekMs && s.timestamp <= now - weekMs)

  const thisWeek = thisWeekSessions.length > 0
    ? thisWeekSessions.reduce((a, b) => a + b.integrationQuality, 0) / thisWeekSessions.length
    : null

  const lastWeek = lastWeekSessions.length > 0
    ? lastWeekSessions.reduce((a, b) => a + b.integrationQuality, 0) / lastWeekSessions.length
    : null

  if (!thisWeek || !lastWeek) return { thisWeek, lastWeek, change: null, direction: null }

  const change = thisWeek - lastWeek
  const direction = change > 0.1 ? 'up' : change < -0.1 ? 'down' : 'flat'

  return { thisWeek, lastWeek, change, direction }
}

/**
 * Get your "top modes" (which modes have highest integration quality?)
 */
export function getTopModes(limit: number = 3): Array<{
  modeId: string
  sessions: number
  averageIntegrationQuality: number
  averageFrequencyDelta: number
}> {
  const byMode = getStatsByMode()
  return Object.values(byMode)
    .sort((a, b) => b.averageIntegrationQuality - a.averageIntegrationQuality)
    .slice(0, limit)
    .map(({ mode, sessions, averageIntegrationQuality, averageFrequencyDelta }) => ({
      modeId: mode,
      sessions,
      averageIntegrationQuality,
      averageFrequencyDelta,
    }))
}

/**
 * Format trend for display
 */
export function formatTrend(trend: {
  thisWeek: number | null
  lastWeek: number | null
  change: number | null
  direction: 'up' | 'down' | 'flat' | null
}): string {
  if (!trend.thisWeek || !trend.direction) return 'Not enough data'

  const arrow = trend.direction === 'up' ? '↑' : trend.direction === 'down' ? '↓' : '→'
  const change = Math.abs(trend.change || 0).toFixed(1)

  return `${arrow} ${change} Hz (${trend.direction})`
}
