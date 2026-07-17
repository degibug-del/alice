'use client'
import { useEffect, useRef, useState } from 'react'

// a garden of gardens — plant a small garden on a grid, save it, and it joins a
// gallery of gardens: a few seeded ones and every one you keep. share a garden by
// link (the whole garden rides in the URL). browser-only — your gardens live in
// this browser's storage, and a shared link carries a copy to whoever opens it.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />
const MONO = 'var(--font-mono), monospace'

const GRID = 12
const N = GRID * GRID

type Key = 'grass' | 'tree' | 'bloom' | 'water' | 'stone' | 'lantern' | 'erase'
const PLANTS: { key: Key; label: string; color: string; char: string }[] = [
  { key: 'grass', label: 'grass', color: '#8fbf6e', char: 'g' },
  { key: 'tree', label: 'tree', color: '#3f7a4a', char: 't' },
  { key: 'bloom', label: 'bloom', color: '#e2703a', char: 'b' },
  { key: 'water', label: 'water', color: '#4aa3d6', char: 'w' },
  { key: 'stone', label: 'stone', color: '#b7b0a4', char: 's' },
  { key: 'lantern', label: 'lantern', color: '#f3c85a', char: 'l' },
  { key: 'erase', label: 'erase', color: '#e8e8e2', char: '.' },
]
const COLOR: Record<string, string> = Object.fromEntries(PLANTS.map(p => [p.char, p.color]))
COLOR['.'] = 'rgba(255,255,255,0.7)'
const CHAR_OF: Record<Key, string> = Object.fromEntries(PLANTS.map(p => [p.key, p.char])) as Record<Key, string>

const empty = () => '.'.repeat(N)
const at = (cells: string, r: number, c: number) => (r >= 0 && r < GRID && c >= 0 && c < GRID ? cells[r * GRID + c] : '.')

// seeded gardens — built from small patterns so the gallery is never empty.
function build(fn: (r: number, c: number) => string): string {
  let s = ''
  for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) s += fn(r, c)
  return s
}
const dist = (r: number, c: number, cr: number, cc: number) => Math.hypot(r - cr, c - cc)
const SEEDS: { name: string; cells: string }[] = [
  {
    name: 'the pond', cells: build((r, c) => {
      const d = dist(r, c, 5.5, 5.5)
      if (d < 2.4) return 'w'
      if (d < 3.4) return 'g'
      if ((r === 0 || r === GRID - 1 || c === 0 || c === GRID - 1) && (r + c) % 3 === 0) return 't'
      if ((r * c) % 17 === 0) return 'b'
      return (r + c) % 2 === 0 ? 'g' : '.'
    }),
  },
  {
    name: 'the path', cells: build((r, c) => {
      if (c === r || c === r + 1) return 's'
      if (Math.abs(c - r) === 2) return 'b'
      if (c === GRID - 1 || r === GRID - 1) return 't'
      return (r + c) % 2 === 0 ? 'g' : '.'
    }),
  },
  {
    name: 'the lanterns', cells: build((r, c) => {
      if (r % 4 === 1 && c % 4 === 1) return 'l'
      if (r % 4 === 1 && c % 4 === 3) return 'b'
      if (r === 6) return 'w'
      return (r + c) % 2 === 0 ? 'g' : '.'
    }),
  },
]

const encode = (cells: string) => cells
const decode = (s: string) => (s && s.length === N && [...s].every(ch => ch in COLOR) ? s : null)

function Thumb({ cells, size = 96 }: { cells: string; size?: number }) {
  return (
    <div aria-hidden style={{ display: 'grid', gridTemplateColumns: `repeat(${GRID}, 1fr)`, width: size, height: size, borderRadius: 6, overflow: 'hidden', border: '1px solid rgba(24,24,26,0.1)', background: 'rgba(24,24,26,0.05)' }}>
      {[...cells].map((ch, i) => <div key={i} style={{ background: COLOR[ch] || 'transparent' }} />)}
    </div>
  )
}

type Saved = { id: string; name: string; cells: string }
const STORE = 'gog:gardens'

