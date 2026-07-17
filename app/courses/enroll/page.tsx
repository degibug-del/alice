'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function EnrollConfirmation() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Send email via API
      const response = await fetch('/api/send-course-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      if (response.ok) {
        console.log(`Course sent to: ${email}`)
      }
    } catch (error) {
      console.error('Email send failed (offline mode):', error)
    }

    // Trigger PDF download immediately
    const link = document.createElement('a')
    link.href = '/phronesis-design-textbook.pdf'
    link.download = 'Phronesis-Design-Textbook.pdf'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    setSubmitted(true)
    setIsLoading(false)
  }

  return (
    <main style={{
      minHeight: '100vh',
      background: '#fafaf8',
      padding: '60px 40px',
      fontFamily: 'var(--font-mono), "SF Mono", ui-monospace, Menlo, monospace',
      fontSize: '13px',
      color: '#18181a',
      lineHeight: '1.6',
    }}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        {!submitted ? (
          <>
            <div style={{ textAlign: 'center', marginBottom: '60px' }}>
              <h1 style={{
                fontSize: '2.8em',
                fontWeight: 300,
                marginBottom: '16px',
                letterSpacing: '-0.02em',
              }}>
                Welcome to Phronesis Design
              </h1>
              <p style={{ fontSize: '16px', color: '#6b6b64', marginBottom: '32px' }}>
                Your payment was successful. Complete the form below to receive the textbook PDF and course access.
              </p>
            </div>

            <div style={{
              background: 'white',
              padding: '48px',
              borderRadius: '8px',
              border: '1px solid #e5e5e0',
              marginBottom: '40px',
            }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '24px', color: '#18181a' }}>
                What you get
              </h2>

              <ul style={{ marginBottom: '32px', paddingLeft: '20px' }}>
                <li style={{ marginBottom: '12px', color: '#6b6b64' }}>
                  <strong>📖 10 Complete modules</strong> — ground state, displacement, entanglement, practical protocols
                </li>
                <li style={{ marginBottom: '12px', color: '#6b6b64' }}>
                  <strong>📥 PDF textbook</strong> — downloadable, formatted, ready to annotate
                </li>
                <li style={{ marginBottom: '12px', color: '#6b6b64' }}>
                  <strong>✏️ Worksheets & exercises</strong> — apply the framework to your own work and life
                </li>
                <li style={{ marginBottom: '12px', color: '#6b6b64' }}>
                  <strong>∞ Lifetime access</strong> — all updates and materials released going forward
                </li>
              </ul>

              <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '24px', color: '#18181a' }}>
                Enter your email
              </h2>

              <form onSubmit={handleSubmit} style={{ marginBottom: '24px' }}>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d8d6cd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    marginBottom: '16px',
                    fontFamily: 'inherit',
                  }}
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    background: isLoading ? '#9a988f' : '#1e3a8a',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    width: '100%',
                  }}
                >
                  {isLoading ? 'Sending...' : '📥 Download textbook & send to email'}
                </button>
              </form>

              <p style={{ fontSize: '12px', color: '#9a988f', textAlign: 'center', marginTop: '24px' }}>
                Your PDF will download immediately. We'll also email it to you for safekeeping.
              </p>
            </div>

            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '24px', color: '#18181a' }}>
                Preview the course now
              </h2>
              <Link
                href="/courses/phronesis-design"
                style={{
                  display: 'inline-block',
                  background: '#1e3a8a',
                  color: 'white',
                  padding: '16px 32px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: '14px',
                  marginRight: '12px',
                  marginBottom: '12px',
                }}
              >
                Read the preview →
              </Link>
            </div>
          </>
        ) : (
          <>
            <div style={{ textAlign: 'center' }}>
              <h1 style={{
                fontSize: '2.4em',
                fontWeight: 300,
                marginBottom: '24px',
                letterSpacing: '-0.02em',
              }}>
                ✓ All set
              </h1>
              <p style={{ fontSize: '16px', color: '#6b6b64', marginBottom: '16px' }}>
                Your textbook PDF is downloading now.
              </p>
              <p style={{ fontSize: '14px', color: '#6b6b64', marginBottom: '40px', maxWidth: '500px', margin: '0 auto 40px' }}>
                We've also emailed the course materials to <strong>{email}</strong>. You can access all 10 modules anytime at phronesis.world.
              </p>

              <div style={{
                background: 'white',
                padding: '40px',
                borderRadius: '8px',
                border: '1px solid #e5e5e0',
                marginBottom: '40px',
              }}>
                <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '24px', color: '#18181a' }}>
                  Start exploring
                </h2>
                <Link
                  href="/courses/phronesis-design"
                  style={{
                    display: 'inline-block',
                    background: '#1e3a8a',
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: '6px',
                    textDecoration: 'none',
                    fontWeight: 600,
                    fontSize: '14px',
                    marginRight: '12px',
                  }}
                >
                  📖 Full course outline
                </Link>
                <Link
                  href="/modes/ground"
                  style={{
                    display: 'inline-block',
                    background: 'transparent',
                    color: '#1e3a8a',
                    border: '2px solid #1e3a8a',
                    padding: '10px 22px',
                    borderRadius: '6px',
                    textDecoration: 'none',
                    fontWeight: 600,
                    fontSize: '14px',
                  }}
                >
                  Explore the wheel
                </Link>
              </div>

              <div style={{
                background: '#f0f8ff',
                padding: '24px',
                borderRadius: '8px',
                border: '1px solid #d8d6cd',
                marginBottom: '24px',
              }}>
                <p style={{ fontSize: '12px', color: '#6b6b64', margin: 0 }}>
                  <strong>What's next?</strong> The textbook is structured to read sequentially, but you can jump to any module that speaks to you. Module 1 covers the foundational concepts. Module 10 is the practical return and healing protocols.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
