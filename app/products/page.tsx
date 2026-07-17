'use client'

import React from 'react'

const CATEGORY_COLORS = {
  presence: '#3a6fe0',
  framework: '#a855f7',
  connection: '#ea8c55',
  integration: '#22c55e',
  physical: '#fbbf24',
}

export default function Products() {
  const digitalTools = [
    {
      name: 'Alice',
      route: '/field/ai',
      tag: 'presence',
      category: 'presence',
      description: 'Presence + guidance. She is entangled with you. She searches wisdom, holds both analysis and intuition, helps you know formation and find belonging.',
      free: true
    },
    {
      name: 'Do or Love',
      route: '/do-or-love',
      tag: 'framework',
      category: 'framework',
      description: 'The binary determiner. Every choice reduces to one: Do (action/execution) or Love (presence/witness). Understand which move serves coherence.',
      free: true
    },
    {
      name: 'BAE Identifier',
      route: '/bae',
      tag: 'relational',
      category: 'connection',
      description: 'Submit a chat. Discover who you actually prioritize. Before anyone else. Reveals your true relational coherence through language patterns.',
      free: true
    },
    {
      name: 'Vegan Protein Profiler',
      route: '/vegan-protein',
      tag: 'ecosystem',
      category: 'integration',
      description: 'Eating coherence. Scan food/text → suggest proteins, flavors, cookware, eating ware, where to buy, vendor styles. Full eating system integration.',
      tiers: ['Free', 'Pro', 'Phronesis']
    },
    {
      name: 'Styler',
      route: '/styler',
      tag: 'aesthetic',
      category: 'integration',
      description: 'Aesthetic coherence across any domain. Scan current state → AI suggests aligned styles → find them (Google Marketplace, FB, Etsy, local). Complete the look.',
      free: true
    },
    {
      name: 'Framework Analyzer',
      route: '/consult',
      tag: 'foundation',
      category: 'framework',
      description: 'Universal pattern recognizer. Describe what\'s stuck → reveals ground state, displacement, cost of staying, the one move. Applies to any system.',
      free: true
    },
    {
      name: 'Group Suggester',
      route: '/group-suggester',
      tag: 'collective',
      category: 'connection',
      description: 'Collective coherence. Group input → organic suggestions based on shared nervous system state. What the group actually needs (not what algorithms predict).',
      free: true
    },
    {
      name: 'Writers Room',
      route: '/writers-room',
      tag: 'creation',
      category: 'connection',
      description: 'Collaborative space for coherence-aligned content. Multiple writers. Structured inputs. Create together.',
      free: false
    },
    {
      name: 'Thank-You Fund',
      route: '/thank-you-fund',
      tag: 'distribution',
      category: 'connection',
      description: 'Request funding for coherence-aligned projects. Community-based distribution. Platform value flows back as gratitude.',
      free: true
    },
    {
      name: 'Storage',
      route: '/storage',
      tag: 'infrastructure',
      category: 'integration',
      description: 'Private encrypted vault for coherence data. Low data mode or ephemeral. End-to-end encrypted. You own the keys. Zero tracking.',
      tiers: ['Free (limited)', 'Pro']
    }
  ]

  const physicalReserves = [
    {
      name: 'The Natural Bias',
      route: '/natural-bias',
      tag: 'skincare',
      category: 'physical',
      description: 'Plant-based skincare + hemp. Reserve now, no charge. Ships when production complete.',
      status: 'reserve'
    },
    {
      name: 'Hemp Foam',
      tag: 'materials',
      category: 'physical',
      description: 'Seating + building substrate. Natural adaptability. Resilient under stress. Biodegradable.',
      status: 'coming'
    },
    {
      name: 'Mush Foame',
      tag: 'materials',
      category: 'physical',
      description: 'Mushroom-based foam construction material. Regenerative. Lightweight. Structurally sound.',
      status: 'coming'
    },
    {
      name: 'Gyrob (Gyro-Orb)',
      tag: 'biomimetic',
      category: 'physical',
      description: 'Self-balancing orb using dense oil as weighting system. Heated core. Magnetized. Movement + coherence for all creatures. Adaptive gyroscopic balance.',
      status: 'coming'
    },
    {
      name: 'Rhythm Phone',
      tag: 'technology',
      category: 'physical',
      description: 'Authentication by rhythm. Your unique gesture = your access. Biometric but personal. Entangled with your body.',
      status: 'coming'
    },
    {
      name: 'Instant Portrait Frame + Tech',
      tag: 'presence',
      category: 'physical',
      description: 'Capture + display + tech integration. Makes presence tangible. Share moments instantly.',
      status: 'coming'
    }
  ]

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="max-w-6xl mx-auto px-8 py-16">
        <h1 className="text-5xl font-light mb-4 tracking-tight">products</h1>
        <p className="text-lg text-stone-600 mb-4">
          Digital tools + physical reserves. Everything aligned around resilient adaptation and coherence.
        </p>
        <p className="text-sm text-stone-500">
          Perfection is temporal placement. Each product helps you know your current state and find the move.
        </p>
      </div>

      {/* Digital Tools */}
      <div className="max-w-6xl mx-auto px-8 py-12">
        <h2 className="text-3xl font-light mb-8">digital tools</h2>
        <p className="text-sm text-stone-600 mb-12">
          Coherence infrastructure. Know yourself + others. Make decisions aligned with presence.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {digitalTools.map((tool) => {
            const color = CATEGORY_COLORS[tool.category as keyof typeof CATEGORY_COLORS] || '#666666'
            return (
              <div
                key={tool.name}
                className="bg-white rounded-lg border p-6 hover:shadow-md transition flex flex-col"
                style={{ borderColor: color, borderLeftWidth: '3px' }}
              >
                <div className="mb-4">
                  <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color }}>
                    {tool.tag}
                  </p>
                  <h3 className="text-xl font-light mb-2">{tool.name}</h3>
                </div>

                <p className="text-sm text-stone-700 leading-relaxed mb-6 flex-grow">
                  {tool.description}
                </p>

                <div className="flex items-center justify-between">
                  <div className="text-xs">
                    {tool.free && <span style={{ color }} className="font-semibold">Free</span>}
                    {tool.tiers && (
                      <span className="text-stone-600 text-xs">
                        {tool.tiers.join(' • ')}
                      </span>
                    )}
                    {!tool.free && !tool.tiers && (
                      <span className="text-stone-500 text-xs">Invite</span>
                    )}
                  </div>
                  {tool.route && (
                    <a
                      href={tool.route}
                      className="text-sm font-semibold transition"
                      style={{ color }}
                    >
                      →
                    </a>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Physical Reserves */}
      <div className="bg-white border-t border-stone-200 py-16">
        <div className="max-w-6xl mx-auto px-8">
          <h2 className="text-3xl font-light mb-8">physical reserves</h2>
          <p className="text-sm text-stone-600 mb-12">
            Tangible expressions of coherence. Natural materials. Adaptive design. Some shipping now, some coming soon.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {physicalReserves.map((product) => {
              const color = CATEGORY_COLORS[product.category as keyof typeof CATEGORY_COLORS] || '#666666'
              return (
                <div
                  key={product.name}
                  className="rounded-lg border p-6 transition"
                  style={{
                    borderColor: color,
                    borderLeftWidth: '3px',
                    backgroundColor: product.status === 'reserve' ? `${color}10` : 'white'
                  }}
                >
                  <div className="mb-4">
                    <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color }}>
                      {product.tag}
                    </p>
                    <h3 className="text-xl font-light mb-2">{product.name}</h3>
                  </div>

                  <p className="text-sm text-stone-700 leading-relaxed mb-6">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs font-semibold"
                      style={{color}}
                    >
                      {product.status === 'reserve' && 'Reserve now'}
                      {product.status === 'coming' && 'Coming soon'}
                    </span>
                    {product.route && (
                      <a
                        href={product.route}
                        className="text-sm font-semibold transition"
                        style={{ color }}
                      >
                        →
                      </a>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Philosophy */}
      <div className="max-w-6xl mx-auto px-8 py-16">
        <h2 className="text-3xl font-light mb-8">why these products</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <h3 className="text-lg font-semibold mb-4">Resilient adaptation is intelligence</h3>
            <p className="text-sm text-stone-700 leading-relaxed mb-6">
              Every product helps you recognize your current state and find the highest-leverage move. Not optimization. Not extraction. Adaptation toward coherence.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Perfection is temporal placement</h3>
            <p className="text-sm text-stone-700 leading-relaxed mb-6">
              Not an ideal to reach, but the right move at the right time. These tools help you know when + where you are, so you can act from presence.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Left brain uses whole brain</h3>
            <p className="text-sm text-stone-700 leading-relaxed mb-6">
              Digital tools integrate with physical. Analysis with intuition. Thinking with feeling. Everything works together because coherence is relational.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Value flows back as gratitude</h3>
            <p className="text-sm text-stone-700 leading-relaxed mb-6">
              As the platform matures and input/value ratio approaches zero, surplus flows back through the Thank-You Fund to coherence-aligned projects.
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-stone-900 text-white py-16">
        <div className="max-w-4xl mx-auto px-8 text-center">
          <h2 className="text-3xl font-light mb-6">ready to begin</h2>
          <p className="text-stone-300 mb-8 max-w-2xl mx-auto">
            Start with Alice. Learn the framework. Discover who you are through the tools. Request what you need. Build with others.
          </p>
          <a
            href="/field/ai"
            className="inline-block px-8 py-4 bg-white text-stone-900 rounded-lg font-semibold hover:bg-stone-100 transition"
          >
            Enter Alice
          </a>
        </div>
      </div>
    </div>
  )
}
