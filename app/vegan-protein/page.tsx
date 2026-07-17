'use client'

import { useState, useMemo } from 'react'

interface ProteinSource {
  name: string
  group: string
  protein: number // g per 100g
  lysine: number // 0-10 scale
  methionine: number // 0-10 scale
  calories: number
  fiber: number
}

const SOURCES: ProteinSource[] = [
  // Legumes
  { name: 'lentils', group: 'legumes', protein: 25, lysine: 8, methionine: 4, calories: 116, fiber: 8 },
  { name: 'chickpeas', group: 'legumes', protein: 19, lysine: 7, methionine: 3, calories: 164, fiber: 6 },
  { name: 'black beans', group: 'legumes', protein: 16, lysine: 8, methionine: 3, calories: 132, fiber: 8 },
  { name: 'pinto beans', group: 'legumes', protein: 15, lysine: 8, methionine: 3, calories: 143, fiber: 9 },
  { name: 'peas', group: 'legumes', protein: 25, lysine: 8, methionine: 4, calories: 81, fiber: 7 },
  { name: 'peanuts', group: 'legumes', protein: 25, lysine: 6, methionine: 5, calories: 567, fiber: 6 },

  // Grains
  { name: 'quinoa', group: 'grains', protein: 14, lysine: 8, methionine: 5, calories: 120, fiber: 3 },
  { name: 'brown rice', group: 'grains', protein: 3, lysine: 3, methionine: 5, calories: 111, fiber: 2 },
  { name: 'oats', group: 'grains', protein: 17, lysine: 4, methionine: 5, calories: 389, fiber: 11 },
  { name: 'whole wheat', group: 'grains', protein: 14, lysine: 4, methionine: 5, calories: 340, fiber: 7 },
  { name: 'buckwheat', group: 'grains', protein: 12, lysine: 6, methionine: 5, calories: 343, fiber: 10 },
  { name: 'millet', group: 'grains', protein: 11, lysine: 3, methionine: 4, calories: 378, fiber: 8 },

  // Seeds & Nuts
  { name: 'hemp seeds', group: 'seeds', protein: 31, lysine: 7, methionine: 6, calories: 568, fiber: 1 },
  { name: 'sunflower seeds', group: 'seeds', protein: 21, lysine: 5, methionine: 6, calories: 585, fiber: 9 },
  { name: 'pumpkin seeds', group: 'seeds', protein: 26, lysine: 5, methionine: 6, calories: 541, fiber: 6 },
  { name: 'sesame seeds', group: 'seeds', protein: 17, lysine: 5, methionine: 6, calories: 563, fiber: 9 },
  { name: 'flax seeds', group: 'seeds', protein: 18, lysine: 5, methionine: 4, calories: 534, fiber: 27 },
  { name: 'almonds', group: 'seeds', protein: 21, lysine: 5, methionine: 5, calories: 579, fiber: 12 },
  { name: 'cashews', group: 'seeds', protein: 18, lysine: 5, methionine: 5, calories: 553, fiber: 3 },

  // Others
  { name: 'tofu', group: 'soy', protein: 17, lysine: 6, methionine: 4, calories: 76, fiber: 2 },
  { name: 'tempeh', group: 'soy', protein: 31, lysine: 7, methionine: 4, calories: 195, fiber: 9 },
  { name: 'edamame', group: 'soy', protein: 11, lysine: 7, methionine: 4, calories: 95, fiber: 2 },
  { name: 'spirulina', group: 'algae', protein: 69, lysine: 4, methionine: 5, calories: 290, fiber: 3 },
]

interface Pairing {
  sources: [ProteinSource, ProteinSource]
  complementarity: number
  combinedProtein: number
  lysineScore: number
  methionineScore: number
}

