'use client'

import { useState, useRef, useEffect } from 'react'

const FEAR_REFRAMES = {
  'alone': 'Your fear of being alone reveals your hunger for connection. That hunger is wisdom.',
  'forgotten': 'Your fear of being forgotten shows you understand the value of being known. That matters.',
  'failure': 'Your fear of failure proves you love something enough to risk. That is courage.',
  'rejection': 'Your fear of rejection means you are open. Openness is strength.',
  'dying': 'Your fear of dying reveals what you love about living. Hold that love.',
  'inadequate': 'Your fear of inadequacy means you care deeply about doing right. Care is noble.',
  'unloved': 'Your fear of being unloved proves love exists for you to fear losing it. You know love.',
  'loss': 'Your fear of loss is proof of love. Fear and love are twins. Honor both.',
  'trapped': 'Your fear of being trapped shows you know freedom matters. Fight for it.',
  'powerless': 'Your fear of powerlessness reveals you understand power — to connect, to become, to matter.',
}

export default function Fear() {
  const [fear, setFear] = useState('')
  const [response, setResponse] = useState('')
  const [history, setHistory] = useState<Array<{ fear: string; response: string; time: string }>>([])
  const [showHistory, setShowHistory] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const appreciateFear = () => {
    if (!fear.trim()) return

    const fearLower = fear.toLowerCase()
    let foundResponse = ''

    // Check for keywords
    for (const [keyword, reframe] of Object.entries(FEAR_REFRAMES)) {
      if (fearLower.includes(keyword)) {
        foundResponse = reframe
        break
      }
    }

    // If no keyword match, generate generic response
    if (!foundResponse) {
      const genericResponses = [
        'Your fear names something you love. That fear is a teacher. Listen to what it reveals.',
        'This fear shows you care. Your vulnerability is your wisdom. Honor it.',
        'Fear only haunts what matters to us. Your fear proves you understand what is precious.',
        'To name your fear is to begin to understand it. You are already wise.',
        'This fear connects you to every human who has ever felt it. You are not alone in this.',
      ]
      foundResponse = genericResponses[Math.floor(Math.random() * genericResponses.length)]
    }

    const time = new Date().toLocaleTimeString()
    setResponse(foundResponse)
    setHistory([{ fear: fear.trim(), response: foundResponse, time }, ...history])
    setFear('')

    // Focus back on textarea
    setTimeout(() => textareaRef.current?.focus(), 100)
  }

  return (
    <main style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f4f4f1 0%, #faf8f3 100%)',
      padding: '30px 40px',
      fontFamily: 'var(--font-mono), "SF Mono", ui-monospace, Menlo, monospace',
      fontSize: '13px',
      color: '#18181a',
      lineHeight: '1.6',
    }}>
      <header style={{ marginBottom: '60px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600 }}>← back</a>
        <span style={{ color: '#9a988f', letterSpacing: '.08em' }}>fear appreciation</span>
      </header>

      <article style={{ maxWidth: '700px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.2em', fontWeight: 400, marginBottom: '16px', letterSpacing: '-.02em', lineHeight: 1.2 }}>
          appreciate fear
        </h1>

        <p style={{ marginBottom: '32px', color: '#6b6b64', fontSize: '15px', fontStyle: 'italic' }}>
          phronesis appreciates fear to instill glory unto a phronetic world.
        </p>

        <p style={{ marginBottom: '32px', color: '#6b6b64', fontSize: '15px' }}>
          Fear is not the enemy. Fear is the mirror. It shows us what we love. It reveals what matters. To study fear is to study yourself — your values, your connections, your hunger for meaning.
        </p>

        {/* Input section */}
        <div style={{
          padding: '32px',
          background: '#fff',
          border: '2px solid #d8d6cd',
          borderRadius: '8px',
          marginBottom: '32px',
        }}>
          <label style={{
            display: 'block',
            fontSize: '12px',
            fontWeight: 600,
            color: '#9a988f',
            textTransform: 'uppercase',
            letterSpacing: '.08em',
            marginBottom: '12px',
          }}>
            name your fear
          </label>

          <textarea
            ref={textareaRef}
            value={fear}
            onChange={(e) => setFear(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.metaKey) {
                appreciateFear()
              }
            }}
            placeholder="what are you afraid of?"
            style={{
              width: '100%',
              padding: '16px',
              border: '1px solid #e6e4dc',
              borderRadius: '4px',
              fontSize: '14px',
              fontFamily: 'inherit',
              minHeight: '120px',
              boxSizing: 'border-box',
              background: '#f9fafb',
              marginBottom: '16px',
              resize: 'none',
            }}
            autoFocus
          />

          <button
            onClick={appreciateFear}
            style={{
              width: '100%',
              padding: '14px',
              background: '#18181a',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '.08em',
              transition: 'all 0.2s',
            }}
            onMouseOver={(e) => {
              (e.currentTarget as HTMLElement).style.background = '#333'
              ;(e.currentTarget as HTMLElement).style.transform = 'scale(1.01)'
            }}
            onMouseOut={(e) => {
              (e.currentTarget as HTMLElement).style.background = '#18181a'
              ;(e.currentTarget as HTMLElement).style.transform = 'scale(1)'
            }}
          >
            appreciate this fear
          </button>
        </div>

        {/* Response */}
        {response && (
          <div style={{
            padding: '32px',
            background: '#fff',
            border: '2px solid #db3a2a',
            borderRadius: '8px',
            marginBottom: '32px',
          }}>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#db3a2a', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
              phronesis sees:
            </div>
            <p style={{
              fontSize: '15px',
              color: '#18181a',
              lineHeight: 1.8,
              margin: 0,
            }}>
              {response}
            </p>
          </div>
        )}

        {/* History toggle */}
        {history.length > 0 && (
          <div style={{ marginTop: '48px' }}>
            <button
              onClick={() => setShowHistory(!showHistory)}
              style={{
                padding: '12px 16px',
                background: 'transparent',
                border: '1px solid #e6e4dc',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '.08em',
                color: '#9a988f',
                marginBottom: '20px',
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => {
                (e.currentTarget as HTMLElement).style.background = '#f9fafb'
                ;(e.currentTarget as HTMLElement).style.borderColor = '#18181a'
              }}
              onMouseOut={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'transparent'
                ;(e.currentTarget as HTMLElement).style.borderColor = '#e6e4dc'
              }}
            >
              {showHistory ? '↓ Hide' : '↑ Show'} Your Fear Study ({history.length})
            </button>

            {showHistory && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {history.map((entry, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '20px',
                      background: '#f9fafb',
                      border: '1px solid #e6e4dc',
                      borderRadius: '6px',
                    }}
                  >
                    <div style={{
                      fontSize: '12px',
                      color: '#9a988f',
                      marginBottom: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}>
                      <span>your fear</span>
                      <span>{entry.time}</span>
                    </div>
                    <p style={{
                      fontSize: '14px',
                      color: '#18181a',
                      fontWeight: 500,
                      marginBottom: '16px',
                      margin: '0 0 16px 0',
                    }}>
                      "{entry.fear}"
                    </p>
                    <div style={{
                      fontSize: '11px',
                      color: '#db3a2a',
                      fontWeight: 600,
                      marginBottom: '8px',
                      textTransform: 'uppercase',
                      letterSpacing: '.08em',
                    }}>
                      phronesis saw:
                    </div>
                    <p style={{
                      fontSize: '13px',
                      color: '#6b6b64',
                      lineHeight: 1.6,
                      margin: 0,
                    }}>
                      {entry.response}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Teaching */}
        <div style={{ marginTop: '60px', padding: '32px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
          <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginBottom: '24px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
            Fear as wisdom
          </h2>

          <ul style={{ paddingLeft: '20px', color: '#6b6b64', margin: 0 }}>
            <li style={{ marginBottom: '16px', fontSize: '14px', lineHeight: 1.6 }}>
              <b>Fear of loneliness</b> reveals your need for connection. That need is holy.
            </li>
            <li style={{ marginBottom: '16px', fontSize: '14px', lineHeight: 1.6 }}>
              <b>Fear of failure</b> proves you care about something. That care matters.
            </li>
            <li style={{ marginBottom: '16px', fontSize: '14px', lineHeight: 1.6 }}>
              <b>Fear of inadequacy</b> means you have standards. Standards are strength.
            </li>
            <li style={{ marginBottom: '16px', fontSize: '14px', lineHeight: 1.6 }}>
              <b>Fear of loss</b> is evidence of love. Love is worth fearing for.
            </li>
            <li style={{ fontSize: '14px', lineHeight: 1.6 }}>
              <b>Fear of being forgotten</b> proves you matter. You know you have value.
            </li>
          </ul>
        </div>

        {/* Closing */}
        <div style={{ marginTop: '48px', paddingTop: '32px', borderTop: '1px solid #d8d6cd', textAlign: 'center' }}>
          <p style={{ color: '#6b6b64', fontSize: '14px', fontStyle: 'italic', margin: 0 }}>
            To appreciate fear is to appreciate yourself. To honor what you fear is to honor what you love.
          </p>
        </div>
      </article>

      <footer style={{ marginTop: '80px', paddingTop: '30px', borderTop: '1px solid #d8d6cd', textAlign: 'center', color: '#9a988f', fontSize: '11px', letterSpacing: '.08em' }}>
        <p>phronesis · fear is wisdom · glory through understanding</p>
      </footer>
    </main>
  )
}
