'use client'

import { useState } from 'react'
import { MODE_PRACTICES } from '@/lib/mode-practices'

interface EmbodimentChoice {
  modeId: string
  fashion: string // zeitgeist: what's alive in the world
  style: string // personal: how I want to show up
  dress: string // embodied: what I feel in my body
}

interface EmbodimentSelectorProps {
  modeId: string
  onSelect?: (choice: EmbodimentChoice) => void
}

export default function EmbodimentSelector({ modeId, onSelect }: EmbodimentSelectorProps) {
  const mode = MODE_PRACTICES[modeId]
  if (!mode) return null

  const [fashion, setFashion] = useState(mode.embodiment.fashion)
  const [style, setStyle] = useState(mode.embodiment.style)
  const [dress, setDress] = useState(mode.embodiment.dress)
  const [isEditing, setIsEditing] = useState(false)

  const handleSave = () => {
    const choice: EmbodimentChoice = { modeId, fashion, style, dress }
    localStorage.setItem(`embodiment_${modeId}`, JSON.stringify(choice))
    onSelect?.(choice)
    setIsEditing(false)
  }

  // Word palettes for each layer
  const fashionWords = [
    'zeitgeist',
    'emergence',
    'dissolution',
    'coherence',
    'fire',
    'water',
    'earth',
    'wind',
    'light',
    'transformation',
    'alchemy',
    'synchrony',
  ]
  const styleWords = [
    'fierce',
    'gentle',
    'clear',
    'open',
    'grounded',
    'flowing',
    'expanding',
    'focused',
    'receptive',
    'witnessing',
    'courageous',
    'integrated',
  ]
  const dressWords = [
    'vibration',
    'dissolution',
    'crystallization',
    'flow',
    'expansion',
    'ignition',
    'coherence',
    'resonance',
    'alchemy',
    'presence',
    'aliveness',
    'wholeness',
  ]

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #0f172a 0%, #1a2f4a 100%)',
        minHeight: '100vh',
        color: 'white',
        padding: '40px 20px',
        fontFamily: 'inherit',
      }}
    >
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 8 }}>
            Embodied Expression
          </p>
          <h1 style={{ fontSize: 32, fontWeight: 300, margin: '0 0 12px 0', letterSpacing: '-0.02em' }}>
            {mode.name}
          </h1>
          <p style={{ fontSize: 14, color: '#cbd5e1' }}>
            How do you want to show up in this mode? Customize your embodiment across three layers.
          </p>
        </div>

        {/* Three Layers */}
        <div style={{ display: 'grid', gap: 32 }}>
          {/* Fashion Layer */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <div>
                <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', margin: '0 0 4px 0' }}>
                  Fashion
                </p>
                <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>
                  What is alive in the zeitgeist? The collective pulse?
                </p>
              </div>
            </div>

            {!isEditing ? (
              <div
                onClick={() => setIsEditing(true)}
                style={{
                  background: '#1a2f4a',
                  border: '1px solid #334155',
                  padding: 16,
                  borderRadius: 8,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  minHeight: 60,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <p style={{ fontSize: 16, color: '#2563eb', margin: 0, fontStyle: 'italic' }}>
                  "{fashion}"
                </p>
              </div>
            ) : (
              <input
                autoFocus
                value={fashion}
                onChange={e => setFashion(e.target.value)}
                placeholder="e.g., emergence, dissolution, alchemy"
                style={{
                  width: '100%',
                  padding: 12,
                  background: '#1a2f4a',
                  border: '1px solid #2563eb',
                  color: '#cbd5e1',
                  borderRadius: 8,
                  fontSize: 14,
                  fontFamily: 'inherit',
                }}
              />
            )}

            {isEditing && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                  marginTop: 12,
                  paddingTop: 12,
                  borderTop: '1px solid #334155',
                }}
              >
                {fashionWords.map(word => (
                  <button
                    key={word}
                    onClick={() => setFashion(word)}
                    style={{
                      padding: '4px 12px',
                      background: fashion === word ? '#2563eb' : '#334155',
                      color: 'white',
                      border: 'none',
                      borderRadius: 4,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    {word}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Style Layer */}
          <div>
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', margin: '0 0 4px 0' }}>
                Style
              </p>
              <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>
                What is your personal flavor? How do you want to show up?
              </p>
            </div>

            {!isEditing ? (
              <div
                onClick={() => setIsEditing(true)}
                style={{
                  background: '#1a2f4a',
                  border: '1px solid #334155',
                  padding: 16,
                  borderRadius: 8,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  minHeight: 60,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <p style={{ fontSize: 16, color: '#22c55e', margin: 0, fontStyle: 'italic' }}>
                  "{style}"
                </p>
              </div>
            ) : (
              <input
                value={style}
                onChange={e => setStyle(e.target.value)}
                placeholder="e.g., fierce, gentle, clear"
                style={{
                  width: '100%',
                  padding: 12,
                  background: '#1a2f4a',
                  border: '1px solid #22c55e',
                  color: '#cbd5e1',
                  borderRadius: 8,
                  fontSize: 14,
                  fontFamily: 'inherit',
                }}
              />
            )}

            {isEditing && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                  marginTop: 12,
                  paddingTop: 12,
                  borderTop: '1px solid #334155',
                }}
              >
                {styleWords.map(word => (
                  <button
                    key={word}
                    onClick={() => setStyle(word)}
                    style={{
                      padding: '4px 12px',
                      background: style === word ? '#22c55e' : '#334155',
                      color: 'white',
                      border: 'none',
                      borderRadius: 4,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    {word}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dress Layer */}
          <div>
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', margin: '0 0 4px 0' }}>
                Dress
              </p>
              <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>
                What is the embodied experience? What do you feel in your body?
              </p>
            </div>

            {!isEditing ? (
              <div
                onClick={() => setIsEditing(true)}
                style={{
                  background: '#1a2f4a',
                  border: '1px solid #334155',
                  padding: 16,
                  borderRadius: 8,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  minHeight: 60,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <p style={{ fontSize: 16, color: '#f59e0b', margin: 0, fontStyle: 'italic' }}>
                  "{dress}"
                </p>
              </div>
            ) : (
              <input
                value={dress}
                onChange={e => setDress(e.target.value)}
                placeholder="e.g., core ignited, boundaries dissolving"
                style={{
                  width: '100%',
                  padding: 12,
                  background: '#1a2f4a',
                  border: '1px solid #f59e0b',
                  color: '#cbd5e1',
                  borderRadius: 8,
                  fontSize: 14,
                  fontFamily: 'inherit',
                }}
              />
            )}

            {isEditing && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                  marginTop: 12,
                  paddingTop: 12,
                  borderTop: '1px solid #334155',
                }}
              >
                {dressWords.map(word => (
                  <button
                    key={word}
                    onClick={() => setDress(word)}
                    style={{
                      padding: '4px 12px',
                      background: dress === word ? '#f59e0b' : '#334155',
                      color: 'white',
                      border: 'none',
                      borderRadius: 4,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    {word}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div style={{ marginTop: 40, display: 'flex', gap: 12 }}>
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: 6,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Save Embodiment
              </button>
              <button
                onClick={() => setIsEditing(false)}
                style={{
                  padding: '12px 24px',
                  background: '#334155',
                  color: '#cbd5e1',
                  border: 'none',
                  borderRadius: 6,
                  fontSize: 14,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              style={{
                flex: 1,
                padding: '12px',
                background: '#334155',
                color: '#cbd5e1',
                border: '1px solid #475569',
                borderRadius: 6,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              Customize Expression
            </button>
          )}
        </div>

        {/* Info */}
        <div
          style={{
            marginTop: 40,
            paddingTop: 40,
            borderTop: '1px solid #334155',
            fontSize: 12,
            color: '#6b7280',
          }}
        >
          <p style={{ margin: '0 0 8px 0' }}>
            💡 <strong>Fashion</strong> is the zeitgeist — what wants to emerge in your world right now.
          </p>
          <p style={{ margin: '0 0 8px 0' }}>
            💡 <strong>Style</strong> is your personal flavor — how you authentically show up.
          </p>
          <p style={{ margin: 0 }}>
            💡 <strong>Dress</strong> is embodied — what you literally feel moving through your body.
          </p>
        </div>
      </div>
    </div>
  )
}
