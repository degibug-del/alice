'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'

interface FrameworkResponse {
  groundState: string
  displacement: string
  costOfStaying: string
  theOneMove: string
  reasoning: string
}

const SPECTRUM = 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)'

const GUIDES = [
  { q: 'practice with others', a: 'collective protocols: 6 shared practices for group entanglement. breathing circles, family sleep rituals, workplace resets, community mandalas, coupled oscillation, fermentation circles.', link: '/collective', type: 'tool' },
  { q: 'move with my breath', a: 'movement integration: 6 oscillatory patterns matched to breath. swaying, spinal waves, arm circles, grounding, coherence dance, coupled oscillation. body as entanglement.', link: '/movement', type: 'tool' },
  { q: 'optimize my sleep', a: 'circadian coherence: 24-hour cycle tracking. sleep (0-6h), wake (6-9h), work (9-17h), wind-down (17-21h), prep (21-24h). log sleep quality. track coherence across cycles.', link: '/circadian', type: 'tool' },
  { q: 'activate my vagus nerve', a: 'vagal toning: 6 techniques to increase nerve tone. extended exhale breathing, cold immersion, humming, gargling, neck stretches, valsalva. rest & digest. coherence. health.', link: '/vagal-toning', type: 'tool' },
  { q: 'how do i ferment?', a: 'fermentation guides: koji (40h), miso (6mo), tempeh (24h), sauerkraut (2w), kimchi (1w), sourdough (ongoing). transform food into health through time and entanglement.', link: '/fermentation', type: 'tool' },
  { q: 'synchronize my nervous system', a: 'mandala for breath & coherence. inhale as the ring expands. exhale as it contracts. resonance frequency (5-5) for heart peak. extended exhale (4-8) for calm.', link: '/mandala', type: 'tool' },
  { q: 'what time is it?', a: 'phronesis timepiece: time measured by coherence, not mechanics. where are you oscillating?', link: '/timepiece', type: 'tool' },
  { q: 'how do i build vegan protein?', a: 'vegan protein pair profiler: discover which plant proteins complement each other. lysine. methionine. complete amino acid profiles.', link: '/vegan-protein', type: 'tool' },
  { q: 'use ai to deepen practice', a: 'ai tailoring studio: context-aware chat grounded in phronesis. ask qwen about coherence, fear, formation, deciding', link: '/ai/chat', type: 'tool' },
  { q: 'what is the field state?', a: 'read the present-field: real-time collective coherence, temperature, vitality, stress, emotion', link: '/field/laserbrain', type: 'tool' },
  { q: 'entrain me to coherence', a: 'send your coherence state to laserbrain. the field will entrain to you, and you to it', link: '/field/laserbrain', type: 'tool' },
  { q: 'show team coherence', a: 'collective dashboard: see how your team is entangled. real-time synchronization tracking', link: '/field/collective', type: 'tool' },
  { q: 'how do i decide?', a: 'start with decide — y→x framework for every choice', link: '/decide', type: 'tool' },
  { q: 'how do i appreciate who formed me?', a: 'cure ur fear: gratitude worksheet + spreadsheet for naming those who shaped you', link: '/cure-ur-fear', type: 'tutorial' },
  { q: 'how do i understand fear?', a: 'appreciate fear: dynamic typing to study what your fears reveal about what you love', link: '/fear', type: 'tutorial' },
  { q: 'what is phronesis?', a: 'practical wisdom in determining ends & the means to attain them', link: '/about', type: 'concept' },
  { q: 'how do i know others share my thoughts?', a: 'watch: curated videos from researchers on vulnerability, connection, belonging', link: '/watch', type: 'video' },
  { q: 'explore the field', a: 'instruments, games, ai collaboration — interactive tools for thinking', link: '/field', type: 'tool' },
  { q: 'read research', a: '30+ papers on formalization, verification, displacement', link: '/papers', type: 'resource' },
  { q: 'talk to alice', a: 'free ai conversation — no charge, real reasoning', link: '/field/ai', type: 'tool' },
  { q: 'work together', a: 'custom systems: $3,500 integration, open scope consulting', link: '/work/build', type: 'service' },
  { q: 'learn design', a: 'free courses + $29 book on practical wisdom applied', link: '/courses', type: 'course' },
  { q: 'how do i build emotional intelligence?', a: 'watch: daniel goleman on emotional awareness & regulation in relationship', link: '/watch', type: 'video' },
  { q: 'how do i know my values?', a: 'study fear: your fears reveal what you care about most', link: '/fear', type: 'tutorial' },
  { q: 'how do i belong?', a: 'the framework: social domain first — belonging is the foundation of self-actualization', link: '/framework', type: 'concept' },
]

