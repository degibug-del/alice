'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function CureUrFear() {
  const [formData, setFormData] = useState({
    name: '',
    howTheyFormedYou: '',
    location: '',
    silentActs: '',
    gratitudeMessage: '',
  })

  const [entries, setEntries] = useState<typeof formData[]>([])
  const [showForm, setShowForm] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name.trim()) {
      setEntries([...entries, formData])
      setFormData({ name: '', howTheyFormedYou: '', location: '', silentActs: '', gratitudeMessage: '' })
      setShowForm(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const downloadCSV = () => {
    if (entries.length === 0) return

    const headers = ['Name', 'How They Formed You', 'Location/Context', 'Silent Acts', 'Gratitude Message']
    const rows = entries.map(e => [
      e.name,
      e.howTheyFormedYou,
      e.location,
      e.silentActs,
      e.gratitudeMessage,
    ])

    const csv = [
      headers.map(h => `"${h}"`).join(','),
      ...rows.map(r => r.map(cell => `"${cell || ''}"`).join(',')),
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cure-ur-fear-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  return (
    <main style={{
      minHeight: '100vh',
      background: '#f4f4f1',
      padding: '30px 40px',
      fontFamily: 'var(--font-mono), "SF Mono", ui-monospace, Menlo, monospace',
      fontSize: '13px',
      color: '#18181a',
      lineHeight: '1.6',
    }}>
      <header style={{ marginBottom: '60px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600 }}>← back</a>
        <span style={{ color: '#9a988f', letterSpacing: '.08em' }}>cure ur fear</span>
      </header>

      <article style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.2em', fontWeight: 400, marginBottom: '32px', letterSpacing: '-.02em', lineHeight: 1.2 }}>
          the ultimate fear
        </h1>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px', fontStyle: 'italic' }}>
          Relationship failure. Being alone. Not belonging. Being forgotten.
        </p>

        <p style={{ marginBottom: '32px', color: '#6b6b64', fontSize: '15px' }}>
          But the deepest antidote isn't to find new connections — it's to recognize the ones already inside you. To see the people who formed you. To appreciate the silent acts of love that shaped who you are.
        </p>

        <h2 style={{ fontSize: '1.3em', fontWeight: 400, marginTop: '48px', marginBottom: '24px', letterSpacing: '-.02em', color: '#18181a' }}>
          appreciate location + formation
        </h2>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          Every person who formed you did so in a specific location. A kitchen. A classroom. A car ride. A hospital room. A moment of silence.
        </p>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          They loved you in ways you may never have acknowledged. In the meals they prepared. The questions they asked. The times they showed up without being asked. The silences they held with you.
        </p>

        <p style={{ marginBottom: '32px', color: '#6b6b64', fontSize: '15px' }}>
          This worksheet helps you name them. Not to repay them — you can't. But to love them back by remembering. By seeing. By becoming aware of how deeply you were formed.
        </p>

        {/* Worksheet */}
        <div style={{
          padding: '32px',
          background: '#fff',
          border: '1px solid #d8d6cd',
          borderRadius: '8px',
          marginBottom: '32px',
        }}>
          <h3 style={{ fontSize: '1.1em', fontWeight: 400, marginBottom: '24px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
            Learn to love the ones who loved you in silence
          </h3>

          {showForm ? (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: 600, color: '#9a988f', textTransform: 'uppercase', letterSpacing: '.08em' }}>
                  Their name (or how you knew them)
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="e.g., Mom, Mr. Chen, Grandma Rose"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #e6e4dc',
                    borderRadius: '4px',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: 600, color: '#9a988f', textTransform: 'uppercase', letterSpacing: '.08em' }}>
                  How did they form you? (what did they teach you about being human?)
                </label>
                <textarea
                  value={formData.howTheyFormedYou}
                  onChange={(e) => handleChange('howTheyFormedYou', e.target.value)}
                  placeholder="e.g., How to listen. How to fail. How to love when it's hard."
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #e6e4dc',
                    borderRadius: '4px',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                    minHeight: '80px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: 600, color: '#9a988f', textTransform: 'uppercase', letterSpacing: '.08em' }}>
                  Location/context (where did this happen?)
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="e.g., Kitchen table, After school, Hospital waiting room"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #e6e4dc',
                    borderRadius: '4px',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: 600, color: '#9a988f', textTransform: 'uppercase', letterSpacing: '.08em' }}>
                  Their silent acts (what did they do without asking for credit?)
                </label>
                <textarea
                  value={formData.silentActs}
                  onChange={(e) => handleChange('silentActs', e.target.value)}
                  placeholder="e.g., Packed my lunch every day. Listened without judgment. Showed up when I didn't ask."
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #e6e4dc',
                    borderRadius: '4px',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                    minHeight: '80px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: 600, color: '#9a988f', textTransform: 'uppercase', letterSpacing: '.08em' }}>
                  Your gratitude message (what do you want them to know?)
                </label>
                <textarea
                  value={formData.gratitudeMessage}
                  onChange={(e) => handleChange('gratitudeMessage', e.target.value)}
                  placeholder="Even if you never tell them, what would you want to say?"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #e6e4dc',
                    borderRadius: '4px',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                    minHeight: '80px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: '#18181a',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                    letterSpacing: '.08em',
                  }}
                >
                  Save Entry
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: '#f9fafb',
                    color: '#18181a',
                    border: '1px solid #e6e4dc',
                    borderRadius: '4px',
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setShowForm(true)}
              style={{
                width: '100%',
                padding: '12px',
                background: '#f9fafb',
                border: '1px solid #e6e4dc',
                borderRadius: '4px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '.08em',
                color: '#18181a',
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => {
                (e.currentTarget as HTMLElement).style.background = '#e6e4dc'
              }}
              onMouseOut={(e) => {
                (e.currentTarget as HTMLElement).style.background = '#f9fafb'
              }}
            >
              + Add Someone Who Formed You
            </button>
          )}
        </div>

        {/* Entries display */}
        {entries.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.1em', fontWeight: 400, letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f', margin: 0 }}>
                Your appreciation map ({entries.length})
              </h3>
              <button
                onClick={downloadCSV}
                style={{
                  padding: '6px 12px',
                  background: '#18181a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                  letterSpacing: '.08em',
                }}
              >
                Download CSV
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {entries.map((entry, i) => (
                <div
                  key={i}
                  style={{
                    padding: '16px',
                    background: '#fff',
                    border: '1px solid #d8d6cd',
                    borderRadius: '6px',
                  }}
                >
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#18181a', marginBottom: '4px' }}>
                      {entry.name}
                    </div>
                    <div style={{ fontSize: '11px', color: '#9a988f' }}>
                      {entry.location}
                    </div>
                  </div>

                  <div style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #e6e4dc' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#9a988f', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '.08em' }}>
                      How they formed you
                    </div>
                    <div style={{ fontSize: '13px', color: '#6b6b64' }}>
                      {entry.howTheyFormedYou}
                    </div>
                  </div>

                  <div style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #e6e4dc' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#9a988f', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '.08em' }}>
                      Silent acts
                    </div>
                    <div style={{ fontSize: '13px', color: '#6b6b64' }}>
                      {entry.silentActs}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#9a988f', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '.08em' }}>
                      Your gratitude
                    </div>
                    <div style={{ fontSize: '13px', color: '#6b6b64', fontStyle: 'italic' }}>
                      {entry.gratitudeMessage}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Closing reflection */}
        <div style={{
          padding: '32px',
          background: '#fff',
          border: '1px solid #d8d6cd',
          borderRadius: '8px',
          marginTop: '48px',
        }}>
          <h3 style={{ fontSize: '1.1em', fontWeight: 400, marginBottom: '16px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
            The cure
          </h3>
          <p style={{ color: '#6b6b64', fontSize: '15px', margin: 0 }}>
            Fear of relationship failure dissolves when you see: you've never been alone. You were formed by many. You carry them with you. And now, you can carry them forward — by loving the next person, by showing up silently, by becoming the one who forms someone else.
          </p>
        </div>
      </article>

      <footer style={{ marginTop: '80px', paddingTop: '30px', borderTop: '1px solid #d8d6cd', textAlign: 'center', color: '#9a988f', fontSize: '11px', letterSpacing: '.08em' }}>
        <p>phronesis · cure ur fear · learn to love the ones who loved you in silence</p>
      </footer>
    </main>
  )
}
