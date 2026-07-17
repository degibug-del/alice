'use client'

import { useEffect, useRef } from 'react'

// the one ornament. glimmer ⟺ love (engaged presence) — moving the mouse,
// scrolling, or touching brightens and thickens the bar, then it settles back.
// the loop sleeps when the bar is at rest and wakes on the next touch, so an
// idle page costs nothing.


const RAINBOW = 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)'

export default function LiveBar() {
  const mx = useRef(0.5)
  const love = useRef(0)
  const bar = useRef<HTMLDivElement | null>(null)
  const glim = useRef<HTMLDivElement | null>(null)
  const glow = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let raf = 0, running = false, lastX = 0.5, lastT = 0

    const settle = () => {
      // final resting state, exactly the cold bar
      if (bar.current) { bar.current.style.height = '3px'; bar.current.style.filter = 'saturate(0.82) brightness(1)' }
      if (glim.current) glim.current.style.opacity = '0'
      if (glow.current) glow.current.style.opacity = '0'
    }

    const loop = (t: number) => {
      const dt = Math.min(100, lastT ? t - lastT : 16.7)
      lastT = t
      // time-based settling: the same feel at 60 or 120 Hz (0.95/frame at 60fps)
      love.current *= Math.pow(0.95, dt / 16.7)
      const e = love.current
      if (e < 0.002) { love.current = 0; running = false; lastT = 0; settle(); return }
      if (bar.current) {
        bar.current.style.height = `${(3 + e * 4.6).toFixed(2)}px`
        bar.current.style.filter = `saturate(${(0.82 + e * 1.0).toFixed(2)}) brightness(${(1 + e * 0.22).toFixed(2)})`
      }
      if (glim.current) glim.current.style.opacity = e.toFixed(3)
      if (glow.current) { glow.current.style.left = `${(mx.current * 100).toFixed(2)}%`; glow.current.style.opacity = (e * 0.85).toFixed(3) }
      raf = requestAnimationFrame(loop)
    }
    const wake = () => { if (!running) { running = true; lastT = 0; raf = requestAnimationFrame(loop) } }

    const onMove = (e: PointerEvent) => {
      const x = e.clientX / Math.max(1, window.innerWidth)
      love.current = Math.min(1, love.current + Math.min(0.5, Math.abs(x - lastX) * 6 + 0.04))
      mx.current = x; lastX = x
      wake()
    }
    // touch parity: a tap is presence too — phones get the same answer as mice.
    // mouse clicks are excluded so the desktop feel stays exactly as it was.
    const onDown = (e: PointerEvent) => {
      const x = e.clientX / Math.max(1, window.innerWidth)
      mx.current = x; lastX = x
      if (e.pointerType !== 'mouse') love.current = Math.min(1, love.current + 0.35)
      wake()
    }
    const onScroll = () => { love.current = Math.min(1, love.current + 0.16); wake() }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('scroll', onScroll, { passive: true })
    settle()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <>
      <div ref={bar} aria-hidden style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, overflow: 'hidden', transition: 'height .25s ease-out', zIndex: 5, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', inset: 0, background: RAINBOW }} />
        <div ref={glim} style={{ position: 'absolute', inset: 0, opacity: 0 }}>
          <div style={{ position: 'absolute', top: 0, bottom: 0, width: '34%', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.7),transparent)', animation: 'glimSweep 2.88s linear infinite' }} />
          <span style={{ position: 'absolute', left: '24%', top: '50%', width: 3, height: 3, marginTop: -1.5, borderRadius: '50%', background: '#fff', animation: 'twinkle 1.3s ease-in-out infinite' }} />
          <span style={{ position: 'absolute', left: '57%', top: '50%', width: 3, height: 3, marginTop: -1.5, borderRadius: '50%', background: '#fff', animation: 'twinkle 1.7s ease-in-out .5s infinite' }} />
          <span style={{ position: 'absolute', left: '81%', top: '50%', width: 3, height: 3, marginTop: -1.5, borderRadius: '50%', background: '#fff', animation: 'twinkle 1.1s ease-in-out .9s infinite' }} />
        </div>
        <div ref={glow} style={{ position: 'absolute', top: '-60%', height: '220%', width: 130, transform: 'translateX(-50%)', background: 'radial-gradient(closest-side, rgba(255,255,255,0.95), transparent)', opacity: 0, pointerEvents: 'none' }} />
      </div>

      <style>{`
        @keyframes glimSweep { from { transform: translateX(-130%) } to { transform: translateX(380%) } }
        @keyframes twinkle { 0%,100% { opacity: 0; transform: scale(.6) } 50% { opacity: 1; transform: scale(1.6) } }
      `}</style>
    </>
  )
}
