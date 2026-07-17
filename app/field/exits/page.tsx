'use client'
import { useEffect, useState } from 'react'

// exits — pick the door while calm. A small list of state → one action pairs
// (an if-then plan) built when the mind is settled, saved to localStorage, and
// printed as a card to keep where the state finds you. The calm version plans
// better than the flooded version, so it chooses the exit in advance. Pure
// client-side: no model, no network — one localStorage key ("exits"), a print
// stylesheet, and a confirm on clear. The method is the implementation
// intention (Gollwitzer, 1999) and pre-commitment (Elster, 1979), laid out as
// a form.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const inp: React.CSSProperties = { width: '100%', border: '1px solid rgba(24,24,26,0.18)', borderRadius: 10, padding: '9px 12px', fontSize: 14, color: '#18181a', background: '#fff', lineHeight: 1.5, outline: 'none' }

const STORE = 'exits'
const MAX_ROWS = 8

type Pair = { id: string; state: string; action: string }
type Saved = { pairs: Pair[]; ret: string }

const uid = (): string => Math.random().toString(36).slice(2, 9)
const blank = (): Pair => ({ id: uid(), state: '', action: '' })

const SEED: Pair[] = [
  { id: uid(), state: "when i'm spiraling late at night", action: 'text J one line' },
  { id: uid(), state: "when i've skipped meals two days", action: 'walk to the park and back' },
  { id: uid(), state: 'when i open the trading app on a bad day', action: 'close the laptop, lights off' },
]

function load(): Saved | null {
  try {
    const raw = localStorage.getItem(STORE)
    if (!raw) return null
    const j = JSON.parse(raw) as unknown
    if (!j || typeof j !== 'object') return null
    const o = j as { pairs?: unknown; ret?: unknown }
    const pairs = Array.isArray(o.pairs)
      ? o.pairs
          .filter((p): p is { id?: unknown; state?: unknown; action?: unknown } => !!p && typeof p === 'object')
          .slice(0, MAX_ROWS)
          .map(p => ({
            id: typeof p.id === 'string' ? p.id : uid(),
            state: typeof p.state === 'string' ? p.state : '',
            action: typeof p.action === 'string' ? p.action : '',
          }))
      : []
    return { pairs, ret: typeof o.ret === 'string' ? o.ret : '' }
  } catch {
    return null
  }
}

