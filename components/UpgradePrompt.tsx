'use client'

import { type Tier } from '@/lib/subscription-access'

interface UpgradePromptProps {
  tier: Tier
  currentTier?: Tier
  feature: string
}

export default function UpgradePrompt({ tier, currentTier = 'free', feature }: UpgradePromptProps) {
  const handleUpgrade = () => {
    window.location.href = '/pricing'
  }

  const tierDescriptions = {
    pro: '$20/month',
    plus: '$200/month - Full Phronesis Access',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', padding: '40px 20px', background: 'linear-gradient(135deg, #1a2f4a 0%, #1e3a5f 100%)', borderRadius: 8 }}>
      <div style={{ textAlign: 'center', maxWidth: 400 }}>
        <div style={{ fontSize: 60, marginBottom: 20 }}>🔐</div>

        <h2 style={{ fontSize: 28, fontWeight: 600, color: 'white', margin: '0 0 12px 0', letterSpacing: '-0.02em' }}>
          {feature} is a {tier} feature
        </h2>

        <p style={{ fontSize: 14, color: '#cbd5e1', margin: '0 0 24px 0', lineHeight: 1.8 }}>
          Unlock advanced practices, AI coaching, and the full Phronesis ecosystem with an upgrade.
        </p>

        <div style={{ background: '#0f172a', padding: 20, borderRadius: 8, marginBottom: 24 }}>
          <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', margin: '0 0 8px 0' }}>
            Available on:
          </p>
          <p style={{ fontSize: 18, fontWeight: 600, color: tier === 'pro' ? '#2563eb' : '#f59e0b', margin: 0 }}>
            {tier === 'pro' ? 'Pro' : 'Plus'} — {tierDescriptions[tier as 'pro' | 'plus']}
          </p>
        </div>

        <button
          onClick={handleUpgrade}
          style={{
            width: '100%',
            padding: '14px 24px',
            background: tier === 'pro' ? '#2563eb' : '#f59e0b',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            marginBottom: 12,
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.opacity = '0.9'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.opacity = '1'
          }}
        >
          View Pricing Plans
        </button>

        <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
          Cancel anytime. No lock-in contract.
        </p>
      </div>
    </div>
  )
}
