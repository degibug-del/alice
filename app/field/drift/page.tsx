'use client'

import { useEffect, useRef, useState } from 'react'

// drift · space navigation game
// pilot through the cosmos, avoid obstacles, maintain trajectory
// numbers, colors, sound, control

const SPECTRUM = 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)'
const COLORS = ['#db3a2a', '#e87f36', '#f3c03e', '#a4d656', '#5fbd48', '#44b08a', '#3a93c9', '#3a6fbe', '#2f4f8e', '#d98cb3', '#e84d9c']

interface Star {
  x: number
  y: number
  size: number
}

interface Asteroid {
  x: number
  y: number
  r: number
  vx: number
  vy: number
}

interface Waypoint {
  x: number
  y: number
  collected: boolean
}

export default function Drift() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [score, setScore] = useState(0)
  const [waypoints, setWaypoints] = useState(0)
  const [health, setHealth] = useState(100)

  const stateRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    thrust: 0,
    targetAngle: 0,
    velocity: 0,
    score: 0,
    health: 100,
    waypointsCollected: 0,
    stars: [] as Star[],
    asteroids: [] as Asteroid[],
    waypoints: [] as Waypoint[],
    audioContext: null as AudioContext | null,
    frameCount: 0,
    nextAsteroidTime: 0,
  })

  // Initialize
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const state = stateRef.current
    state.x = rect.width / 2
    state.y = rect.height / 2
    state.angle = 0
    state.thrust = 0

    // Generate star field
    for (let i = 0; i < 150; i++) {
      state.stars.push({
        x: Math.random() * rect.width * 5 - rect.width * 2,
        y: Math.random() * rect.height * 5 - rect.height * 2,
        size: Math.random() * 1.5,
      })
    }

    // Generate first waypoint
    state.waypoints.push({
      x: state.x + 300,
      y: state.y - 150,
      collected: false,
    })

    // Audio context (lazy init on first interaction)
    const initAudio = () => {
      if (!state.audioContext) {
        state.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      }
    }

    window.addEventListener('mousemove', initAudio)
    window.addEventListener('touchstart', initAudio)
    return () => {
      window.removeEventListener('mousemove', initAudio)
      window.removeEventListener('touchstart', initAudio)
    }
  }, [])

  // Mouse/touch rotation control
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const updateAngle = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect()
      let clientX = 0,
        clientY = 0

      if (e instanceof MouseEvent) {
        clientX = e.clientX
        clientY = e.clientY
      } else if (e.touches.length > 0) {
        clientX = e.touches[0].clientX
        clientY = e.touches[0].clientY
      }

      const x = clientX - rect.left
      const y = clientY - rect.top
      const dx = x - stateRef.current.x
      const dy = y - stateRef.current.y
      stateRef.current.targetAngle = Math.atan2(dy, dx)
    }

    canvas.addEventListener('mousemove', updateAngle)
    canvas.addEventListener('touchmove', updateAngle)
    return () => {
      canvas.removeEventListener('mousemove', updateAngle)
      canvas.removeEventListener('touchmove', updateAngle)
    }
  }, [])

  // Game loop & sound
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0

    const playTone = (frequency: number, duration: number = 0.1) => {
      const audioCtx = stateRef.current.audioContext
      if (!audioCtx) return

      const now = audioCtx.currentTime
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()

      osc.connect(gain)
      gain.connect(audioCtx.destination)

      osc.frequency.setValueAtTime(frequency, now)
      gain.gain.setValueAtTime(0.05, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

      osc.start(now)
      osc.stop(now + duration)
    }

    const draw = () => {
      const state = stateRef.current
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const W = canvas.clientWidth
      const H = canvas.clientHeight
      canvas.width = W * dpr
      canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      state.frameCount++

      // Rotation to target angle
      let angleDiff = state.targetAngle - state.angle
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2
      state.angle += angleDiff * 0.12

      // Smooth thrust
      state.thrust = Math.max(0, Math.min(1, state.thrust + 0.03))

      // Thrust forward
      const thrustStrength = state.thrust * 0.12
      state.vx += Math.cos(state.angle) * thrustStrength
      state.vy += Math.sin(state.angle) * thrustStrength

      // Drag
      state.vx *= 0.992
      state.vy *= 0.992

      // Update position
      state.x += state.vx
      state.y += state.vy

      // Velocity
      state.velocity = Math.sqrt(state.vx * state.vx + state.vy * state.vy)

      // Generate asteroids over time
      if (state.frameCount > state.nextAsteroidTime) {
        const angle = Math.random() * Math.PI * 2
        const dist = 400 + Math.random() * 200
        state.asteroids.push({
          x: state.x + Math.cos(angle) * dist,
          y: state.y + Math.sin(angle) * dist,
          r: 12 + Math.random() * 25,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
        })
        state.nextAsteroidTime = state.frameCount + 30 + Math.random() * 60
      }

      // Update asteroids & check collision
      state.asteroids = state.asteroids.filter((ast) => {
        ast.x += ast.vx
        ast.y += ast.vy

        const dx = ast.x - state.x
        const dy = ast.y - state.y
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < ast.r + 8) {
          state.health = Math.max(0, state.health - 25)
          state.vx *= -0.8
          state.vy *= -0.8
          playTone(80, 0.3)
          return false
        }

        return Math.abs(ast.x - state.x) < 900 && Math.abs(ast.y - state.y) < 900
      })

      // Check waypoint collection
      state.waypoints.forEach((wp) => {
        if (!wp.collected) {
          const dx = wp.x - state.x
          const dy = wp.y - state.y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < 40) {
            wp.collected = true
            state.waypointsCollected++
            state.score += 1000
            playTone(800, 0.4)

            // Spawn new waypoint
            const angle = Math.random() * Math.PI * 2
            state.waypoints.push({
              x: state.x + Math.cos(angle) * 350,
              y: state.y + Math.sin(angle) * 350,
              collected: false,
            })
          }
        }
      })

      // Continuous score from speed
      state.score += Math.floor(state.velocity * 2)

      // Sound from velocity
      if (state.velocity > 0.2 && state.frameCount % 12 === 0) {
        const freq = 140 + state.velocity * 180 + Math.sin(state.frameCount * 0.02) * 50
        playTone(freq, 0.07)
      }

      // Draw
      ctx.fillStyle = '#0a0a0f'
      ctx.fillRect(0, 0, W, H)

      // Draw stars (infinite scrolling)
      ctx.fillStyle = '#fff'
      state.stars.forEach((star) => {
        const x = ((star.x - state.x * 0.08) % (W * 5)) + W * 2.5
        const y = ((star.y - state.y * 0.08) % (H * 5)) + H * 2.5
        const twinkle = Math.sin(state.frameCount * 0.01 + star.x) * 0.4 + 0.6
        ctx.globalAlpha = twinkle
        ctx.fillRect(x, y, star.size, star.size)
      })
      ctx.globalAlpha = 1

      // Draw asteroids
      state.asteroids.forEach((ast) => {
        const x = ast.x - state.x + W / 2
        const y = ast.y - state.y + H / 2

        ctx.fillStyle = 'rgba(100, 100, 120, 0.7)'
        ctx.beginPath()
        ctx.arc(x, y, ast.r, 0, Math.PI * 2)
        ctx.fill()

        ctx.strokeStyle = 'rgba(150, 150, 180, 0.9)'
        ctx.lineWidth = 1.5
        ctx.stroke()
      })

      // Draw waypoints
      state.waypoints.forEach((wp) => {
        if (!wp.collected) {
          const x = wp.x - state.x + W / 2
          const y = wp.y - state.y + H / 2

          const pulse = Math.sin(state.frameCount * 0.08) * 0.5 + 0.5
          ctx.strokeStyle = `rgba(100, 200, 255, ${0.5 + pulse * 0.5})`
          ctx.lineWidth = 2.5
          ctx.beginPath()
          ctx.arc(x, y, 30, 0, Math.PI * 2)
          ctx.stroke()

          // Inner dot
          ctx.fillStyle = 'rgba(100, 200, 255, 0.8)'
          ctx.beginPath()
          ctx.arc(x, y, 5, 0, Math.PI * 2)
          ctx.fill()
        }
      })

      // Draw ship
      const shipColor = COLORS[Math.floor((state.waypointsCollected / 2) % COLORS.length)]
      ctx.save()
      ctx.translate(W / 2, H / 2)
      ctx.rotate(state.angle)

      ctx.fillStyle = shipColor
      ctx.beginPath()
      ctx.moveTo(12, 0)
      ctx.lineTo(-8, -8)
      ctx.lineTo(-4, 0)
      ctx.lineTo(-8, 8)
      ctx.closePath()
      ctx.fill()

      // Engine glow
      if (state.velocity > 0.1) {
        ctx.fillStyle = `rgba(255, 140, 0, ${Math.min(1, state.velocity * 0.6)})`
        ctx.beginPath()
        ctx.moveTo(-4, 0)
        ctx.lineTo(-12 - state.velocity * 15, -6)
        ctx.lineTo(-12 - state.velocity * 15, 6)
        ctx.closePath()
        ctx.fill()
      }

      // Trail
      ctx.strokeStyle = shipColor
      ctx.globalAlpha = 0.25
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(-state.vx * 20, -state.vy * 20)
      ctx.stroke()
      ctx.globalAlpha = 1

      ctx.restore()

      // Update UI
      setScore(state.score)
      setWaypoints(state.waypointsCollected)
      setHealth(state.health)

      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f0f', color: '#fff', padding: '30px 40px', fontFamily: 'var(--font-mono), monospace', fontSize: 13 }}>
      <header style={{ marginBottom: '40px' }}>
        <p style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }}>
          field · drift
        </p>
        <h1 style={{ fontSize: 44, fontWeight: 400, marginBottom: 12, marginTop: 8 }}>drift</h1>
        <div style={{ height: 3, borderRadius: 3, background: SPECTRUM, marginBottom: 16 }} />
        <p style={{ color: '#9a988f', lineHeight: 1.6, maxWidth: 600 }}>
          navigate through space. reach the blue waypoints. avoid asteroids. your score rises with speed and waypoints collected. survive and flow.
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '40px', maxWidth: 700 }}>
        <div style={{ padding: '16px', border: '1px solid #333', borderRadius: 8 }}>
          <div style={{ fontSize: 10, color: '#6b6b64', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 6 }}>Score</div>
          <div style={{ fontSize: 28, fontWeight: 600 }}>{score.toLocaleString()}</div>
        </div>
        <div style={{ padding: '16px', border: '1px solid #333', borderRadius: 8 }}>
          <div style={{ fontSize: 10, color: '#6b6b64', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 6 }}>Waypoints</div>
          <div style={{ fontSize: 28, fontWeight: 600 }}>{waypoints}</div>
        </div>
        <div style={{ padding: '16px', border: health > 50 ? '1px solid #44b08a' : health > 25 ? '1px solid #f3c03e' : '1px solid #db3a2a', borderRadius: 8 }}>
          <div style={{ fontSize: 10, color: '#6b6b64', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 6 }}>Health</div>
          <div style={{ fontSize: 28, fontWeight: 600, color: health > 50 ? '#44b08a' : health > 25 ? '#f3c03e' : '#db3a2a' }}>{health}</div>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '600px',
          display: 'block',
          borderRadius: 12,
          border: '1px solid #333',
          cursor: 'crosshair',
          marginBottom: '40px',
        }}
      />

      <div style={{ maxWidth: 600, color: '#9a988f', fontSize: 12, lineHeight: 1.8 }}>
        <p>
          Point your mouse to aim. Your ship thrusts toward your target. Navigate around gray asteroids—collisions damage your health. Reach the blue waypoints to score points and spawn the next one. Your score rises continuously with speed. Your ship color shifts with each waypoint reached.
        </p>
        <p>
          Keep flowing. Avoid obstacles. Reach waypoints. Watch the numbers rise. The game has teeth—you can fail. That's what makes flow real.
        </p>
      </div>
    </div>
  )
}