export default function Exits() {
  const [pairs, setPairs] = useState<Pair[]>(SEED)
  const [ret, setRet] = useState('')
  const [ready, setReady] = useState(false)
  const [saved, setSaved] = useState(false)

  // Hydrate from localStorage after mount — static export renders the seed on
  // the server, then the saved card replaces it in the browser.
  useEffect(() => {
    const s = load()
    if (s) {
      setPairs(s.pairs.length ? s.pairs : SEED)
      setRet(s.ret)
    }
    setReady(true)
  }, [])

  // Persist every edit once hydrated. The card and the store are the same data.
  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(STORE, JSON.stringify({ pairs, ret } satisfies Saved))
      setSaved(true)
    } catch {
      /* storage blocked — the page still works, it just won't persist */
    }
  }, [pairs, ret, ready])

  const setState = (id: string, v: string) => setPairs(ps => ps.map(p => (p.id === id ? { ...p, state: v } : p)))
  const setAction = (id: string, v: string) => setPairs(ps => ps.map(p => (p.id === id ? { ...p, action: v } : p)))
  const remove = (id: string) => setPairs(ps => (ps.length > 1 ? ps.filter(p => p.id !== id) : ps))
  const add = () => setPairs(ps => (ps.length < MAX_ROWS ? [...ps, blank()] : ps))

  const clear = () => {
    if (!window.confirm('clear the card? this erases the saved exits in this browser.')) return
    setPairs([blank()])
    setRet('')
    try {
      localStorage.removeItem(STORE)
    } catch {
      /* nothing to remove */
    }
  }

  const filled = pairs.filter(p => p.state.trim() || p.action.trim())

  const iconBtn: React.CSSProperties = { border: '1px solid rgba(24,24,26,0.18)', borderRadius: 9, padding: '8px 12px', fontSize: 13, fontFamily: MONO, color: '#52524c', background: 'rgba(255,255,255,0.7)', cursor: 'pointer', lineHeight: 1 }

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <style>{`
        input::placeholder { color: #6b6b64; opacity: 1; }
        @media print {
          body * { visibility: hidden !important; }
          #exits-card, #exits-card * { visibility: visible !important; }
          #exits-card { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; border: 1px solid #18181a !important; box-shadow: none !important; }
          html, body { height: auto !important; overflow: visible !important; background: #fff !important; }
        }
      `}</style>

      <header className="space-y-2">
        <p style={LABEL}>// instruments · exits</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>exits</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>Decide the exit while you are calm. The calm version of you plans better than the flooded version — so let it choose the door in advance. State on the left, the one action on the right. Keep the card where the state finds you.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <p style={LABEL}>// state → one action · a few rows is enough</p>

        <div className="space-y-3">
          {pairs.map((p, i) => (
            <div key={p.id} className="flex items-start gap-2 flex-wrap sm:flex-nowrap">
              <div className="flex-1 min-w-0 space-y-1">
                <label style={{ ...LABEL, fontSize: 9 }} htmlFor={`state-${p.id}`}>when — the state, named plainly</label>
                <input id={`state-${p.id}`} value={p.state} onChange={e => setState(p.id, e.target.value)}
                  placeholder={i === 0 ? "when i'm spiraling late at night" : 'when …'} style={inp} />
              </div>
              <span aria-hidden style={{ fontFamily: MONO, fontSize: 15, color: '#6b6b64', paddingTop: 26, flexShrink: 0 }}>→</span>
              <div className="flex-1 min-w-0 space-y-1">
                <label style={{ ...LABEL, fontSize: 9 }} htmlFor={`action-${p.id}`}>then — one pre-decided action</label>
                <input id={`action-${p.id}`} value={p.action} onChange={e => setAction(p.id, e.target.value)}
                  placeholder={i === 0 ? 'text J one line' : 'do one thing …'} style={inp} />
              </div>
              <button onClick={() => remove(p.id)} disabled={pairs.length <= 1} aria-label="remove this row"
                style={{ ...iconBtn, marginTop: 22, opacity: pairs.length <= 1 ? 0.4 : 1, cursor: pairs.length <= 1 ? 'default' : 'pointer' }}>×</button>
            </div>
          ))}
        </div>

        <button onClick={add} disabled={pairs.length >= MAX_ROWS}
          style={{ ...iconBtn, opacity: pairs.length >= MAX_ROWS ? 0.4 : 1, cursor: pairs.length >= MAX_ROWS ? 'default' : 'pointer' }}>
          + add a row
        </button>
      </section>

      <section style={PANEL} className="space-y-2">
        <label style={LABEL} htmlFor="return-line">// the return — when none of the above fits</label>
        <input id="return-line" value={ret} onChange={e => setRet(e.target.value)}
          placeholder="stand up, water, step outside" style={inp} />
      </section>

      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={() => window.print()}
          style={{ border: 'none', borderRadius: 11, padding: '11px 22px', fontSize: 15, fontFamily: MONO, color: '#fcfcfa', background: '#18181a', cursor: 'pointer' }}>
          print the card →
        </button>
        <button onClick={clear} style={{ ...iconBtn, padding: '11px 18px', fontSize: 14 }}>clear</button>
        <span style={{ fontSize: 13, color: '#6b6b64' }}>{ready && saved ? 'saved in this browser · print for a card to keep' : 'saved in this browser'}</span>
      </div>

      <section id="exits-card" style={{ background: '#fff', border: '1px solid rgba(24,24,26,0.25)', borderRadius: 16, padding: '24px 26px' }} className="space-y-4">
        <div className="space-y-1">
          <p style={LABEL}>// exits — decided while calm</p>
          <h2 style={{ ...H, fontSize: 22, lineHeight: 1.2, margin: 0 }}>the door is already chosen</h2>
        </div>

        <div>
          {filled.length ? (
            filled.map(p => (
              <div key={p.id} style={{ display: 'flex', gap: 12, alignItems: 'baseline', padding: '9px 0', borderTop: '1px solid rgba(24,24,26,0.12)' }}>
                <span style={{ flex: 1, fontSize: 14, color: '#18181a', lineHeight: 1.45 }}>{p.state.trim() || '—'}</span>
                <span aria-hidden style={{ fontFamily: MONO, fontSize: 13, color: '#6b6b64', flexShrink: 0 }}>→</span>
                <span style={{ flex: 1, fontSize: 14, color: '#18181a', lineHeight: 1.45, fontWeight: 500 }}>{p.action.trim() || '—'}</span>
              </div>
            ))
          ) : (
            <p style={{ fontSize: 14, color: '#6b6b64', margin: 0 }}>fill a state and its one action above — the card fills as you type.</p>
          )}
        </div>

        {ret.trim() && (
          <div style={{ borderTop: '1px solid rgba(24,24,26,0.12)', paddingTop: 10 }}>
            <span style={{ ...LABEL, fontSize: 10 }}>the return</span>
            <p style={{ fontSize: 14, color: '#18181a', lineHeight: 1.45, margin: '4px 0 0' }}>{ret.trim()}</p>
          </div>
        )}

        <p style={{ fontFamily: MONO, fontSize: 11, color: '#6b6b64', margin: 0 }}>if-then plan · decided before the moment, not during it (Gollwitzer, 1999) · keep it where the state finds you</p>
      </section>

      <section className="space-y-3" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// what this is, and isn&apos;t</p>
        <p style={{ margin: 0 }}>Pre-commitment and if-then plans work because the decision is made before the moment, not during it (implementation intentions — Gollwitzer, 1999; a meta-analysis of 94 tests puts the effect at medium-to-large, d = .65 — Gollwitzer &amp; Sheeran, 2006; pre-commitment — Elster, <em>Ulysses and the Sirens</em>, 1979). This is a planning tool, not therapy or a crisis service.</p>
        <p style={{ margin: 0 }}>If a state feels unsafe, that calls for a person — see <a href="/dangers" style={{ borderBottom: '1px solid #6b6b64' }}>dangers</a>.</p>
        <p style={{ margin: 0 }}>Kin: <a href="/papers/alter-confabulation" style={{ borderBottom: '1px solid #6b6b64' }}>alter-confabulation</a>, <a href="/auto-psychoanalysis" style={{ borderBottom: '1px solid #6b6b64' }}>auto-psychoanalysis</a>, <a href="/field/n-of-one" style={{ borderBottom: '1px solid #6b6b64' }}>n of one</a>, <a href="/dangers" style={{ borderBottom: '1px solid #6b6b64' }}>dangers</a>.</p>
      </section>
    </div>
  )
}
