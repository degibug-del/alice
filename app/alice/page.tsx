import { Metadata } from 'next'
import AlicePageContent from '@/components/AlicePageContent'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Alice — Phronesis',
  description: 'Ask Alice. She listens, measures clarity via Spectral Grammar, and routes you to the mode that helps.',
}

export default function AlicePage() {
  return (
    <div style={{ background: '#f4f4f1', minHeight: '100vh', padding: '60px 40px', fontFamily: 'var(--font-mono), monospace' }}>
      <Link href="/" style={{ color: '#18181a', textDecoration: 'none', fontWeight: 600, marginBottom: 40, display: 'block' }}>
        ← back to phronesis
      </Link>

      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ marginBottom: 60, paddingBottom: 40, borderBottom: '2px solid #2563eb' }}>
          <h1 style={{ fontSize: 48, fontWeight: 400, color: '#18181a', marginBottom: 12, letterSpacing: '-0.03em' }}>
            Alice
          </h1>
          <p style={{ fontSize: 16, color: '#2563eb', fontWeight: 600, marginBottom: 24 }}>
            Your AI Router
          </p>
          <p style={{ fontSize: 14, color: '#6b6b64', lineHeight: 1.8 }}>
            Alice reads what you're asking. She measures the clarity of your ask via Spectral Grammar.
            Then she routes you to the phronesis mode that helps you most.
            <br />
            <br />
            Your clarity determines your path.
          </p>
        </div>

        <AlicePageContent />

        <div style={{ background: '#2563eb08', padding: 40, borderRadius: 8, border: '1px solid #2563eb20', marginTop: 40, textAlign: 'center' }}>
          <p style={{ fontSize: 12, color: '#6b6b64', fontStyle: 'italic', margin: 0 }}>
            Alice measures your ask's spectral clarity and routes you toward resolution.
            <br />
            The clearer you ask, the faster you resolve.
          </p>
        </div>
      </div>
    </div>
  )
}
