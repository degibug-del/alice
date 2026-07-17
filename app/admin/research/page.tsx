import { Metadata } from 'next'
import ResearchDashboard from '@/components/ResearchDashboard'

export const metadata: Metadata = {
  title: 'Research Dashboard — Phronesis Admin',
  description: 'Track clarity-to-resolution correlation data.',
  robots: 'noindex, nofollow',
}

export default function ResearchPage() {
  return (
    <div
      style={{
        background: '#f4f4f1',
        minHeight: '100vh',
        padding: '60px 40px',
        fontFamily: 'var(--font-mono), monospace',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ marginBottom: 60, paddingBottom: 40, borderBottom: '2px solid #18181a' }}>
          <h1 style={{ fontSize: 48, fontWeight: 400, color: '#18181a', marginBottom: 12, letterSpacing: '-0.03em' }}>
            Research Dashboard
          </h1>
          <p style={{ fontSize: 14, color: '#6b6b64', lineHeight: 1.8, margin: 0 }}>
            Track how ask clarity (Spectral Grammar frequency) correlates with resolution speed and quality.
            <br />
            Hypothesis: <strong>Higher clarity → Faster resolution.</strong>
          </p>
        </div>

        <ResearchDashboard />
      </div>
    </div>
  )
}
