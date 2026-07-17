/**
 * API Configuration
 * Centralized API base URL management
 */

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.spectral-grammar.com'

export const API_ENDPOINTS = {
  // Accounts
  register: `${API_BASE_URL}/accounts/register`,
  login: `${API_BASE_URL}/accounts/login`,

  // Subscriptions
  tiers: `${API_BASE_URL}/subscriptions/tiers`,
  checkout: `${API_BASE_URL}/subscriptions/checkout`,
  status: (userId: string) => `${API_BASE_URL}/subscriptions/status/${userId}`,
  cancel: `${API_BASE_URL}/subscriptions/cancel`,

  // Database
  sessions: `${API_BASE_URL}/db/sessions`,
  embodiments: `${API_BASE_URL}/db/embodiments`,
  preferences: `${API_BASE_URL}/db/preferences`,
  testRuns: `${API_BASE_URL}/db/test-runs`,

  // Analytics
  userMetrics: (userId: string) => `${API_BASE_URL}/analytics/user/${userId}`,
  systemStats: `${API_BASE_URL}/analytics/stats`,
  modeAnalytics: (modeId: string) => `${API_BASE_URL}/analytics/mode/${modeId}`,

  // Email
  subscribe: `${API_BASE_URL}/email/subscribe`,
}