export default function VeganProteinProfiler() {
  const [selected, setSelected] = useState<ProteinSource | null>(null)

  const pairings = useMemo(() => {
    if (!selected) return []

    const pairs: Pairing[] = []

    SOURCES.forEach(other => {
      if (other.name === selected.name) return

      // Complementarity: how well they balance amino acids
      const lysineDiff = Math.abs(selected.lysine - other.lysine)
      const methionineDiff = Math.abs(selected.methionine - other.methionine)
      const complementarity = 100 - (lysineDiff + methionineDiff) * 5

      pairs.push({
        sources: [selected, other],
        complementarity: Math.max(0, complementarity),
        combinedProtein: selected.protein + other.protein,
        lysineScore: Math.min(selected.lysine, other.lysine),
        methionineScore: Math.min(selected.methionine, other.methionine),
      })
    })

    return pairs.sort((a, b) => b.complementarity - a.complementarity)
  }, [selected])

  const groups = SOURCES.reduce((acc, source) => {
    if (!acc[source.group]) acc[source.group] = []
    acc[source.group].push(source)
    return acc
  }, {} as Record<string, ProteinSource[]>)

  return (
    <div style={{ minHeight: '100vh', padding: '40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      {/* Header */}
      <header style={{ marginBottom: '60px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600, fontSize: 14 }}>← back</a>
        <h1 style={{ fontSize: '2.4em', fontWeight: 400, margin: '20px 0 0 0', letterSpacing: '-.02em' }}>vegan protein pair profiler</h1>
        <p style={{ fontSize: 12, color: '#9a988f', margin: '8px 0 0 0' }}>discover which plant proteins complement each other</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', maxWidth: '1400px' }}>
        {/* Left: Protein source selector */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 20px 0' }}>Select a protein source</p>

          {Object.entries(groups).map(([group, sources]) => (
            <div key={group} style={{ marginBottom: '32px' }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: '#6b6b64', textTransform: 'capitalize', margin: '0 0 12px 0' }}>{group}</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                {sources.map(source => (
                  <button
                    key={source.name}
                    onClick={() => setSelected(source)}
                    style={{
                      padding: '12px',
                      background: selected?.name === source.name ? '#18181a' : '#fff',
                      color: selected?.name === source.name ? '#fff' : '#18181a',
                      border: `1px solid ${selected?.name === source.name ? '#18181a' : '#d8d6cd'}`,
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                    }}
                    onMouseOver={(e) => {
                      if (selected?.name !== source.name) {
                        (e.currentTarget as HTMLElement).style.background = '#f9fafb'
                      }
                    }}
                    onMouseOut={(e) => {
                      if (selected?.name !== source.name) {
                        (e.currentTarget as HTMLElement).style.background = '#fff'
                      }
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: '4px', textTransform: 'capitalize' }}>{source.name}</div>
                    <div style={{ fontSize: '11px', color: selected?.name === source.name ? 'rgba(255,255,255,0.7)' : '#9a988f' }}>
                      {source.protein}g protein
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Right: Pairing results */}
        <div>
          {selected ? (
            <>
              <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px', marginBottom: '32px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Selected</p>
                <p style={{ fontSize: '20px', fontWeight: 600, color: '#18181a', margin: '0 0 12px 0', textTransform: 'capitalize' }}>{selected.name}</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', fontSize: '12px' }}>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Protein</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{selected.protein}g / 100g</p>
                  </div>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Lysine</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{selected.lysine}/10</p>
                  </div>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Methionine</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{selected.methionine}/10</p>
                  </div>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Calories</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{selected.calories}</p>
                  </div>
                </div>
              </div>

              <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 16px 0' }}>Best pairs</p>

              {pairings.slice(0, 10).map((pair, i) => (
                <div
                  key={i}
                  style={{
                    padding: '16px',
                    background: '#fff',
                    border: '1px solid #d8d6cd',
                    borderRadius: '6px',
                    marginBottom: '12px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: 600, color: '#18181a', margin: '0 0 4px 0', textTransform: 'capitalize' }}>
                        + {pair.sources[1].name}
                      </p>
                      <p style={{ fontSize: '11px', color: '#9a988f', margin: 0 }}>
                        {pair.sources[1].group}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right', padding: '8px 12px', background: 'rgba(212, 58, 42, 0.1)', borderRadius: '4px' }}>
                      <p style={{ fontSize: '13px', fontWeight: 600, color: '#db3a2a', margin: 0 }}>
                        {pair.complementarity.toFixed(0)}%
                      </p>
                      <p style={{ fontSize: '10px', color: '#9a988f', margin: '2px 0 0 0' }}>fit</p>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', fontSize: '11px' }}>
                    <div>
                      <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Combined</p>
                      <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{pair.combinedProtein}g</p>
                    </div>
                    <div>
                      <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Lysine</p>
                      <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{pair.lysineScore}/10</p>
                    </div>
                    <div>
                      <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Methionine</p>
                      <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{pair.methionineScore}/10</p>
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div style={{ padding: '40px', textAlign: 'center', color: '#9a988f' }}>
              <p style={{ fontSize: '13px', lineHeight: 1.6 }}>select a protein source to see which plants complement it best</p>
            </div>
          )}
        </div>
      </div>

      {/* Info section */}
      <div style={{ marginTop: '100px', maxWidth: '900px', padding: '32px', background: 'rgba(212, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 16px 0' }}>How to read the profiles</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', fontSize: '12px', color: '#6b6b64', lineHeight: 1.6 }}>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Lysine & Methionine</p>
            <p style={{ margin: 0 }}>Essential amino acids. Legumes are high in lysine but low in methionine. Grains are opposite. Combine them for completeness.</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Complementarity Score</p>
            <p style={{ margin: 0 }}>How well two proteins balance each other's amino acid profile. Higher = more complete protein when eaten together.</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Classic Combos</p>
            <p style={{ margin: 0 }}>Rice + beans. Pita + hummus. Oats + hemp seeds. These pairs have evolved over millennia.</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Timing</p>
            <p style={{ margin: 0 }}>No need to eat proteins together in one meal. Your body stores amino acids. Variety throughout the day works.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
