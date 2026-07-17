/**
 * Subscription feature access control
 * Tier-based feature gating for the platform
 */

import React from 'react'
import { API_ENDPOINTS } from './api-config'

export type Tier = 'free' | 'pro' | 'plus'

export type Feature =
  | 'core-analysis'
  | 'phronesis-modes'
  | 'personal-analytics'
  | 'meditation-protocols'
  | 'binaural-beats'
  | 'advanced-recommendations'
  | 'weekly-reports'
  | 'email-support'
  | 'vegan-pair-profiler'
  | 'full-model'
  | 'ai-coaching'
  | 'priority-support'
  | 'custom-protocols'
  | 'team-features'
  | 'api-access'
  | 'data-export'

const TIER_FEATURES: Record<Tier, Feature[]> = {
  free: [
    'core-analysis',
    'phronesis-modes',
    'personal-analytics',
  ],
  pro: [
    'core-analysis',
    'phronesis-modes',
    'personal-analytics',
    'meditation-protocols',
    'binaural-beats',
    'advanced-recommendations',
    'weekly-reports',
    'email-support',
  ],
  plus: [
    'core-analysis',
    'phronesis-modes',
    'personal-analytics',
    'meditation-protocols',
    'binaural-beats',
    'advanced-recommendations',
    'weekly-reports',
    'email-support',
    'vegan-pair-profiler',
    'full-model',
    'ai-coaching',
    'priority-support',
    'custom-protocols',
    'team-features',
    'api-access',
    'data-export',
  ],
}

/**
 * Check if a tier has access to a feature
 */
export function hasFeature(tier: Tier | undefined, feature: Feature): boolean {
  if (!tier) return false
  return TIER_FEATURES[tier].includes(feature)
}

/**
 * Get the minimum tier required for a feature
 */
export function getMinimumTierForFeature(feature: Feature): Tier {
  if (TIER_FEATURES.free.includes(feature)) return 'free'
  if (TIER_FEATURES.pro.includes(feature)) return 'pro'
  return 'plus'
}

/**
 * Get all features for a tier
 */
export function getTierFeatures(tier: Tier): Feature[] {
  return TIER_FEATURES[tier]
}

/**
 * Get tier upgrade path
 */
export function upgradePathForFeature(currentTier: Tier, feature: Feature): Tier | null {
  if (hasFeature(currentTier, feature)) return null

  const minimumTier = getMinimumTierForFeature(feature)
  return minimumTier
}

/**
 * Hook: Check subscription status (client-side)
 */
export async function checkSubscription(userId: string): Promise<{
  tier: Tier
  status: string
  renewalDate?: number
}> {
  try {
    const response = await fetch(API_ENDPOINTS.status(userId))
    return response.json()
  } catch (err) {
    console.error('Error checking subscription:', err)
    return { tier: 'free', status: 'active' }
  }
}

/**
 * Hook: Load subscription on mount
 */
export function useSubscription() {
  const [tier, setTier] = React.useState<Tier>('free')
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const userId = localStorage.getItem('user_id')
    if (userId) {
      checkSubscription(userId)
        .then(data => setTier(data.tier as Tier))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  return { tier, loading, hasFeature: (feature: Feature) => hasFeature(tier, feature) }
}
