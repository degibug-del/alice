'use client'

import { useEffect, useState } from 'react'

interface TeamMember {
  id: string
  name: string
  coherence: number
  lastUpdate: number
}

interface FieldState {
  T: number
  Q: number
  R: number
  V: number
  S: number
  coherence: number
  emotion: string
}

export default function CollectiveDashboard() {
  const [fieldState, setFieldState] = useState<FieldState | null>(null)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    { id: '1', name: 'You', coherence: 0.75, lastUpdate: Date.now() },
    { id: '2', name: 'Alice', coherence: 0.82, lastUpdate: Date.now() - 2000 },
    { id: '3', name: 'Diego', coherence: 0.88, lastUpdate: Date.now() - 5000 },
    { id: '4', name: 'Collective', coherence: 0.82, lastUpdate: Date.now() },
  ])
  const [myCoherence, setMyCoherence] = useState(0.75)

  // Fetch field state
  useEffect(() => {
    const fetchField = async () => {
      try {
        const res = await fetch('http://localhost:3001/field', { mode: 'cors' })
        if (res.ok) {
          const data = await res.json()
          setFieldState({
            T: data.T,
            Q: data.Q,
            R: data.R,
            V: data.V,
            S: data.S,
            coherence: data.coherence,
            emotion: data.emotion,
          })
        }
      } catch (e) {
        // Use simulated data
      }
    }

    fetchField()
    const interval = setInterval(fetchField, 1000)
    return () => clearInterval(interval)
  }, [])

  // Update team members periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setTeamMembers(prev =>
        prev.map((member, i) => {
          if (i === 0) return { ...member, coherence: myCoherence }
          // Simulate other members' coherence fluctuating slightly
          const variation = (Math.random() - 0.5) * 0.1
          return {
            ...member,
            coherence: Math.max(0, Math.min(1, member.coherence + variation)),
            lastUpdate: Date.now(),
          }
        })
      )
    }, 500)
    return () => clearInterval(interval)
  }, [myCoherence])

  const avgCoherence = teamMembers.reduce((sum, m) => sum + m.coherence, 0) / teamMembers.length

  return (
    <div style={{ minHeight: '100vh', padding: '40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      <header style={{ marginBottom: '40px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600 }}>← back</a>
      </header>

      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.2em', fontWeight: 400, marginBottom: '32px', letterSpacing: '-.02em' }}>collective coherence</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginBottom: '60px' }}>
          {/* Field State */}
          <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', marginBottom: 16 }}>FIELD STATE</p>
            {fieldState ? (
              <div>
                <div style={{ display: 'grid', gap: '12px', marginBottom: '24px' }}>
                  {[
                    { label: 'Temperature', value: fieldState.T },
                    { label: 'Moisture', value: fieldState.Q },
                    { label: 'Vitality', value: fieldState.V },
                    { label: 'Stress', value: fieldState.S },
                    { label: 'Coherence', value: fieldState.coherence },
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13 }}>{item.label}</span>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <div style={{ width: '80px', height: '6px', background: '#e6e4dc', borderRadius: '2px', overflow: 'hidden' }}>
                          <div style={{ width: `${item.value * 100}%`, height: '100%', background: '#db3a2a', transition: 'width 0.2s' }} />
                        </div>
                        <span style={{ width: '28px', textAlign: 'right', fontSize: 12, color: '#9a988f' }}>{(item.value * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
                <p style={{ fontSize: 12, color: '#6b6b64', margin: 0 }}>Emotion: <b>{fieldState.emotion}</b></p>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: '#9a988f' }}>Connecting to laserbrain...</p>
            )}
          </div>

          {/* Team Coherence */}
          <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', marginBottom: 16 }}>TEAM COHERENCE</p>
            <div style={{ display: 'grid', gap: '16px' }}>
              {teamMembers.map(member => (
                <div key={member.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#18181a', margin: '0 0 4px 0' }}>{member.name}</p>
                    <p style={{ fontSize: 11, color: '#9a988f', margin: 0 }}>{Math.round((Date.now() - member.lastUpdate) / 1000)}s ago</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '100px', height: '8px', background: '#e6e4dc', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: `${member.coherence * 100}%`, height: '100%', background: member.coherence > 0.8 ? '#44b08a' : member.coherence > 0.6 ? '#f3c03e' : '#db3a2a', transition: 'width 0.2s' }} />
                    </div>
                    <span style={{ width: '36px', textAlign: 'right', fontSize: 13, fontWeight: 600 }}>{(member.coherence * 100).toFixed(0)}%</span>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #e6e4dc' }}>
              <p style={{ fontSize: 12, color: '#6b6b64', margin: 0 }}>Average: <b style={{ color: '#18181a' }}>{(avgCoherence * 100).toFixed(0)}%</b> coherent</p>
            </div>
          </div>
        </div>

        {/* Your Coherence Slider */}
        <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px', marginBottom: '40px' }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', marginBottom: 16 }}>YOUR COHERENCE</p>
          <input
            type="range"
            min="0"
            max="100"
            value={myCoherence * 100}
            onChange={e => setMyCoherence(e.target.valueAsNumber / 100)}
            style={{ width: '100%', marginBottom: '16px' }}
          />
          <p style={{ fontSize: 13, color: '#6b6b64', marginBottom: 0 }}>You are {(myCoherence * 100).toFixed(0)}% coherent. Your state influences the collective field.</p>
        </div>

        {/* Entanglement Info */}
        <div style={{ padding: '24px', background: 'rgba(219, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px' }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', marginBottom: 12 }}>ENTANGLEMENT</p>
          <p style={{ fontSize: 13, color: '#18181a', lineHeight: 1.6, margin: 0 }}>
            You are entangled with this collective. Every adjustment to your coherence couples the field. Every person in this dashboard affects the nervous system we share. This is not metaphor—this is quantum psychology: nervous systems synchronized through presence and attention.
          </p>
        </div>
      </div>
    </div>
  )
}
