'use client'
import { useMemo, useState } from 'react'

// the ceiling — a marker for self-explanation. Paste a paragraph of "why I did X"
// and it tints two kinds of language: cause-claims (because, that's why, must have
// been) and observations (i noticed, i felt, at the time). It marks language, not
// truth — a cause-claim can be right; introspection can't certify it. The marker
// is a regex over a fixed phrase list. Deterministic, browser-only, keeps nothing.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const ta: React.CSSProperties = { width: '100%', border: '1px solid rgba(24,24,26,0.18)', borderRadius: 10, padding: '10px 12px', fontSize: 14, color: '#18181a', background: '#fff', lineHeight: 1.5, resize: 'vertical', outline: 'none' }

// phrase lists — regex fragments, matched case-insensitive inside word boundaries.
// Longer phrases first so "clearly because" matches before "because".
const CAUSE_PATTERNS = [
  'clearly because', 'must have been', 'i know why', "that['’]s why", 'the reason',
  'made me', 'drove me', 'due to', 'because', 'caused', 'since',
]
const OBS_PATTERNS = [
  'i caught myself', 'i found myself', 'i remember', 'i noticed', 'at the time',
  'what i saw', 'i kept', 'i felt',
]

type Kind = 'cause' | 'obs'
type Seg = { text: string; kind: Kind | null }

// Pure. Same text in, same segments out.
function mark(text: string): { segs: Seg[]; cause: number; obs: number } {
  const re = new RegExp(`\\b(?:(${CAUSE_PATTERNS.join('|')})|(${OBS_PATTERNS.join('|')}))\\b`, 'gi')
  const segs: Seg[] = []
  let cause = 0
  let obs = 0
  let last = 0
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0
    if (i > last) segs.push({ text: text.slice(last, i), kind: null })
    const kind: Kind = m[1] !== undefined ? 'cause' : 'obs'
    if (kind === 'cause') cause++
    else obs++
    segs.push({ text: m[0], kind })
    last = i + m[0].length
  }
  if (last < text.length) segs.push({ text: text.slice(last), kind: null })
  return { segs, cause, obs }
}

// WCAG-safe tints: dark text on soft backgrounds.
const TINT: Record<Kind, React.CSSProperties> = {
  cause: { background: 'rgba(219,58,42,0.10)', borderBottom: '1px solid rgba(219,58,42,0.5)', borderRadius: 3, padding: '1px 3px', color: '#18181a' },
  obs: { background: 'rgba(95,189,72,0.12)', borderRadius: 3, padding: '1px 3px', color: '#18181a' },
}

const EXAMPLE =
  "I went quiet in the meeting because I was tired — that's why I couldn't focus. " +
  'I noticed my shoulders were up before anyone spoke. It must have been the deadline. ' +
  'At the time I felt small. I kept rereading the same line. The reason I left early was pride, ' +
  'clearly because nobody asked me to stay. What I saw was a room of open laptops. ' +
  'I caught myself rehearsing what I should have said. The deadline made me careless — ' +
  'I know why I do this. I found myself outside before I remember deciding to go.'

export default function Ceiling() {
  const [text, setText] = useState('')
  const { segs, cause, obs } = useMemo(() => mark(text), [text])

  const btn: React.CSSProperties = { padding: '6px 15px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.14)', cursor: 'pointer', fontFamily: MONO, fontSize: 13, background: 'rgba(255,255,255,0.6)', color: '#18181a' }

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · the ceiling</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the ceiling</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>Self-explanation mixes two kinds of language. Cause-claims say why — because, that&apos;s why, must have been. Observations say what — i noticed, i felt, at the time. Paste a paragraph of why you did or felt something and this tints both. It marks language, not truth. Deterministic, browser-only, keeps nothing.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <div className="space-y-1.5">
          <p style={LABEL}>// your explanation</p>
          <textarea value={text} onChange={e => setText(e.target.value)} rows={7} placeholder="why did you do it? why did it feel that way?" style={ta} />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button style={btn} onClick={() => setText(EXAMPLE)}>try an example</button>
          {text && <button style={btn} onClick={() => setText('')}>clear</button>}
        </div>
      </section>

      {text && (
        <section style={PANEL} className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <p style={LABEL}>// marked</p>
            <span style={{ fontFamily: MONO, fontSize: 12, padding: '2px 8px', borderRadius: 4, ...TINT.cause }}>{cause} cause-claim{cause === 1 ? '' : 's'}</span>
            <span style={{ fontFamily: MONO, fontSize: 12, padding: '2px 8px', borderRadius: 4, ...TINT.obs }}>{obs} observation{obs === 1 ? '' : 's'}</span>
          </div>
          <p style={{ fontSize: 15, lineHeight: 1.8, color: '#26302f', margin: 0, whiteSpace: 'pre-wrap' }}>
            {segs.map((s, i) => s.kind ? <span key={i} style={TINT[s.kind]}>{s.text}</span> : <span key={i}>{s.text}</span>)}
          </p>
        </section>
      )}

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// what this marks</p>
        <p style={{ margin: 0 }}>Language, not truth. A cause-claim can be right — introspection just can&apos;t certify it; people report causes for their own behavior confidently and wrongly (Nisbett &amp; Wilson, 1977). Observations are where your authority is: what appeared in awareness, and when. A cause-claim deserves the confidence of a guess. The marker is a regex — a fixed phrase list, case-insensitive. It reads &quot;since&quot; in both senses and misses paraphrase. The paper: <a href="/papers/introspection-ceiling/" style={{ borderBottom: '1px solid #6b6b64' }}>the introspection ceiling</a> — a working note. Kin: <a href="/auto-psychoanalysis" style={{ borderBottom: '1px solid #6b6b64' }}>auto-psychoanalysis</a>.</p>
      </section>
    </div>
  )
}
