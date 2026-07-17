'use client'

import React, { useState } from 'react'

/**
 * Phronesis Decision Map 2000
 *
 * at the center is any object, x. yea.
 *
 * x is the object.
 * This map exists to make one thing visible:
 * you own assets. they are yours. they are present.
 *
 * No training. No memory. No fantasy.
 * Only what you can actually bring to x.
 */

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.42)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.55)', borderRadius: 16, padding: '20px 22px' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />
const MONO = 'var(--font-mono), monospace'

type Ownership = 'mine' | 'partial' | 'not'

interface Asset {
  id: number
  name: string
  ownership: Ownership
}

const OWNERSHIP_LABEL: Record<Ownership, string> = {
  mine: 'yours',
  partial: 'partly',
  not: 'not yours'
}

const OWNERSHIP_COLOR: Record<Ownership, string> = {
  mine: '#5fbd48',
  partial: '#e87f36',
  not: '#9a988f'
}

function makeId() {
  return Date.now() + Math.floor(Math.random() * 1000)
}

const SUGGESTIONS = [
  'my mornings',
  'the money I already have',
  'the skill I practiced last year',
  'the two people who will actually show up',
  'the room I pay for',
  'my attention when I decide',
  'the tools I already own',
  'the hours after 8pm',
  'what I learned from last time',
  'the car / bike / legs',
]

