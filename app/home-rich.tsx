'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'

const MODE_COLORS = [
  '#C43828','#D96820','#E8B020','#C8D840',
  '#58C048','#38A870','#4890B8','#6070C0',
  '#4858A8','#303888','#B878A8','#D83888',
]

const MODE_NAMES = [
  'ground','know','see','flow','grow','ignite',
  'learn','connect','transform','integrate','receive','reflect',
]

function PhronesisWheel() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const cx = 130, cy = 130
    const R_out = 122, R_in = 58
    const SEG = (2 * Math.PI) / 12
    const GAP = 0.018

    for (let i = 0; i < 12; i++) {
      const a1 = -Math.PI / 2 + i * SEG + GAP
      const a2 = -Math.PI / 2 + (i + 1) * SEG - GAP
      ctx.beginPath()
      ctx.arc(cx, cy, R_out, a1, a2)
      ctx.arc(cx, cy, R_in, a2, a1, true)
      ctx.closePath()
      ctx.fillStyle = MODE_COLORS[i]
      ctx.fill()
    }

    ctx.beginPath()
    ctx.arc(cx, cy, R_in - 1, 0, 2 * Math.PI)
    ctx.fillStyle = '#080806'
    ctx.fill()
  }, [])

  function handleClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left - 130
    const y = e.clientY - rect.top - 130
    const dist = Math.sqrt(x * x + y * y)
    if (dist < 58 || dist > 122) return
    const angle = Math.atan2(y, x) * (180 / Math.PI) + 90
    const segment = Math.floor(((angle + 360) % 360) / 30)
    if (segment < MODE_NAMES.length) {
      window.location.href = `/modes/${MODE_NAMES[segment]}`
    }
  }

  return (
    <canvas
      ref={canvasRef}
      width={260}
      height={260}
      onClick={handleClick}
      style={{ display: 'block', cursor: 'pointer' }}
    />
  )
}

export default function HomeRich() {
  return (
    <div style={{ background: '#fafaf8', color: '#18181a', minHeight: '100vh', fontFamily: 'var(--font-mono), monospace', display: 'flex', flexDirection: 'column' }}>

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

      <div style={{ display: 'flex', alignItems: 'center', padding: '44px 40px 36px', gap: 52, flex: 1 }}>
        <div style={{ flexShrink: 0 }}>
          <PhronesisWheel />
        </div>

        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 10, color: '#C43828', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 18, fontWeight: 500 }}>
            ask → resolve
          </p>
          <h1 style={{ fontSize: 28, color: '#14120e', letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 16, fontWeight: 400 }}>
            12 frequencies.<br />
            one wheel.<br />
            <span style={{ color: '#787268' }}>all coherence.</span>
          </h1>
          <p style={{ fontSize: 12, color: '#6a6864', lineHeight: 1.85, marginBottom: 30, maxWidth: 300, borderLeft: '2px solid #e6e4de', paddingLeft: 12 }}>
            Build one feature into your product — shipped in 7 days, $3,500 flat. Or enter the mode that matches where you are right now.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Link href="/work/build" style={{ textDecoration: 'none', color: '#18181a', fontSize: 12, display: 'flex', alignItems: 'baseline', gap: 6 }}>
              build with intention →
              <span style={{ fontSize: 10, color: '#b0aca4' }}>$3,500 · 7 days · ship or refund</span>
            </Link>
            <Link href="/work-with-diego" style={{ textDecoration: 'none', color: '#8a8880', fontSize: 12 }}>
              work with diego →
            </Link>
            <Link href="/courses/m01-the-ground-state-of-mind" style={{ textDecoration: 'none', color: '#8a8880', fontSize: 12 }}>
              take the course free →
            </Link>
          </div>
        </div>
      </div>

      <div style={{ borderTop: '0.5px solid #e6e4de' }}>
        <div style={{ padding: '13px 40px', display: 'flex', justifyContent: 'space-between' }}>
          {MODE_NAMES.map((name, i) => (
            <Link key={name} href={`/modes/${name}`} style={{ textDecoration: 'none', fontSize: 9, letterSpacing: '0.05em', fontWeight: 500, color: MODE_COLORS[i] }}>
              {name}
            </Link>
          ))}
        </div>
      </div>

    </div>
  )
}
