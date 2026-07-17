'use client'

import { useState } from 'react'

interface FermentGuide {
  name: string
  category: string
  timeframe: string
  temperature: string
  difficulty: string
  health: string[]
  steps: string[]
  ingredients: string[]
}

const GUIDES: FermentGuide[] = [
  {
    name: 'Koji',
    category: 'Mold Culture',
    timeframe: '40-48 hours',
    temperature: '25-27°C (77-81°F)',
    difficulty: 'Medium',
    health: ['Enzyme production', 'Mineral bioavailability', 'Nervous system support', 'Gut coherence'],
    ingredients: ['Brown rice', 'Koji spores (Aspergillus oryzae)'],
    steps: [
      'Steam brown rice until just cooked (not mushy)',
      'Cool to 25-27°C',
      'Inoculate with koji spores',
      'Incubate in humid, warm environment (wrap in damp cloth)',
      'Monitor for white mycelium growth (24-48 hours)',
      'Ready when rice is covered in white fuzz and smells sweet',
      'Dry for storage or use fresh',
    ],
  },
  {
    name: 'Miso',
    category: 'Fermented Paste',
    timeframe: '6-12 months',
    temperature: '15-20°C (59-68°F)',
    difficulty: 'Medium',
    health: ['Gut microbiome', 'Digestive enzymes', 'Nervous system coupling', 'Anti-inflammatory'],
    ingredients: ['Soybeans', 'Koji (or koji rice)', 'Sea salt', 'Water'],
    steps: [
      'Cook soybeans until soft, cool completely',
      'Make koji rice or use koji powder',
      'Mix soybeans + koji at 1:1 ratio',
      'Add 5-8% sea salt by weight',
      'Pound mixture into paste',
      'Pack tightly into jar, press to remove air pockets',
      'Cover with cloth, let ferment 6-12 months at cool temperature',
      'Stir occasionally, skim white mold if it appears',
      'Ready when deep brown and complex aroma',
    ],
  },
  {
    name: 'Tempeh',
    category: 'Soy Culture',
    timeframe: '24 hours',
    temperature: '30-32°C (86-90°F)',
    difficulty: 'Hard',
    health: ['Complete protein', 'Bioavailable B12', 'Probiotics', 'Nervous system'],
    ingredients: ['Dried soybeans', 'Tempeh starter (Rhizopus)', 'Vinegar'],
    steps: [
      'Soak soybeans 12 hours, cook until soft',
      'Drain and cool to 30°C',
      'Inoculate with tempeh starter',
      'Mix gently to distribute spores',
      'Incubate in warm container 24 hours',
      'Watch for mycelium binding beans together (white fuzzy growth)',
      'Fermentation complete when beans form solid cake',
      'Refrigerate to slow fermentation',
      'Steam or cook before eating',
    ],
  },
  {
    name: 'Sauerkraut',
    category: 'Lactobacillus',
    timeframe: '2-4 weeks',
    temperature: '15-20°C (59-68°F)',
    difficulty: 'Easy',
    health: ['Lactobacillus', 'Gut coherence', 'Immune support', 'Vagal tone'],
    ingredients: ['Cabbage', 'Sea salt (2% by weight)'],
    steps: [
      'Chop cabbage finely',
      'Weigh it, calculate 2% salt (e.g., 1kg cabbage = 20g salt)',
      'Mix cabbage + salt in bowl, let sit 10 minutes',
      'Cabbage will release liquid (brine)',
      'Pack tightly into jar, press until brine covers cabbage',
      'Keep submerged (use weight or cloth)',
      'Cover loosely, ferment at room temperature 2-4 weeks',
      'Taste daily after 1 week - ready when tangy',
      'Refrigerate to slow fermentation',
    ],
  },
  {
    name: 'Kimchi',
    category: 'Lactobacillus',
    timeframe: '3-7 days (room temp), then refrigerate',
    temperature: '18-22°C (64-72°F)',
    difficulty: 'Easy',
    health: ['Lactobacillus', 'Capsaicin (nervous activation)', 'Gut microbiome', 'Anti-inflammatory'],
    ingredients: ['Napa cabbage', 'Sea salt', 'Garlic', 'Ginger', 'Red chili flakes', 'Rice bran or flour'],
    steps: [
      'Cut napa cabbage into quarters, soak in salt brine (5% salt) 4 hours',
      'Rinse, drain well',
      'Make paste: garlic, ginger, chili flakes, rice flour + water',
      'Mix into cabbage layers',
      'Pack tightly into jar',
      'Press down, let brine cover',
      'Ferment at room temperature 3-7 days',
      'Refrigerate when desired tang reached',
      'Continues to ferment slowly in fridge',
    ],
  },
  {
    name: 'Sourdough Starter',
    category: 'Wild Yeast',
    timeframe: '5-7 days (setup), then ongoing',
    temperature: '20-24°C (68-75°F)',
    difficulty: 'Easy',
    health: ['Lactobacillus & yeast', 'Gluten breakdown', 'Digestibility', 'Nervous system resilience'],
    ingredients: ['Whole grain flour (rye, spelt, or wheat)', 'Water'],
    steps: [
      'Mix 50g flour + 50g water in jar',
      'Cover loosely, let sit at room temperature',
      'Each day: discard half, feed with 50g flour + 50g water',
      'By day 3-5, you\'ll see bubbles (wild fermentation starting)',
      'Continue daily feedings until consistent rise (doubles in 8-12 hours)',
      'When predictable, it\'s ready',
      'Keep at room temperature (feed daily) or refrigerate (feed weekly)',
      'Use for bread: take some starter, mix with flour, water, salt, let ferment 12-24 hours',
    ],
  },
]

