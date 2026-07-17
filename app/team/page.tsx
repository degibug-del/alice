'use client'

import { useState } from 'react'
import Link from 'next/link'

interface TeamMember {
  name: string
  state: string
}

interface CollectiveResponse {
  teamSize: number
  groundState: string
  displacement: string
  costOfStaying: string
  theOneMove: string
  reasoning: string
  members: Array<{ name: string; concern: string }>
}

export default function Team() {
  const [members, setMembers] = useState<TeamMember[]>([
    { name: '', state: '' },
    { name: '', state: '' },
    { name: '', state: '' },
  ])
  const [result, setResult] = useState<CollectiveResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const updateMember = (i: number, field: 'name' | 'state', value: string) => {
    const updated = [...members]
    updated[i][field] = value
    setMembers(updated)
  }

  const addMember = () => {
    setMembers([...members, { name: '', state: '' }])
  }

  const removeMember = (i: number) => {
    setMembers(members.filter((_, idx) => idx !== i))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const filledMembers = members.filter(m => m.name.trim() && m.state.trim())
    if (filledMembers.length === 0) {
      setError('Add at least one team member')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch('https://api.phronesis.world/icm/collective', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ members: filledMembers })
      })

      if (!response.ok) throw new Error(`API error: ${response.status}`)

      const data: CollectiveResponse = await response.json()
      setResult(data)
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', padding: '60px 40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      <header style={{ marginBottom: '60px' }}>
        <Link href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600, fontSize: 14 }}>← back</Link>
        <h1 style={{ fontSize: '2.8em', fontWeight: 400, margin: '24px 0 12px 0', letterSpacing: '-.02em' }}>Team Coherence</h1>
        <p style={{ fontSize: 14, color: '#9a988f', margin: 0 }}>read collective displacement. measure team sin→cos.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', maxWidth: '1200px' }}>
        <div>
          <p style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '16px' }}>Team members</p>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
            {members.map((member, i) => (
              <div key={i} style={{ display: 'grid', gap: '8px', padding: '16px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
                <input
                  type="text"
                  placeholder="Name"
                  value={member.name}
                  onChange={(e) => updateMember(i, 'name', e.target.value)}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #d8d6cd',
                    borderRadius: '4px',
                    fontFamily: 'inherit',
                    fontSize: '13px',
                  }}
                />
                <input
                  type="text"
                  placeholder="What's their concern?"
                  value={member.state}
                  onChange={(e) => updateMember(i, 'state', e.target.value)}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #d8d6cd',
                    borderRadius: '4px',
                    fontFamily: 'inherit',
                    fontSize: '13px',
                  }}
                />
                {members.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMember(i)}
                    style={{
                      padding: '6px 12px',
                      background: '#db3a2a',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: 12,
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={addMember}
              style={{
                padding: '12px 24px',
                background: '#f9f8f5',
                color: '#18181a',
                border: '1px solid #d8d6cd',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              + Add member
            </button>

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '12px 24px',
                background: loading ? '#d8d6cd' : '#18181a',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: loading ? 'default' : 'pointer',
                fontSize: 12,
                fontWeight: 600,
                opacity: loading ? 0.5 : 1,
              }}
            >
              {loading ? 'Reading...' : 'Read coherence'}
            </button>
          </form>
        </div>

        <div>
          {error && (
            <div style={{ padding: '20px', background: 'rgba(219, 58, 42, 0.1)', border: '1px solid #db3a2a', borderRadius: '8px', color: '#db3a2a', fontSize: 13 }}>
              <p style={{ fontWeight: 600, marginBottom: '8px' }}>Error</p>
              <p style={{ margin: 0 }}>{error}</p>
            </div>
          )}

          {result && (
            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '8px' }}>Team size</p>
                <p style={{ fontSize: '2em', fontWeight: 600, color: '#18181a', margin: 0 }}>{result.teamSize}</p>
              </div>

              <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '8px' }}>Ground state</p>
                <p style={{ fontSize: 13, color: '#18181a', margin: 0, lineHeight: '1.6' }}>{result.groundState}</p>
              </div>

              <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '8px' }}>Displacement</p>
                <p style={{ fontSize: 13, color: '#18181a', margin: 0, lineHeight: '1.6' }}>{result.displacement}</p>
              </div>

              <div style={{ padding: '24px', background: 'rgba(219, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#db3a2a', marginBottom: '8px' }}>Cost of staying</p>
                <p style={{ fontSize: 13, color: '#18181a', margin: 0, lineHeight: '1.6' }}>{result.costOfStaying}</p>
              </div>

              <div style={{ padding: '24px', background: '#fff', border: '2px solid #18181a', borderRadius: '8px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#18181a', marginBottom: '8px' }}>The one move</p>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#18181a', margin: 0, lineHeight: '1.6' }}>{result.theOneMove}</p>
              </div>
            </div>
          )}

          {!result && !error && (
            <div style={{ padding: '40px', background: '#fff', border: '1px dashed #d8d6cd', borderRadius: '8px', textAlign: 'center', color: '#9a988f', fontSize: 13 }}>
              <p style={{ margin: 0 }}>Team coherence read will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
