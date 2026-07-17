'use client'

import Link from 'next/link'

const MODES = [
  { name: 'Ground', color: '#1e3a8a', desc: 'Foundation', href: '/modes/ground' },
  { name: 'Know', color: '#2563eb', desc: 'Clarity', href: '/modes/know' },
  { name: 'See', color: '#06b6d4', desc: 'Perception', href: '/modes/see' },
  { name: 'Flow', color: '#14b8a6', desc: 'Navigation', href: '/modes/flow' },
  { name: 'Grow', color: '#22c55e', desc: 'Creation', href: '/modes/grow' },
  { name: 'Ignite', color: '#84cc16', desc: 'Action', href: '/modes/ignite' },
  { name: 'Learn', color: '#eab308', desc: 'Discovery', href: '/modes/learn' },
  { name: 'Connect', color: '#f59e0b', desc: 'Relationship', href: '/modes/connect' },
  { name: 'Transform', color: '#ea8c55', desc: 'Change', href: '/modes/transform' },
  { name: 'Integrate', color: '#ef4444', desc: 'Wholeness', href: '/modes/integrate' },
  { name: 'Receive', color: '#ec4899', desc: 'Receptivity', href: '/modes/receive' },
  { name: 'Reflect', color: '#db2777', desc: 'Introspection', href: '/modes/reflect' },
]

export default function HomeDemo() {
  return (
    <div style={{ background: '#f4f4f1', minHeight: '100vh', fontFamily: 'var(--font-mono), monospace', display: 'flex', flexDirection: 'column' }}>
      {/* Nav */}
      <nav style={{ padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e5e5e0' }}>
        <div style={{ fontWeight: 600, fontSize: 14, color: '#18181a' }}>phronesis</div>
        <div style={{ display: 'flex', gap: 20 }}>
          <Link href="/work/build" style={{ fontSize: 12, color: '#6b6b64', textDecoration: 'none' }}>build</Link>
          <Link href="/work-with-diego" style={{ fontSize: 12, color: '#6b6b64', textDecoration: 'none' }}>work</Link>
          <Link href="/courses/m01-the-ground-state-of-mind" style={{ fontSize: 12, color: '#6b6b64', textDecoration: 'none' }}>learn</Link>
        </div>
      </nav>

      {/* Hero: Logo + Modes */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 40px' }}>
        
        {/* Logo/Wheel */}
        <div style={{ maxWidth: 500, marginBottom: 60 }}>
          <img 
            src="/wheel.png" 
            alt="Phronesis Wheel" 
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>

        {/* Tagline */}
        <div style={{ textAlign: 'center', marginBottom: 60, maxWidth: 600 }}>
          <h1 style={{ fontSize: 32, fontWeight: 400, margin: '0 0 16px 0', color: '#18181a', letterSpacing: '-0.02em' }}>
            phronesis
          </h1>
          <p style={{ fontSize: 14, color: '#6b6b64', lineHeight: 1.8, margin: 0 }}>
            12 modes of engagement. clarity through entanglement. work that holds.
          </p>
        </div>

        {/* Modes Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, maxWidth: 800, width: '100%' }}>
          {MODES.map(mode => (
            <Link 
              key={mode.name}
              href={mode.href}
              style={{
                padding: 20,
                background: '#fff',
                border: `2px solid ${mode.color}`,
                borderRadius: 8,
                textDecoration: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = `${mode.color}08`
                e.currentTarget.style.transform = 'scale(1.05)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = '#fff'
                e.currentTarget.style.transform = 'scale(1)'
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: mode.color, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                {mode.name}
              </div>
              <div style={{ fontSize: 11, color: '#6b6b64' }}>
                {mode.desc}
              </div>
            </Link>
          ))}
        </div>

        {/* Footer */}
        <div style={{ marginTop: 80, textAlign: 'center', fontSize: 11, color: '#9a988f' }}>
          <p>click any mode to enter. all 12 are equal. all lead back to center.</p>
        </div>
      </div>
    </div>
  )
}
