'use client'

import { useEffect, useState } from 'react'
import { API_ENDPOINTS } from '@/lib/api-config'

interface Tier {
  name: string
  price: number
  description: string
  features: string[]
}

export default function PricingPage() {
  const [tiers, setTiers] = useState<Record<string, Tier>>({})
  const [userTier, setUserTier] = useState<string>('free')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch tiers
    fetch(API_ENDPOINTS.tiers)
      .then(r => r.json())
      .then(setTiers)

    // Check user subscription status
    const userId = localStorage.getItem('user_id')
    if (userId) {
      fetch(API_ENDPOINTS.status(userId))
        .then(r => r.json())
        .then(data => setUserTier(data.tier))
    }

    setLoading(false)
  }, [])

  const handleCheckout = async (tier: 'pro' | 'plus') => {
    const userId = localStorage.getItem('user_id')
    const email = localStorage.getItem('user_email')

    if (!userId || !email) {
      window.location.href = '/login'
      return
    }

    const response = await fetch(API_ENDPOINTS.checkout, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, email, tier }),
    })

    const { checkoutUrl } = await response.json()
    window.location.href = checkoutUrl
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <p>Loading pricing...</p>
      </div>
    )
  }

  return (
    <div style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1a2f4a 100%)', minHeight: '100vh', color: 'white', padding: '60px 20px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <h1 style={{ fontSize: 48, fontWeight: 300, margin: '0 0 12px 0', letterSpacing: '-0.03em' }}>
            Simple Pricing
          </h1>
          <p style={{ fontSize: 18, color: '#cbd5e1', maxWidth: 600, margin: '0 auto', lineHeight: 1.8 }}>
            Start free. Upgrade anytime. Access the clarity tools that work for you.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 32, marginBottom: 60 }}>
          {Object.entries(tiers).map(([key, tier]) => (
            <div
              key={key}
              style={{
                background: key === 'pro' ? 'linear-gradient(135deg, #1a2f4a 0%, #1e3a5f 100%)' : '#1a2f4a',
                border: key === 'pro' ? '2px solid #2563eb' : '1px solid #334155',
                borderRadius: 12,
                padding: 40,
                display: 'flex',
                flexDirection: 'column',
                transform: key === 'pro' ? 'scale(1.05)' : 'none',
              }}
            >
              {key === 'pro' && (
                <div style={{ background: '#2563eb', padding: '4px 12px', borderRadius: 4, display: 'inline-block', width: 'fit-content', marginBottom: 12 }}>
                  <p style={{ fontSize: 11, fontWeight: 600, margin: 0, textTransform: 'uppercase' }}>Popular</p>
                </div>
              )}

              <h3 style={{ fontSize: 24, fontWeight: 600, margin: '0 0 8px 0' }}>{tier.name}</h3>
              <p style={{ fontSize: 14, color: '#cbd5e1', margin: '0 0 24px 0' }}>{tier.description}</p>

              <div style={{ marginBottom: 32 }}>
                <p style={{ fontSize: 44, fontWeight: 300, margin: '0 0 4px 0' }}>
                  ${tier.price}<span style={{ fontSize: 20, color: '#6b7280' }}>/mo</span>
                </p>
              </div>

              {userTier === key && (
                <div style={{ background: '#22c55e20', border: '1px solid #22c55e40', padding: 12, borderRadius: 6, marginBottom: 24, textAlign: 'center', fontSize: 12, color: '#22c55e' }}>
                  ✓ Your Current Plan
                </div>
              )}

              <button
                onClick={() => handleCheckout(key as 'pro' | 'plus')}
                disabled={userTier === key}
                style={{
                  padding: '12px 24px',
                  background: userTier === key ? '#334155' : key === 'pro' ? '#2563eb' : '#f59e0b',
                  color: 'white',
                  border: 'none',
                  borderRadius: 6,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: userTier === key ? 'default' : 'pointer',
                  opacity: userTier === key ? 0.6 : 1,
                  marginBottom: 24,
                }}
              >
                {userTier === key ? 'Current Plan' : `Subscribe to ${tier.name}`}
              </button>

              <div style={{ flex: 1 }}>
                {tier.features.map((feature, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                    <span style={{ color: '#22c55e' }}>✓</span>
                    <span style={{ fontSize: 14, color: '#cbd5e1' }}>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', paddingTop: 40, borderTop: '1px solid #334155' }}>
          <p style={{ fontSize: 14, color: '#6b7280', margin: 0 }}>
            All tiers include email support. Plus includes priority support and full API access.
          </p>
        </div>
      </div>
    </div>
  )
}
