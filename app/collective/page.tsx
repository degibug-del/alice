'use client'

import { useState } from 'react'

interface Protocol {
  name: string
  groupSize: string
  duration: string
  difficulty: string
  instructions: string[]
  benefits: string[]
}

const PROTOCOLS: Protocol[] = [
  {
    name: 'Synchronized Breathing Circle',
    groupSize: '2-8 people',
    duration: '10-15 minutes',
    difficulty: 'Easy',
    instructions: [
      'Sit in circle, facing each other',
      'All begin breathing the same pattern together',
      'Resonance frequency (5-5) recommended for groups',
      'Start by one person leading the count aloud: "inhale 2-3-4-5, exhale 2-3-4-5"',
      'After 3-4 cycles, count becomes silent',
      'Feel your nervous systems coupling',
      'Notice: heartbeats may synchronize, breathing becomes one',
      'After 10 minutes, breath naturally transitions',
    ],
    benefits: [
      'Nervous system synchronization',
      'Collective coherence',
      'Entanglement activation',
      'Belonging intensification',
      'Group heart rate variability optimization',
      'Simultaneous parasympathetic activation',
    ],
  },
  {
    name: 'Family Sleep Ritual',
    groupSize: '2-4 people (family/partners)',
    duration: '15-20 minutes',
    difficulty: 'Easy',
    instructions: [
      'All gather in bedroom or sleeping space 30 minutes before sleep',
      'Begin with mandala slow breathing together (6-2-6-2)',
      'Lead into movement: gentle swaying, oscillating sway together',
      'Share one gratitude or formation moment each',
      'Humming together (1-2 minutes): "ahhh" or "OM"',
      'Extended exhale breathing: 4-8 pattern',
      'Lie down together, maintain connection (hand-holding optional)',
      'End with 2-3 minutes of silence before sleep',
    ],
    benefits: [
      'Collective nervous system shift to parasympathetic',
      'Family entanglement deepening',
      'Sleep quality for all',
      'Shared coherence before deep rest',
      'Trust and belonging reinforcement',
      'Morning coherence carryover',
    ],
  },
  {
    name: 'Workplace Coherence Reset',
    groupSize: '3-12 people (team)',
    duration: '5-10 minutes',
    difficulty: 'Easy',
    instructions: [
      'Team gathers (in person or on video)',
      'Everyone stands (or sits if remote)',
      'Guide leads extended exhale breathing (4-8)',
      'After 2 minutes: gargling together (30 seconds)',
      'Then: humming together (1 minute)',
      'Return to extended exhale',
      'Close with 1 minute of silence/stillness',
      'Can happen mid-morning or before difficult meetings',
    ],
    benefits: [
      'Collective stress reduction',
      'Team coherence spike',
      'Conflict prevention',
      'Decision-making clarity improvement',
      'Group nervous system alignment',
      'Belonging and trust building',
    ],
  },
  {
    name: 'Community Mandala Session',
    groupSize: '5-50+ people',
    duration: '20-30 minutes',
    difficulty: 'Medium',
    instructions: [
      'Gather in circle (or rows if large)',
      'Project mandala on wall or screen for all to see',
      'Guide (1 person) speaks: "We breathe together now"',
      'All follow mandala breathing pattern together (resonance 5-5 recommended)',
      'After 10 minutes: transition to slow breathing (6-2-6-2)',
      'Guide may speak about entanglement, coherence, belonging',
      'Invite sharing if desired: 1-2 minutes each',
      'End with mandala slow breathing together',
      'Seated silence for 2-3 minutes before closing',
    ],
    benefits: [
      'Collective field entanglement',
      'Large-group coherence',
      'Shared presence activation',
      'Community belonging',
      'Simultaneous nervous system reset',
      'Collective healing potential',
    ],
  },
  {
    name: 'Coupled Oscillation Meditation',
    groupSize: '2 people (partners/friends)',
    duration: '15-20 minutes',
    difficulty: 'Medium',
    instructions: [
      'Sit facing each other, 2-3 feet apart',
      'Begin eye contact (soft, not intense)',
      'One person leads breath rhythm (5-5 resonance)',
      'Other mirrors the breathing exactly',
      'No speaking. Just presence and synchronization',
      'After 5 minutes: switch who leads',
      'Continue alternating every 5 minutes',
      'Can add hand-holding or gentle hand pressure on chest',
      'End with seated silence, maintaining gaze',
    ],
    benefits: [
      'Deep interpersonal entanglement',
      'Nervous system coupling',
      'Trust deepening',
      'Attachment security',
      'Reciprocal coherence',
      'Relational healing',
    ],
  },
  {
    name: 'Fermentation Circle',
    groupSize: '4-8 people',
    duration: '60 minutes (ongoing)',
    difficulty: 'Medium',
    instructions: [
      'Group gathers weekly to make fermented foods together',
      'Start with synchronized breathing (5-5)',
      'Collectively prepare sauerkraut, kimchi, or tempeh',
      'Work in rhythm: chop, mix, pack in jars',
      'Humming or singing while preparing',
      'Share why fermentation matters to each person',
      'Place fermentation jars in shared space',
      'End with mandala slow breathing together',
      'Return weekly to check jars, tend to fermentation',
    ],
    benefits: [
      'Collective creation',
      'Time transformation together',
      'Shared responsibility for food',
      'Weekly coherence ritual',
      'Entanglement through creation',
      'Practical vegan nourishment collaboration',
    ],
  },
]

