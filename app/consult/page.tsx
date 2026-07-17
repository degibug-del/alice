'use client'

import { useState } from 'react'
import Link from 'next/link'

interface ConsultingRead {
  groundState: string
  displacement: string
  costOfStaying: string
  theOneMove: string
  reasoning: string
}

export default function Consult() {
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ConsultingRead | null>(null)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!description.trim()) return

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const mcp_url = process.env.NEXT_PUBLIC_MCP_URL || 'https://api.phronesis.world/icm'

      const response = await fetch(`${mcp_url}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: description.trim() })
      })

      if (!response.ok) throw new Error(`API error: ${response.status}`)

      const data = await response.json()

      if (data.error) {
        setError(data.error)
        setLoading(false)
        return
      }

      setResult({
        groundState: data.groundState || 'Ground state analysis failed',
        displacement: data.displacement || 'Unable to analyze displacement',
        costOfStaying: data.costOfStaying || 'Cost analysis incomplete',
        theOneMove: data.theOneMove || 'Move not determined',
        reasoning: data.reasoning || 'Framework applied'
      })
      setLoading(false)
    } catch (err) {
      setError(String(err))
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', padding: '60px 40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      <header style={{ marginBottom: '60px' }}>
        <Link href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600, fontSize: 14 }}>← back</Link>
        <h1 style={{ fontSize: '2.8em', fontWeight: 400, margin: '24px 0 12px 0', letterSpacing: '-.02em' }}>Consulting Framework</h1>
        <p style={{ fontSize: 14, color: '#9a988f', margin: 0 }}>automated displacement analysis. ground state → displacement → cost → the move.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', maxWidth: '1200px' }}>
        {/* Input */}
        <div>
          <p style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '16px' }}>Describe what's stuck</p>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the system, product, team, or decision that's stuck. What's the problem? What have you tried? What drains energy every day?"
              style={{
                width: '100%',
                height: '300px',
                padding: '16px',
                border: '1px solid #d8d6cd',
                borderRadius: '8px',
                fontFamily: 'inherit',
                fontSize: '13px',
                color: '#18181a',
                backgroundColor: '#fff',
                resize: 'vertical',
              }}
            />
            <button
              type="submit"
              disabled={loading || !description.trim()}
              style={{
                padding: '12px 24px',
                background: loading ? '#d8d6cd' : '#18181a',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: loading ? 'default' : 'pointer',
                fontSize: 12,
                fontWeight: 600,
                opacity: loading || !description.trim() ? 0.5 : 1,
              }}
            >
              {loading ? 'Analyzing...' : 'Run the framework'}
            </button>
          </form>

          <div style={{ marginTop: '32px', padding: '20px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
            <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '12px' }}>How it works</p>
            <ul style={{ fontSize: 12, color: '#6b6b64', lineHeight: '1.8', margin: 0, paddingLeft: '20px' }}>
              <li>Paste a description of what's stuck</li>
              <li>Framework analyzes: ground state, displacement, cost, the move</li>
              <li>Universal pattern: applies to products, teams, orgs, decisions</li>
              <li>Same read: brain ↔ heart ↔ lungs. Coupled oscillators.</li>
            </ul>
          </div>
        </div>

        {/* Results */}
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
                <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '8px' }}>Ground State</p>
                <p style={{ fontSize: 13, color: '#18181a', margin: 0, lineHeight: '1.6' }}>{result.groundState}</p>
              </div>

              <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '8px' }}>Displacement</p>
                <p style={{ fontSize: 13, color: '#18181a', margin: 0, lineHeight: '1.6' }}>{result.displacement}</p>
              </div>

              <div style={{ padding: '24px', background: 'rgba(219, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#db3a2a', marginBottom: '8px' }}>Cost of Staying</p>
                <p style={{ fontSize: 13, color: '#18181a', margin: 0, lineHeight: '1.6' }}>{result.costOfStaying}</p>
              </div>

              <div style={{ padding: '24px', background: '#fff', border: '2px solid #18181a', borderRadius: '8px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#18181a', marginBottom: '8px' }}>The One Move</p>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#18181a', margin: 0, lineHeight: '1.6' }}>{result.theOneMove}</p>
              </div>

              <div style={{ padding: '16px', background: '#f9f8f5', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '8px' }}>Reasoning</p>
                <p style={{ fontSize: 12, color: '#6b6b64', margin: 0, lineHeight: '1.6' }}>{result.reasoning}</p>
              </div>
            </div>
          )}

          {!result && !error && (
            <div style={{ padding: '40px', background: '#fff', border: '1px dashed #d8d6cd', borderRadius: '8px', textAlign: 'center', color: '#9a988f', fontSize: 13 }}>
              <p style={{ margin: 0 }}>Consulting read will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
