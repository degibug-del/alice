'use client'
import { useMemo, useState } from 'react'

// reframe — a re-attribution demonstrator. State a setback in one line. Three
// toggles are the explanatory-style axes (Abramson, Seligman & Teasdale 1978):
// who (internal ↔ external), when (stable ↔ unstable), where (global ↔ specific).
// Flipping them rewrites the SAME event into a different explanation by pure
// client-side string composition — no model, no network, keeps nothing. It shows
// that a story is alterable along known axes; it does not certify which is true.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const ta: React.CSSProperties = { width: '100%', border: '1px solid rgba(24,24,26,0.18)', borderRadius: 10, padding: '10px 12px', fontSize: 14, color: '#18181a', background: '#fff', lineHeight: 1.5, resize: 'vertical', outline: 'none' }

// The three explanatory-style axes. Each has a pessimistic pole (first) and an
// optimistic pole (second). "pess" = internal / stable / global.
type Who = 'internal' | 'external'
type When = 'stable' | 'unstable'
type Where = 'global' | 'specific'
type Axes = { who: Who; when: When; where: Where }

const trim = (s: string): string => s.trim().replace(/\s+/g, ' ').replace(/[.。!?]+$/, '')

// Pure composition. Same event + same axes → same story, every time.
// The event text is preserved verbatim as the fact; the axes only add attribution
// clauses around it. Nothing here denies what the visitor typed — it can't.
function narrate(eventRaw: string, ax: Axes): string {
  const event = trim(eventRaw)
  if (!event) return ''

  // who — where the cause is placed
  const who =
    ax.who === 'internal'
      ? 'This happened because of something in me.'
      : 'This happened because of the situation, not something in me.'

  // when — how long the cause is expected to last
  const when =
    ax.when === 'stable'
      ? 'That thing tends to hold, so I expect this again.'
      : 'That was true this once; it needn’t hold next time.'

  // where — how far the cause reaches
  const where =
    ax.where === 'global'
      ? 'And it touches most of what I do.'
      : 'And it stays inside this one thing.'

  return `${cap(event)}. ${who} ${when} ${where}`
}

const cap = (s: string): string => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)

// A one-word read of the current pole, for the summary line.
function poleName(ax: Axes): { word: string; color: string } {
  const pess = ax.who === 'internal' && ax.when === 'stable' && ax.where === 'global'
  const opt = ax.who === 'external' && ax.when === 'unstable' && ax.where === 'specific'
  if (pess) return { word: 'the all-pessimistic endpoint', color: '#52524c' }
  if (opt) return { word: 'the all-optimistic endpoint', color: '#52524c' }
  return { word: 'a mixed frame', color: '#52524c' }
}

