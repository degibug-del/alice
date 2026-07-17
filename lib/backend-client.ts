/**
 * Backend API client
 * Handles persistence to cloud storage
 * Falls back to localStorage if backend unavailable
 */

import { getUserId, getSessionId } from './auth-client'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

/**
 * Save a session record
 */
export async function saveSession(data: {
  modeId: string
  ask: string
  beforeFrequency: number
  afterFrequency: number
  integrationQuality: number
  shiftNoticed: boolean
  notes: string
  timestamp: number
}) {
  // For MVP: just save to localStorage, but structure it for easy backend migration
  try {
    const sessions = JSON.parse(localStorage.getItem('cloud_sessions') || '[]')
    sessions.push({
      ...data,
      userId: getUserId(),
      sessionId: getSessionId(),
    })
    localStorage.setItem('cloud_sessions', JSON.stringify(sessions))
    return { success: true }
  } catch (err) {
    console.error('Failed to save session:', err)
    return { success: false, error: String(err) }
  }
}

/**
 * Load all sessions for user
 */
export async function loadSessions(): Promise<any[]> {
  try {
    const sessions = JSON.parse(localStorage.getItem('cloud_sessions') || '[]')
    return sessions.filter((s: any) => s.userId === getUserId())
  } catch (err) {
    console.error('Failed to load sessions:', err)
    return []
  }
}

/**
 * Save embodiment choice
 */
export async function saveEmbodiment(modeId: string, data: {
  fashion: string
  style: string
  dress: string
}) {
  try {
    const embodiments = JSON.parse(localStorage.getItem('cloud_embodiments') || '{}')
    if (!embodiments[getUserId()]) embodiments[getUserId()] = {}
    embodiments[getUserId()][modeId] = data
    localStorage.setItem('cloud_embodiments', JSON.stringify(embodiments))
    return { success: true }
  } catch (err) {
    console.error('Failed to save embodiment:', err)
    return { success: false, error: String(err) }
  }
}

/**
 * Load embodiment choice
 */
export async function loadEmbodiment(modeId: string): Promise<any | null> {
  try {
    const embodiments = JSON.parse(localStorage.getItem('cloud_embodiments') || '{}')
    return embodiments[getUserId()]?.[modeId] || null
  } catch (err) {
    console.error('Failed to load embodiment:', err)
    return null
  }
}

/**
 * Save user preferences
 */
export async function savePreferences(prefs: {
  theme?: 'light' | 'dark'
  notifications?: boolean
  timeZone?: string
}) {
  try {
    const allPrefs = JSON.parse(localStorage.getItem('cloud_preferences') || '{}')
    allPrefs[getUserId()] = { ...allPrefs[getUserId()], ...prefs }
    localStorage.setItem('cloud_preferences', JSON.stringify(allPrefs))
    return { success: true }
  } catch (err) {
    console.error('Failed to save preferences:', err)
    return { success: false, error: String(err) }
  }
}

/**
 * Load user preferences
 */
export async function loadPreferences(): Promise<any> {
  try {
    const allPrefs = JSON.parse(localStorage.getItem('cloud_preferences') || '{}')
    return allPrefs[getUserId()] || {}
  } catch (err) {
    console.error('Failed to load preferences:', err)
    return {}
  }
}

/**
 * Sync data with backend (placeholder for future)
 */
export async function syncToBackend() {
  // For MVP: no-op
  // In production: POST /api/sync with all local data
  console.log('Sync would send to backend:', {
    userId: getUserId(),
    sessions: JSON.parse(localStorage.getItem('cloud_sessions') || '[]'),
    embodiments: JSON.parse(localStorage.getItem('cloud_embodiments') || '{}'),
    preferences: JSON.parse(localStorage.getItem('cloud_preferences') || '{}'),
  })
}