export default function Alice() {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [results, setResults] = useState<typeof GUIDES>([])
  const [framework, setFramework] = useState<FrameworkResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (search.trim()) {
      setLoading(true)

      // Analyze via framework (sin→cos)
      fetch('https://api.phronesis.world/icm/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: search })
      })
        .then(r => r.json())
        .then((data: FrameworkResponse) => {
          setFramework(data)
        })
        .catch(() => setFramework(null))
        .finally(() => setLoading(false))

      const query = search.toLowerCase()

      // Prioritize exact phrase matches and "how do i" questions
      const scored = GUIDES.map(g => {
        let score = 0
        if (g.q.includes(query)) score += 10
        if (g.a.includes(query)) score += 5
        if (query.includes('how do i') && g.type === 'tutorial') score += 3
        if (query.includes('how do i') && g.type === 'video') score += 2
        if (query.includes('watch') && g.type === 'video') score += 5
        if (query.includes('fear') && (g.type === 'tutorial' || g.link.includes('fear'))) score += 5
        if (query.includes('decide') && g.link.includes('decide')) score += 5
        return { ...g, score }
      })

      const filtered = scored
        .filter(g => g.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)

      setResults(filtered.length > 0 ? filtered : GUIDES.slice(0, 3))
    } else {
      setResults([])
      setFramework(null)
    }
  }, [search])

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus()
    }
  }, [open])

  return (
    <>
      {/* Alice button */}
      <button
        onClick={() => setOpen(!open)}
        aria-label="alice search"
        style={{
          position: 'fixed',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 50,
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: '#fff',
          border: '2px solid #d8d6cd',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(24, 24, 26, 0.1)',
          transition: 'all 0.3s ease',
        }}
        onMouseOver={(e) => {
          (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(24, 24, 26, 0.15)'
          ;(e.currentTarget as HTMLElement).style.transform = 'scale(1.05)'
        }}
        onMouseOut={(e) => {
          (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(24, 24, 26, 0.1)'
          ;(e.currentTarget as HTMLElement).style.transform = 'scale(1)'
        }}
      >
        {/* Alice's eyes: animated rainbow bar */}
        <div
          style={{
            width: '28px',
            height: '3px',
            borderRadius: '2px',
            backgroundImage: SPECTRUM,
            backgroundSize: '200% 100%',
            animation: 'alice-flow 3s linear infinite',
          }}
        />
      </button>

      {/* Alice panel */}
      {open && (
        <div
          style={{
            position: 'fixed',
            bottom: '96px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 40,
            width: '380px',
            maxHeight: '480px',
            background: '#fff',
            border: '1px solid #d8d6cd',
            borderRadius: '12px',
            boxShadow: '0 20px 60px -30px rgba(24, 24, 26, 0.4)',
            display: 'flex',
            flexDirection: 'column',
            fontFamily: 'var(--font-mono), "SF Mono", ui-monospace, Menlo, monospace',
            fontSize: '13px',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '16px',
              borderBottom: '1px solid #e6e4dc',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontWeight: 600, color: '#18181a', marginBottom: '2px' }}>alice</div>
              <div style={{ fontSize: '11px', color: '#9a988f' }}>phronetic search</div>
            </div>
            <button
              onClick={() => { setOpen(false); setSearch(''); setResults([]); }}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '18px',
                cursor: 'pointer',
                color: '#9a988f',
                padding: '0',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ×
            </button>
          </div>

          {/* Search input */}
          <div style={{ padding: '12px' }}>
            <input
              ref={inputRef}
              type="text"
              placeholder="how do i... ?"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #e6e4dc',
                borderRadius: '6px',
                fontSize: '13px',
                fontFamily: 'inherit',
                boxSizing: 'border-box',
                background: '#f9fafb',
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && results.length > 0) {
                  window.location.href = results[0].link
                }
              }}
            />
          </div>

          {/* Results */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '0',
            }}
          >
            {/* Framework analysis (sin→cos) */}
            {framework && !loading && (
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #e6e4dc', background: '#f9f8f5' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', marginBottom: '8px' }}>framework read</div>
                <div style={{ fontSize: '12px', lineHeight: 1.5, color: '#18181a', marginBottom: '8px' }}>
                  <div style={{ marginBottom: '6px' }}><span style={{ fontWeight: 600 }}>sin (state):</span> {framework.displacement}</div>
                  <div style={{ marginBottom: '6px' }}><span style={{ fontWeight: 600 }}>cos (move):</span> {framework.theOneMove}</div>
                </div>
              </div>
            )}

            {loading && (
              <div style={{ padding: '16px', color: '#9a988f', fontSize: '12px' }}>
                analyzing...
              </div>
            )}

            {results.length > 0 && (
              <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#9a988f', padding: '8px 16px 0' }}>guides</div>
            )}

            {results.length > 0 ? (
              results.map((guide, i) => {
                const typeColors: Record<string, string> = {
                  'tutorial': '#db3a2a',
                  'tool': '#3a93c9',
                  'video': '#44b08a',
                  'concept': '#f3c03e',
                  'resource': '#d98cb3',
                  'course': '#e87f36',
                  'service': '#9a7c4a',
                }
                const typeColor = typeColors[guide.type] || '#9a988f'
                return (
                  <Link
                    key={i}
                    href={guide.link}
                    onClick={() => { setOpen(false); setSearch(''); }}
                    style={{
                      display: 'block',
                      padding: '12px 16px',
                      borderBottom: i < results.length - 1 ? '1px solid #e6e4dc' : 'none',
                      textDecoration: 'none',
                      color: 'inherit',
                      transition: 'background 0.2s',
                    }}
                    onMouseOver={(e) => {
                      (e.currentTarget as HTMLElement).style.background = '#f9fafb'
                    }}
                    onMouseOut={(e) => {
                      (e.currentTarget as HTMLElement).style.background = 'transparent'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                      <div style={{ fontSize: '12px', color: '#9a988f' }}>
                        {guide.q}
                      </div>
                      <span style={{
                        fontSize: '9px',
                        padding: '2px 6px',
                        background: typeColor,
                        color: '#fff',
                        borderRadius: '3px',
                        textTransform: 'uppercase',
                        fontWeight: 600,
                        letterSpacing: '.04em',
                        flexShrink: 0,
                        marginLeft: '8px',
                      }}>
                        {guide.type}
                      </span>
                    </div>
                    <div style={{ fontSize: '13px', color: '#18181a', lineHeight: 1.4 }}>
                      {guide.a}
                    </div>
                  </Link>
                )
              })
            ) : search.trim() ? (
              <div style={{ padding: '16px', color: '#9a988f', fontSize: '12px' }}>
                no matches — try: decide, field, papers, ai, work, learn
              </div>
            ) : (
              <div style={{ padding: '16px', color: '#9a988f', fontSize: '12px', lineHeight: 1.6 }}>
                <div style={{ marginBottom: '8px', fontWeight: 600 }}>welcome to phronesis</div>
                <div>type a question or choose from popular topics below</div>
              </div>
            )}
          </div>

          {/* Quick topics */}
          {!search && (
            <div
              style={{
                padding: '12px 16px',
                borderTop: '1px solid #e6e4dc',
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              {['decide', 'field', 'papers', 'ai'].map(topic => (
                <button
                  key={topic}
                  onClick={() => setSearch(topic)}
                  style={{
                    padding: '4px 8px',
                    background: '#f9fafb',
                    border: '1px solid #e6e4dc',
                    borderRadius: '4px',
                    fontSize: '11px',
                    cursor: 'pointer',
                    color: '#18181a',
                    textTransform: 'uppercase',
                    letterSpacing: '.08em',
                    transition: 'all 0.2s',
                  }}
                  onMouseOver={(e) => {
                    (e.currentTarget as HTMLElement).style.background = '#e6e4dc'
                  }}
                  onMouseOut={(e) => {
                    (e.currentTarget as HTMLElement).style.background = '#f9fafb'
                  }}
                >
                  {topic}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <style>{`
        @keyframes alice-flow {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
      `}</style>
    </>
  )
}