export default function Reframe() {
  const [event, setEvent] = useState('')
  const [ax, setAx] = useState<Axes>({ who: 'internal', when: 'stable', where: 'global' })

  const story = useMemo(() => narrate(event, ax), [event, ax])
  const pole = useMemo(() => poleName(ax), [ax])

  const setPole = (target: 'pess' | 'opt') =>
    setAx(target === 'pess'
      ? { who: 'internal', when: 'stable', where: 'global' }
      : { who: 'external', when: 'unstable', where: 'specific' })

  const btn: React.CSSProperties = { padding: '6px 15px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.14)', cursor: 'pointer', fontFamily: MONO, fontSize: 13, background: 'rgba(255,255,255,0.6)', color: '#18181a' }

  const toggle = (active: boolean): React.CSSProperties => ({
    padding: '7px 14px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.14)', cursor: 'pointer', fontFamily: MONO, fontSize: 13, flex: 1, minWidth: 0,
    background: active ? '#18181a' : 'rgba(255,255,255,0.6)', color: active ? '#fcfcfa' : '#18181a',
  })

  const Axis = ({ label, gloss, aName, aVal, bName, bVal, cur, on }: {
    label: string; gloss: string; aName: string; aVal: string; bName: string; bVal: string; cur: string; on: (v: string) => void
  }) => (
    <div className="space-y-1.5">
      <p style={LABEL}>// {label} — {gloss}</p>
      <div className="flex gap-2">
        <button style={toggle(cur === aVal)} onClick={() => on(aVal)}>{aName}</button>
        <button style={toggle(cur === bVal)} onClick={() => on(bVal)}>{bName}</button>
      </div>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · reframe</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>reframe</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>An explanation has three axes. Who — the cause is in you, or in the situation. When — it lasts, or it was this once. Where — it touches everything, or it stays in this one thing. State a setback in one line, flip the axes, and watch the same event get a different explanation. Templated composition, browser-only, keeps nothing.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <div className="space-y-1.5">
          <p style={LABEL}>// the event, in one line</p>
          <textarea value={event} onChange={e => setEvent(e.target.value)} rows={2} placeholder="what happened? e.g. i froze in the interview and didn't get the offer" style={ta} />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button style={btn} onClick={() => setEvent("i froze in the interview and didn't get the offer")}>try an example</button>
          {event && <button style={btn} onClick={() => setEvent('')}>clear</button>}
        </div>
      </section>

      <section style={PANEL} className="space-y-4">
        <Axis label="who" gloss="internal ↔ external" aName="it's me" aVal="internal" bName="it's the situation" bVal="external" cur={ax.who} on={v => setAx(a => ({ ...a, who: v as Who }))} />
        <Axis label="when" gloss="stable ↔ unstable" aName="it'll last" aVal="stable" bName="it's this once" bVal="unstable" cur={ax.when} on={v => setAx(a => ({ ...a, when: v as When }))} />
        <Axis label="where" gloss="global ↔ specific" aName="it touches everything" aVal="global" bName="it's this one thing" bVal="specific" cur={ax.where} on={v => setAx(a => ({ ...a, where: v as Where }))} />
        <div className="flex items-center gap-2 flex-wrap" style={{ paddingTop: 2 }}>
          <span style={{ ...LABEL, fontSize: 10 }}>jump to endpoint</span>
          <button style={btn} onClick={() => setPole('pess')}>all-pessimistic</button>
          <button style={btn} onClick={() => setPole('opt')}>all-optimistic</button>
        </div>
      </section>

      {story && (
        <section style={{ ...PANEL, borderColor: 'rgba(58,111,190,0.3)' }} className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <p style={LABEL}>// the story, rewritten</p>
            <span style={{ fontFamily: MONO, fontSize: 12, color: pole.color }}>{pole.word}</span>
          </div>
          <p style={{ fontSize: 16, lineHeight: 1.65, color: '#26302f', margin: 0 }}>{story}</p>
        </section>
      )}

      <section className="space-y-3" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// what this is, and isn&apos;t</p>
        <p style={{ margin: 0 }}>This is explanatory style — the who / when / where of how people explain what happens to them (Abramson, Seligman &amp; Teasdale, 1978). It is a demonstration, not therapy and not advice. Rewriting the frame is a long-established move: reappraisal, cognitive restructuring, dissonance reduction all name versions of it. Nothing here is new; this only makes the axes turnable by hand.</p>
        <p style={{ margin: 0 }}>None of these stories is the certified cause. Introspection can&apos;t hand you which frame is true — that&apos;s the ceiling (<a href="/papers/introspection-ceiling/" style={{ borderBottom: '1px solid #6b6b64' }}>the introspection ceiling</a>). Each rewrite is a hypothesis, and the test is what actually happens next.</p>
        <p style={{ margin: 0 }}>The discipline: change the frame, keep the facts. A reframe that denies what plainly happened is distortion, not reappraisal. The event line stays verbatim in every version — the axes add attribution around it, they don&apos;t edit it. A story that helps is one that still answers to the world. (Whether &quot;optimistic&quot; frames are simply better is a proposal, not a settled fact — explanatory style predicts some outcomes, and the strongest objection is that it can talk you out of a warning that was real.)</p>
        <p style={{ margin: 0 }}>Kin: <a href="/papers/alter-confabulation" style={{ borderBottom: '1px solid #6b6b64' }}>alter confabulation</a>, <a href="/papers/introspection-ceiling/" style={{ borderBottom: '1px solid #6b6b64' }}>the introspection ceiling</a>, <a href="/auto-psychoanalysis" style={{ borderBottom: '1px solid #6b6b64' }}>auto-psychoanalysis</a>. If a setback is more than a story to reframe, that&apos;s worth real help — see <a href="/dangers" style={{ borderBottom: '1px solid #6b6b64' }}>dangers</a>.</p>
      </section>
    </div>
  )
}
