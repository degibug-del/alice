'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { MODES, CONTENT } from './mode-config'
import { trackModeView, trackCtaClick } from '@/lib/analytics'
import SpectralAnalyzer from '@/components/SpectralAnalyzer'
import ResearchRecorder from '@/components/ResearchRecorder'

const SPECTRAL_MODES = ['know', 'learn', 'connect', 'reflect']

export default function ModePage({ slug }: { slug: keyof typeof MODES }) {
  const mode = MODES[slug]
  const content = CONTENT[slug]
  const hasSpectral = SPECTRAL_MODES.includes(slug as string)

  useEffect(() => {
    trackModeView(slug)
  }, [slug])

  const handleCtaClick = () => {
    const offeringType = slug === 'learn' ? 'learn' : slug === 'ignite' ? 'studio' : 'consulting'
    trackCtaClick(slug, offeringType, content?.cta || 'unknown')
  }

  return (
    <div style={{ background: '#fafaf8', minHeight: '100vh', fontFamily: 'var(--font-mono), monospace', display: 'flex', flexDirection: 'column' }}>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', borderBottom: '0.5px solid #e6e4de' }}>
        <Link href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 500, fontSize: 13, letterSpacing: '0.02em' }}>
          phronesis
        </Link>
        <div style={{ display: 'flex', gap: 26 }}>
          <Link href="/work/build" style={{ textDecoration: 'none', color: '#9a9890', fontSize: 11 }}>build</Link>
          <Link href="/work-with-diego" style={{ textDecoration: 'none', color: '#9a9890', fontSize: 11 }}>work</Link>
          <Link href="/courses/m01-the-ground-state-of-mind" style={{ textDecoration: 'none', color: '#9a9890', fontSize: 11 }}>learn</Link>
        </div>
      </nav>

      <div style={{ flex: 1, padding: '44px 40px', maxWidth: 720, margin: '0 auto', width: '100%' }}>
        <Link href="/" style={{ color: '#9a9890', textDecoration: 'none', fontSize: 12, marginBottom: 32, display: 'inline-block' }}>
          ← back to wheel
        </Link>

        <div style={{ marginBottom: 40, paddingBottom: 28, borderBottom: `2px solid ${mode.color}` }}>
          <h1 style={{ fontSize: 28, fontWeight: 400, color: mode.color, marginBottom: 10, letterSpacing: '-0.03em' }}>
            {mode.name}
          </h1>
          <p style={{ fontSize: 12, color: '#6a6864', fontWeight: 400, margin: 0 }}>
            {mode.desc}
          </p>
        </div>

        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 13, fontWeight: 500, color: mode.color, marginBottom: 12, letterSpacing: '0.02em', textTransform: 'uppercase' }}>Philosophy</h2>
          <p style={{ fontSize: 12, color: '#6a6864', lineHeight: 1.85, marginBottom: 24, borderLeft: `2px solid ${mode.color}`, paddingLeft: 12 }}>
            {content?.philosophy}
          </p>

          <h2 style={{ fontSize: 13, fontWeight: 500, color: mode.color, marginBottom: 12, letterSpacing: '0.02em', textTransform: 'uppercase' }}>Entry</h2>
          <p style={{ fontSize: 12, color: '#6a6864', lineHeight: 1.85, marginBottom: 24, borderLeft: `2px solid ${mode.color}`, paddingLeft: 12 }}>
            {content?.entry}
          </p>

          <Link href={content?.href || '/'} onClick={handleCtaClick} style={{ color: mode.color, fontSize: 12, textDecoration: 'none', padding: '8px 12px', border: `0.5px solid ${mode.color}`, display: 'inline-block', cursor: 'pointer', fontWeight: 500 }}>
            {content?.cta}
          </Link>
        </div>

        {hasSpectral && (
          <SpectralAnalyzer
            color={mode.color}
            placeholder={`Measure the clarity of your ${slug} experience...`}
          />
        )}

        <div style={{ borderTop: '0.5px solid #e6e4de', paddingTop: 28, marginTop: 40, textAlign: 'center' }}>
          <p style={{ fontSize: 11, color: '#9a9890', margin: 0 }}>
            one of 12 modes. all equal. all radiate from ground state.
          </p>
        </div>
      </div>

      <ResearchRecorder mode={slug} />
    </div>
  )
}