export default function CollectiveProtocols() {
  const [selected, setSelected] = useState<string | null>(null)

  const guide = PROTOCOLS.find(p => p.name === selected)

  return (
    <div style={{ minHeight: '100vh', padding: '40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      <header style={{ marginBottom: '60px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600, fontSize: 14 }}>← back</a>
        <h1 style={{ fontSize: '2.4em', fontWeight: 400, margin: '20px 0 0 0', letterSpacing: '-.02em' }}>collective protocols</h1>
        <p style={{ fontSize: 12, color: '#9a988f', margin: '8px 0 0 0' }}>shared practices for nervous system entanglement</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', maxWidth: '1400px' }}>
        {/* Left: Protocol selector */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 20px 0' }}>Protocols</p>

          <div style={{ display: 'grid', gap: '12px' }}>
            {PROTOCOLS.map(protocol => (
              <button
                key={protocol.name}
                onClick={() => setSelected(protocol.name)}
                style={{
                  padding: '16px',
                  background: selected === protocol.name ? '#18181a' : '#fff',
                  color: selected === protocol.name ? '#fff' : '#18181a',
                  border: `1px solid ${selected === protocol.name ? '#18181a' : '#d8d6cd'}`,
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s',
                }}
                onMouseOver={(e) => {
                  if (selected !== protocol.name) {
                    (e.currentTarget as HTMLElement).style.background = '#f9fafb'
                  }
                }}
                onMouseOut={(e) => {
                  if (selected !== protocol.name) {
                    (e.currentTarget as HTMLElement).style.background = '#fff'
                  }
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: '6px' }}>{protocol.name}</div>
                <div style={{ fontSize: '11px', color: selected === protocol.name ? 'rgba(255,255,255,0.7)' : '#9a988f' }}>
                  {protocol.groupSize} · {protocol.duration}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Protocol details */}
        <div>
          {guide ? (
            <>
              <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px', marginBottom: '24px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Overview</p>
                <h2 style={{ fontSize: '22px', fontWeight: 600, color: '#18181a', margin: '0 0 16px 0' }}>{guide.name}</h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', fontSize: '12px', marginBottom: '16px' }}>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Group Size</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{guide.groupSize}</p>
                  </div>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Duration</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{guide.duration}</p>
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Difficulty</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{guide.difficulty}</p>
                  </div>
                </div>
              </div>

              {/* Instructions */}
              <div style={{ marginBottom: '24px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>How to practice</p>
                <ol style={{ fontSize: '12px', color: '#6b6b64', lineHeight: 1.8, margin: 0, paddingLeft: '20px' }}>
                  {guide.instructions.map((step, i) => (
                    <li key={i} style={{ marginBottom: '8px' }}>{step}</li>
                  ))}
                </ol>
              </div>

              {/* Benefits */}
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Collective benefits</p>
                <ul style={{ fontSize: '12px', color: '#6b6b64', lineHeight: 1.8, margin: 0, paddingLeft: '20px' }}>
                  {guide.benefits.map((benefit, i) => (
                    <li key={i}>{benefit}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div style={{ padding: '40px', textAlign: 'center', color: '#9a988f' }}>
              <p style={{ fontSize: '13px', lineHeight: 1.6 }}>select a protocol to see how to practice together</p>
            </div>
          )}
        </div>
      </div>

      {/* Info */}
      <div style={{ marginTop: '100px', maxWidth: '900px', padding: '32px', background: 'rgba(212, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 16px 0' }}>Why practice together?</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', fontSize: '12px', color: '#6b6b64', lineHeight: 1.6 }}>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Entanglement</p>
            <p style={{ margin: 0 }}>Two nervous systems synchronized become one field. Yeast alone ferments. Yeast + substrate + time = alive ecosystem. You alone coherent. You + others coherent = entangled field.</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Belonging</p>
            <p style={{ margin: 0 }}>You cannot actualize alone. The social domain is dominant. Collective protocols make belonging visible, tangible, rhythmic. You feel: I am known. We are synchronized. We matter together.</p>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Coherence multiplication</p>
            <p style={{ margin: 0 }}>Your individual coherence + partner coherence ≠ 2x. It's exponential. Coupled oscillators amplify. Two people breathing together create field. Ten people create presence. Fifty people create transformation. The more nervous systems entangled, the stronger the coherence.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
