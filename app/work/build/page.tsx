'use client'

import Link from 'next/link'
import React from 'react'

export default function Build() {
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

      <div style={{ flex: 1, padding: '44px 40px', maxWidth: 680, margin: '0 auto', width: '100%' }}>
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 28, fontWeight: 400, color: '#14b8a6', marginBottom: 14, letterSpacing: '-0.03em' }}>
            one feature.<br />in your product.
          </h1>
          <p style={{ fontSize: 12, color: '#6a6864', lineHeight: 1.85, borderLeft: '2px solid #14b8a6', paddingLeft: 12 }}>
            one working ai thing — agent, search, support, automation — wired into the app you already run. scoped together, built into the code, deployed live.
          </p>
        </div>

        <div style={{ background: '#ffffff', border: '0.5px solid #e6e4de', padding: 24, marginBottom: 32, borderLeft: '3px solid #14b8a6' }}>
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 10, color: '#14b8a6', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 12, fontWeight: 500 }}>what you get</p>
            <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>one feature</span>, scoped with you</li>
              <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>live in 7 days</span> — in your product</li>
              <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>$3,500 flat</span></li>
              <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>doesn't ship? full refund.</span></li>
            </ul>
          </div>
          <p style={{ fontSize: 11, color: '#9a9890', margin: 0 }}>bigger things by quote. this is for a single, real, bounded integration.</p>
        </div>

        <div style={{ marginBottom: 40 }}>
          <p style={{ fontSize: 10, color: '#14b8a6', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 12, fontWeight: 500 }}>examples</p>
          <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>support that knows your docs</span> — answers from your own content</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>semantic search</span> — understands meaning, not keywords</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>ticket agent</span> — reads, drafts reply, proposes change</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>quiet automation</span> — classifies, routes, acts</li>
          </ul>
        </div>

        <div style={{ marginBottom: 40 }}>
          <p style={{ fontSize: 10, color: '#14b8a6', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 12, fontWeight: 500 }}>how it works</p>
          <ol style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>1. scope:</span> tell me what your app does and the one thing it should do</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>2. fit:</span> we agree it fits $3,500 or walk away</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>3. build:</span> i build it into your codebase and ship it live</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>4. guarantee:</span> doesn't ship? full refund</li>
          </ol>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 40 }}>
          <a href="/work/connect?build=1" style={{ textDecoration: 'none', color: '#18181a', fontSize: 12, padding: '8px 14px', border: '0.5px solid #18181a', display: 'inline-block', cursor: 'pointer' }}>
            start a build
          </a>
          <a href="/work/connect?build=1" style={{ textDecoration: 'none', color: '#9a9890', fontSize: 12, display: 'inline-block' }}>
            or ask questions first →
          </a>
        </div>

        <div style={{ borderTop: '0.5px solid #e6e4de', paddingTop: 20 }}>
          <p style={{ fontSize: 11, color: '#9a9890', margin: 0, lineHeight: 1.7 }}>form sends a request. i'll reply within a day with scope and price.</p>
        </div>
      </div>
    </div>
  )
}