export default function GardenOfGardens() {
  const [cells, setCells] = useState<string>(SEEDS[0].cells)
  const [tool, setTool] = useState<Key>('grass')
  const [saved, setSaved] = useState<Saved[]>([])
  const [copied, setCopied] = useState(false)
  const painting = useRef(false)
  const nextId = useRef(1)

  // hydrate from localStorage + a shared #g= link (client only — never during SSR)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE)
      if (raw) { const list = JSON.parse(raw) as Saved[]; setSaved(list); nextId.current = list.length + 1 }
    } catch { /* ignore */ }
    if (typeof location !== 'undefined' && location.hash.startsWith('#g=')) {
      const shared = decode(decodeURIComponent(location.hash.slice(3)))
      if (shared) setCells(shared)
    }
  }, [])

  const persist = (list: Saved[]) => { setSaved(list); try { localStorage.setItem(STORE, JSON.stringify(list)) } catch { /* ignore */ } }

  const paint = (i: number) => setCells(s => s.slice(0, i) + (tool === 'erase' ? '.' : CHAR_OF[tool]) + s.slice(i + 1))
  const down = (i: number) => { painting.current = true; paint(i) }
  const over = (i: number) => { if (painting.current) paint(i) }
  const stop = () => { painting.current = false }

  const saveGarden = () => {
    const g: Saved = { id: 'g' + Date.now(), name: 'garden ' + nextId.current, cells }
    nextId.current += 1
    persist([g, ...saved])
  }
  const remove = (id: string) => persist(saved.filter(g => g.id !== id))
  const share = () => {
    const url = (typeof location !== 'undefined' ? location.origin + location.pathname : '') + '#g=' + encode(cells)
    navigator.clipboard?.writeText(url)
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  const filled = N - [...cells].filter(ch => ch === '.').length
  const btn: React.CSSProperties = { padding: '7px 13px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', fontSize: 13, color: '#18181a', cursor: 'pointer', fontFamily: MONO }
  const gallery = [...SEEDS.map((s, i) => ({ id: 'seed' + i, name: s.name, cells: s.cells, seed: true })), ...saved.map(s => ({ ...s, seed: false }))]

  return (
    <div className="max-w-2xl mx-auto space-y-7" style={{ color: '#3a3a36' }} onPointerUp={stop} onPointerLeave={stop}>
      <header className="space-y-2">
        <a href="/field/garden-of-gardens" style={{ ...LABEL, textDecoration: 'none', display: 'inline-block' }}>← the garden of gardens</a>
        <p style={LABEL}>// the parterre — plant your own</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the parterre</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>Plant a small garden on the grid — grass, trees, blooms, water, stone, a lantern. Keep the ones you like and they join the gallery below: a few to start from, and every garden you save. Share one and the whole garden travels in the link.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {PLANTS.map(p => (
            <button key={p.key} onClick={() => setTool(p.key)}
              style={{ ...btn, background: tool === p.key ? '#18181a' : 'rgba(255,255,255,0.6)', color: tool === p.key ? '#fcfcfa' : '#18181a', display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: p.key === 'erase' ? 2 : '50%', background: p.color, border: p.key === 'erase' ? '1px solid rgba(24,24,26,0.2)' : 'none' }} />
              {p.label}
            </button>
          ))}
        </div>

        <div role="grid" aria-label="garden grid — click or drag to plant"
          style={{ display: 'grid', gridTemplateColumns: `repeat(${GRID}, 1fr)`, gap: 2, aspectRatio: '1', width: '100%', maxWidth: 480, margin: '0 auto', background: 'rgba(24,24,26,0.06)', border: '1px solid rgba(24,24,26,0.1)', borderRadius: 12, padding: 4, touchAction: 'none', userSelect: 'none' }}>
          {[...cells].map((ch, i) => (
            <div key={i} onPointerDown={() => down(i)} onPointerEnter={() => over(i)}
              style={{ borderRadius: 3, background: COLOR[ch], cursor: 'pointer', transition: 'background 60ms ease' }} />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button style={{ ...btn, background: '#18181a', color: '#fcfcfa' }} onClick={saveGarden}>save to gallery</button>
          <button style={btn} onClick={share}>{copied ? 'link copied ✓' : 'copy garden link'}</button>
          <button style={btn} onClick={() => setCells(empty())}>clear</button>
          <span style={{ fontFamily: MONO, fontSize: 12.5, color: '#6b6b64' }}>{filled} / {N} planted</span>
        </div>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// the garden of gardens{saved.length > 0 ? ` · ${saved.length} yours` : ''}</p>
        <div className="flex flex-wrap gap-4">
          {gallery.map(g => (
            <div key={g.id} className="space-y-1" style={{ position: 'relative' }}>
              <button onClick={() => setCells(g.cells)} title={`open ${g.name}`}
                style={{ padding: 0, border: 'none', background: 'none', cursor: 'pointer', display: 'block' }}>
                <Thumb cells={g.cells} />
              </button>
              <div className="flex items-center justify-between" style={{ gap: 6 }}>
                <span style={{ fontFamily: MONO, fontSize: 11.5, color: '#6b6b64' }}>{g.name}</span>
                {!g.seed && (
                  <button onClick={() => remove(g.id)} aria-label={`delete ${g.name}`}
                    style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#9a3a2a', fontSize: 13, lineHeight: 1, padding: '0 2px' }}>×</button>
                )}
              </div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 12.5, color: '#6b6b64', margin: 0, lineHeight: 1.6 }}>Click a garden to open it in the grid above. The first three are seeded; the rest are yours, kept in this browser. Delete your own with the ×. A shared link opens straight into the garden it carries.</p>
      </section>

      {/* // how to play */}
      <section style={PANEL} className="space-y-2">
        <p style={LABEL}>// how to play</p>
        <div className="space-y-1" style={{ fontSize: 13.5, lineHeight: 1.7, color: '#52524c' }}>
          <p style={{ margin: 0 }}>a 12×12 grid to plant, keep, and share. no score, no clock — the counter under the grid reads planted cells out of 144.</p>
          <p style={{ margin: 0 }}><span style={{ fontFamily: MONO }}>plant</span> — pick a tool above the grid: grass, tree, bloom, water, stone, lantern, erase. press a cell to place it; hold and drag to paint a run. erase returns cells to bare ground; clear empties the whole grid.</p>
          <p style={{ margin: 0 }}><span style={{ fontFamily: MONO }}>keep</span> — save to gallery adds the grid to the gallery below, stored in this browser. click any thumbnail to load it back; × deletes a saved garden. the three seeds stay.</p>
          <p style={{ margin: 0 }}><span style={{ fontFamily: MONO }}>share</span> — copy garden link puts a url on the clipboard with the whole garden encoded in it. opening that link loads the garden straight into the grid.</p>
          <p style={{ margin: 0 }}>tip: opening a gallery garden replaces whatever is on the grid without asking — save first if the current one matters.</p>
        </div>
      </section>
    </div>
  )
}
