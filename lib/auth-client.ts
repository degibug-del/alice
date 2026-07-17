/**
 * Client-side auth for Spectral Grammar
 * Simple session-based auth (no third-party required)
 */

export interface AuthSession {
  userId: string
  sessionId: string
  createdAt: number
  expiresAt: number
}

const SESSION_KEY = 'spectral_session'
const USER_KEY = 'spectral_user_id'

/**
 * Generate a simple user ID (for MVP, just use device fingerprint)
 */
function generateUserId(): string {
  const stored = localStorage.getItem(USER_KEY)
  if (stored) return stored

  // Simple fingerprint: browser + screen size + language + timezone
  const fingerprint = [
    navigator.userAgent.substring(0, 50),
    window.screen.width + 'x' + window.screen.height,
    navigator.language,
    new Date().getTimezoneOffset(),
  ].join('|')

  // Hash it (simple)
  let hash = 0
  for (let i = 0; i < fingerprint.length; i++) {
    hash = ((hash << 5) - hash) + fingerprint.charCodeAt(i)
    hash = hash & hash // Convert to 32bit integer
  }

  const userId = 'user_' + Math.abs(hash).toString(36)
  localStorage.setItem(USER_KEY, userId)
  return userId
}

/**
 * Create a session
 */
export function createSession(): AuthSession {
  const userId = generateUserId()
  const sessionId = 'sess_' + Math.random().toString(36).substring(2, 15)
  const now = Date.now()
  const expiresAt = now + 30 * 24 * 60 * 60 * 1000 // 30 days

  const session: AuthSession = {
    userId,
    sessionId,
    createdAt: now,
    expiresAt,
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

/**
 * Get current session (or create if doesn't exist)
 */
export function getOrCreateSession(): AuthSession {
  const stored = localStorage.getItem(SESSION_KEY)

  if (stored) {
    try {
      const session = JSON.parse(stored) as AuthSession
      if (session.expiresAt > Date.now()) {
        return session
      }
    } catch (err) {
      console.error('Failed to parse session:', err)
    }
  }

  // Create new session if missing or expired
  return createSession()
}

/**
 * Get current user ID
 */
export function getUserId(): string {
  return getOrCreateSession().userId
}

/**
 * Get current session ID
 */
export function getSessionId(): string {
  return getOrCreateSession().sessionId
}

/**
 * Clear session (logout)
 */
export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
  localStorage.removeItem(USER_KEY)
}

/**
 * Check if session is valid
 */
export function isSessionValid(): boolean {
  const session = getOrCreateSession()
  return session.expiresAt > Date.now()
}