export default function DecisionMap2000() {
  const [x, setX] = useState('')
  const [assets, setAssets] = useState<Asset[]>([])
  const [newAsset, setNewAsset] = useState('')

  const addAsset = (name?: string) => {
    const n = (name || newAsset).trim()
    if (!n) return
    setAssets(a => [...a, { id: makeId(), name: n, ownership: 'mine' }])
    setNewAsset('')
  }

  const setOwnership = (id: number, o: Ownership) => {
    setAssets(a => a.map(asset => asset.id === id ? { ...asset, ownership: o } : asset))
  }

  const removeAsset = (id: number) => {
    setAssets(a => a.filter(asset => asset.id !== id))
  }

  const owned = assets.filter(a => a.ownership === 'mine')
  const partial = assets.filter(a => a.ownership === 'partial')
  const notOwned = assets.filter(a => a.ownership === 'not')

  // simple visual map: YOU --(owned + partial)--> x
  const activeAssets = [...owned, ...partial]

  const loadExample = () => {
    setX('taking the new job in another city')
    setAssets([
      { id: makeId(), name: 'my mornings (6-9am)', ownership: 'mine' },
      { id: makeId(), name: 'the 4k I have saved', ownership: 'mine' },
      { id: makeId(), name: 'my current lease', ownership: 'not' },
      { id: makeId(), name: 'the skill of shipping fast', ownership: 'mine' },
      { id: makeId(), name: 'my partner\'s opinion', ownership: 'partial' },
      { id: makeId(), name: 'the network in the new city', ownership: 'not' },
      { id: makeId(), name: 'my actual will to move', ownership: 'mine' },
    ])
  }

  const clearAll = () => {
    setX('')
    setAssets([])
    setNewAsset('')
  }

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-8" style={{ color: '#3a3a36' }}>
      <header className="space-y-3">
        <p style={LABEL}>// phronesis instruments</p>
        <div style={{ ...H, fontSize: 36, lineHeight: 1.05, color: '#18181a' }}>
          phronesis decision map 2000
        </div>
        <div style={{ fontSize: 15, color: '#6b6b64' }}>
          at the center is any object, x. yea.
        </div>
        {RULE}
      </header>

      <div style={{ fontSize: 14, color: '#52524c', lineHeight: 1.55 }}>
        most people cannot see what they own. they list dreams, obligations, other people&apos;s assets, and wishes.
        this map only shows what is actually yours. everything else is decoration.
      </div>

      {/* the object */}
      <div style={PANEL}>
        <p style={LABEL}>// the decision / object (x)</p>
        <input
          value={x}
          onChange={e => setX(e.target.value)}
          placeholder="the job offer · moving · buying the thing · this project"
          className="w-full mt-2 px-4 py-3 border border-[#e3e3dd] rounded bg-white focus:outline-none focus:border-[#18181a]"
          style={{ fontSize: 16 }}
        />
      </div>

      {/* add assets */}
      <div style={PANEL} className="space-y-3">
        <p style={LABEL}>// your assets — name them</p>

        <div className="flex gap-2">
          <input
            value={newAsset}
            onChange={e => setNewAsset(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') addAsset() }}
            placeholder="what do you actually have"
            className="flex-1 px-4 py-2 border border-[#e3e3dd] rounded bg-white focus:outline-none focus:border-[#18181a]"
          />
          <button onClick={() => addAsset()} className="px-5 py-2 bg-[#18181a] text-[#f7f7f4] rounded text-sm">add</button>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              onClick={() => addAsset(s)}
              className="text-xs px-2.5 py-1 border border-[#d8d8d0] rounded hover:bg-white/60 transition"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* the map */}
      <div style={PANEL}>
        <div className="flex items-center justify-between mb-3">
          <p style={LABEL}>// the map</p>
          <div className="text-[11px] text-[#9a988f]">only what you own reaches x</div>
        </div>

        {/* visual map area */}
        <div className="relative border border-[#e3e3dd] rounded-xl bg-white/30 p-6 min-h-[260px] flex flex-col items-center justify-center gap-8" style={{ overflow: 'hidden' }}>

          {/* YOU / ground */}
          <div style={{
            width: 108, height: 108, borderRadius: 999,
            background: '#18181a', color: '#f7f7f4',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: MONO, fontSize: 13, letterSpacing: '1px'
          }}>
            YOU
          </div>

          {/* assets that are yours or partial — the bridge */}
          {activeAssets.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 max-w-[420px]">
              {activeAssets.map((a, idx) => (
                <div
                  key={a.id}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    background: a.ownership === 'mine' ? 'rgba(95,189,72,0.15)' : 'rgba(232,127,54,0.15)',
                    border: `1px solid ${OWNERSHIP_COLOR[a.ownership]}`,
                    fontSize: 13,
                    color: '#18181a',
                    fontFamily: MONO
                  }}
                >
                  {a.name}
                  <span style={{ color: OWNERSHIP_COLOR[a.ownership], marginLeft: 6, fontSize: 10 }}>
                    {OWNERSHIP_LABEL[a.ownership]}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* arrow / connection */}
          {activeAssets.length > 0 && (
            <div style={{ fontSize: 11, color: '#6b6b64', letterSpacing: '2px' }}>
              ↓ only these actually touch ↓
            </div>
          )}

          {/* the decision x */}
          <div style={{
            padding: '14px 26px',
            borderRadius: 14,
            border: '2px solid #18181a',
            background: 'white',
            fontSize: 15,
            color: '#18181a',
            maxWidth: 320,
            textAlign: 'center'
          }}>
            {x.trim() ? x : 'x — the decision'}
          </div>

          {assets.length === 0 && (
            <div style={{ fontSize: 12, color: '#9a988f', textAlign: 'center', maxWidth: 240 }}>
              add assets above. mark what is actually yours.<br />only yours and partly yours will show up here.
            </div>
          )}
        </div>
      </div>

      {/* asset list with ownership controls */}
      {assets.length > 0 && (
        <div style={PANEL} className="space-y-2">
          <p style={LABEL}>// mark what is yours</p>
          <div className="space-y-1.5">
            {assets.map(a => (
              <div key={a.id} className="flex items-center gap-2 border border-white/60 rounded-lg px-3 py-2 bg-white/30">
                <div className="flex-1 text-[14px]">{a.name}</div>

                <div className="flex gap-1 text-xs">
                  {(['mine', 'partial', 'not'] as const).map(o => (
                    <button
                      key={o}
                      onClick={() => setOwnership(a.id, o)}
                      style={{
                        padding: '3px 9px',
                        borderRadius: 999,
                        border: a.ownership === o ? '1px solid #18181a' : '1px solid #d8d8d0',
                        background: a.ownership === o ? '#18181a' : 'white',
                        color: a.ownership === o ? '#f7f7f4' : '#3a3a36',
                        fontFamily: MONO
                      }}
                    >
                      {OWNERSHIP_LABEL[o]}
                    </button>
                  ))}
                </div>

                <button onClick={() => removeAsset(a.id)} className="text-xs px-2 text-[#9a988f] hover:text-[#db3a2a]">×</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* the point — what you own */}
      <div style={PANEL}>
        <p style={LABEL}>// what you own</p>

        {owned.length + partial.length === 0 ? (
          <div style={{ fontSize: 14, color: '#6b6b64' }}>
            nothing marked as yours yet. the map stays empty until you claim what is actually yours.
          </div>
        ) : (
          <div className="space-y-3">
            {owned.length > 0 && (
              <div>
                <div style={{ fontSize: 11, color: '#5fbd48', marginBottom: 4 }}>fully yours ({owned.length})</div>
                <div className="text-[14px] leading-snug">{owned.map(a => a.name).join(' · ')}</div>
              </div>
            )}
            {partial.length > 0 && (
              <div>
                <div style={{ fontSize: 11, color: '#e87f36', marginBottom: 4 }}>partly yours ({partial.length})</div>
                <div className="text-[14px] leading-snug">{partial.map(a => a.name).join(' · ')}</div>
              </div>
            )}

            <div style={{ paddingTop: 6, borderTop: '1px solid rgba(0,0,0,0.06)', fontSize: 13, color: '#18181a' }}>
              these {owned.length + partial.length} assets are what you can actually bring to {x.trim() ? `"${x}"` : 'x'}.
              everything else on the list is not yours.
            </div>
          </div>
        )}
      </div>

      {/* actions */}
      <div className="flex gap-3">
        <button onClick={loadExample} className="flex-1 px-5 py-2.5 border border-[#d8d8d0] rounded text-sm hover:bg-white/60 transition">
          load example
        </button>
        <button onClick={clearAll} className="px-5 py-2.5 border border-[#d8d8d0] rounded text-sm hover:bg-white/60 transition">
          clear map
        </button>
      </div>

      <section className="space-y-2 text-[13px] leading-relaxed text-[#52524c] pt-2">
        <p>you do not own other people&apos;s willingness.</p>
        <p>you do not own future conditions.</p>
        <p>you do not own the outcome.</p>
        <p>you own what you can actually move right now.</p>
        <p className="pt-1">the map only shows the last one.</p>
      </section>

      <div className="text-xs text-[#6b6b64]">
        decision map 2000. to help people understand they own assets.
      </div>
    </div>
  )
}