export default function Fermentation() {
  const [selected, setSelected] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'steps' | 'health'>('overview')

  const guide = GUIDES.find(g => g.name === selected)
  const categories = Array.from(new Set(GUIDES.map(g => g.category)))

  return (
    <div style={{ minHeight: '100vh', padding: '40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      <header style={{ marginBottom: '60px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600, fontSize: 14 }}>← back</a>
        <h1 style={{ fontSize: '2.4em', fontWeight: 400, margin: '20px 0 0 0', letterSpacing: '-.02em' }}>fermentation guides</h1>
        <p style={{ fontSize: 12, color: '#9a988f', margin: '8px 0 0 0' }}>learn to transform food into health</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', maxWidth: '1400px' }}>
        {/* Left: Fermentation selector */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 20px 0' }}>Select fermentation</p>

          {categories.map(category => (
            <div key={category} style={{ marginBottom: '32px' }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: '#6b6b64', textTransform: 'capitalize', margin: '0 0 12px 0' }}>{category}</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                {GUIDES.filter(g => g.category === category).map(guide => (
                  <button
                    key={guide.name}
                    onClick={() => setSelected(guide.name)}
                    style={{
                      padding: '12px',
                      background: selected === guide.name ? '#18181a' : '#fff',
                      color: selected === guide.name ? '#fff' : '#18181a',
                      border: `1px solid ${selected === guide.name ? '#18181a' : '#d8d6cd'}`,
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                    }}
                    onMouseOver={(e) => {
                      if (selected !== guide.name) {
                        (e.currentTarget as HTMLElement).style.background = '#f9fafb'
                      }
                    }}
                    onMouseOut={(e) => {
                      if (selected !== guide.name) {
                        (e.currentTarget as HTMLElement).style.background = '#fff'
                      }
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: '4px' }}>{guide.name}</div>
                    <div style={{ fontSize: '11px', color: selected === guide.name ? 'rgba(255,255,255,0.7)' : '#9a988f' }}>
                      {guide.timeframe}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Right: Guide details */}
        <div>
          {guide ? (
            <>
              <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px', marginBottom: '24px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Overview</p>
                <h2 style={{ fontSize: '24px', fontWeight: 600, color: '#18181a', margin: '0 0 16px 0' }}>{guide.name}</h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', fontSize: '12px' }}>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Timeframe</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{guide.timeframe}</p>
                  </div>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Temperature</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{guide.temperature}</p>
                  </div>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Difficulty</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{guide.difficulty}</p>
                  </div>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Category</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{guide.category}</p>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', borderBottom: '1px solid #d8d6cd' }}>
                {(['overview', 'steps', 'health'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    style={{
                      padding: '12px 16px',
                      background: 'none',
                      border: 'none',
                      borderBottom: activeTab === tab ? '2px solid #18181a' : '2px solid transparent',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: activeTab === tab ? '#18181a' : '#9a988f',
                      cursor: 'pointer',
                      textTransform: 'capitalize',
                      transition: 'all 0.2s',
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Content */}
              {activeTab === 'overview' && (
                <div>
                  <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Ingredients</p>
                  <ul style={{ fontSize: '12px', color: '#6b6b64', lineHeight: 1.8, margin: '0 0 24px 20px', padding: 0 }}>
                    {guide.ingredients.map((ing, i) => (
                      <li key={i}>{ing}</li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === 'steps' && (
                <div>
                  <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Instructions</p>
                  <ol style={{ fontSize: '12px', color: '#6b6b64', lineHeight: 1.8, margin: 0, paddingLeft: '20px' }}>
                    {guide.steps.map((step, i) => (
                      <li key={i} style={{ marginBottom: '8px' }}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}

              {activeTab === 'health' && (
                <div>
                  <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Health benefits</p>
                  <ul style={{ fontSize: '12px', color: '#6b6b64', lineHeight: 1.8, margin: 0, paddingLeft: '20px' }}>
                    {guide.health.map((benefit, i) => (
                      <li key={i}>{benefit}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div style={{ padding: '40px', textAlign: 'center', color: '#9a988f' }}>
              <p style={{ fontSize: '13px', lineHeight: 1.6 }}>select a fermentation to learn how to transform food into health</p>
            </div>
          )}
        </div>
      </div>

      {/* Info section */}
      <div style={{ marginTop: '100px', maxWidth: '900px', padding: '32px', background: 'rgba(212, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 16px 0' }}>Why ferment?</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', fontSize: '12px', color: '#6b6b64', lineHeight: 1.6 }}>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Gut coherence</p>
            <p style={{ margin: 0 }}>Fermented foods feed beneficial bacteria. Your microbiome entangles your nervous system. Lactobacillus speaks to your vagus nerve.</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Bioavailability</p>
            <p style={{ margin: 0 }}>Fermentation breaks down proteins into amino acids, minerals into absorbable forms. Your body recognizes and uses them immediately.</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Time transformation</p>
            <p style={{ margin: 0 }}>Fermentation is alchemy. Simple ingredients become complex, living foods. Yeast and bacteria teach you: patience transforms.</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Vegan participation</p>
            <p style={{ margin: 0 }}>Fermentation requires no extraction. You don't consume organisms; you invite them to transform your food. Pure entanglement.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
