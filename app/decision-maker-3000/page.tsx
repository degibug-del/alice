'use client'

import React, { useState } from 'react'

/**
 * Phronesis Decision Maker 3000
 *
 * at the center is any object, x. yea.
 *
 * x is the object.
 * The complete decision language is four responses only, always taken with x at the center:
 *   yes
 *   no
 *   may be
 *   yes, do;
 *
 * A big dumb beautiful machine. Present only. No training. No memory.
 * Every decision is made in relation to x.
 */

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.42)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.55)', borderRadius: 16, padding: '20px 22px' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />
const MONO = 'var(--font-mono), monospace'

type Response = 'yes' | 'no' | 'may be' | `yes, do; ${string}`

function decide(x: string, question: string): Response {
  const full = `${x} ${question}`.trim().toLowerCase()
  const q = question.trim()

  // Action language on x → yes, do;
  if (/\b(do|act|walk|resolve|build|ship|move|go|fix|change|make|buy|take|accept|choose|pick|start|begin)\b/.test(full) || full.includes('yes, do')) {
    const action = q || x
    return `yes, do; ${action}`
  }

  // Clear negative about x
  if (/\b(no|never|false|stop|cannot|won't|refuse|wrong|bad|avoid|reject|decline)\b/.test(full)) {
    return 'no'
  }

  // Open / uncertain about x
  if (full.includes('?') || /\b(maybe|perhaps|might|possible|uncertain|open|could|should i|what if)\b/.test(full)) {
    return 'may be'
  }

  // Default: yes — x is here, the ground is solid
  return 'yes'
}

const RESPONSES = ['yes', 'no', 'may be', 'yes, do;'] as const

export default function DecisionMaker3000() {
  const [x, setX] = useState('')
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState<Response | null>(null)
  const [history, setHistory] = useState<Array<{ x: string; q: string; r: Response; t: number }>>([])

  const run = () => {
    if (!x.trim()) {
      // require an object at the center
      setX('the thing')
    }
    const r = decide(x, question)
    setResult(r)

    // keep a little log, client only
    setHistory(h => [{ x: x.trim() || 'the thing', q: question.trim(), r, t: Date.now() }, ...h].slice(0, 8))
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      run()
    }
  }

  const reset = () => {
    setX('')
    setQuestion('')
    setResult(null)
  }

  const loadExample = (ex: { x: string; q: string }) => {
    setX(ex.x)
    setQuestion(ex.q)
    setResult(null)
  }

  const examples = [
    { x: 'this job offer', q: 'should I take it?' },
    { x: 'the move to the coast', q: 'is it time?' },
    { x: 'buying the synth', q: 'do it now or wait' },
    { x: 'the big project', q: 'cut scope or double down' },
  ]

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-8" style={{ color: '#3a3a36' }}>
      <header className="space-y-3">
        <p style={LABEL}>// phronesis instruments</p>
        <div style={{ ...H, fontSize: 38, lineHeight: 1.05, color: '#18181a' }}>
          phronesis decision maker 3000
        </div>
        <div style={{ fontSize: 15, color: '#6b6b64' }}>
          at the center is any object, x. yea.
        </div>
        {RULE}
      </header>

      <div style={{ fontSize: 14, color: '#52524c', lineHeight: 1.5 }}>
        a machine that only knows four words. it does not learn, it does not remember, it does not negotiate.
        you name the object. you state the question. it answers with one of four.
      </div>

      {/* the object x — explicit center */}
      <div style={PANEL} className="space-y-4">
        <div>
          <p style={LABEL}>// the object (x) — what this decision is about</p>
          <input
            value={x}
            onChange={e => setX(e.target.value)}
            onKeyDown={onKey}
            placeholder="this job offer · the move · the synth · the relationship"
            className="w-full mt-2 px-4 py-3 border border-[#e3e3dd] rounded bg-white focus:outline-none focus:border-[#18181a]"
            style={{ fontSize: 16 }}
          />
        </div>

        <div>
          <p style={LABEL}>// the question about x</p>
          <textarea
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={onKey}
            rows={3}
            placeholder="should I take it? · is now the time? · do it or wait?"
            className="w-full mt-2 px-4 py-3 border border-[#e3e3dd] rounded bg-white focus:outline-none focus:border-[#18181a] resize-y"
            style={{ fontSize: 15, lineHeight: 1.4 }}
          />
        </div>

        <div className="flex gap-3 pt-1">
          <button
            onClick={run}
            className="flex-1 px-8 py-3 bg-[#18181a] text-[#f7f7f4] rounded text-sm tracking-[0.5px] hover:opacity-90 active:opacity-100 transition"
          >
            DECIDE
          </button>
          <button
            onClick={reset}
            className="px-6 py-3 border border-[#d8d8d0] rounded text-sm hover:bg-white/60 transition"
          >
            clear
          </button>
        </div>
      </div>

      {/* result */}
      {result && (
        <div style={PANEL}>
          <div style={{ fontSize: 11, color: '#6b6b64', marginBottom: 8 }}>decision maker 3000 says</div>
          <div style={{ fontSize: 26, color: '#18181a', fontFamily: MONO, lineHeight: 1.2, wordBreak: 'break-word' }}>
            {result}
          </div>
          <div style={{ marginTop: 10, fontSize: 11, color: '#9a988f' }}>
            taken with x at the center
          </div>
        </div>
      )}

      {/* the four — always visible, current one lit */}
      <div style={PANEL}>
        <div style={{ textAlign: 'center', marginBottom: 10, fontSize: 11, color: '#6b6b64' }}>the complete language</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {RESPONSES.map((w, i) => {
            const isActive = result && (result === w || (w === 'yes, do;' && result.startsWith('yes, do;')))
            return (
              <div
                key={i}
                className="py-3 rounded-lg border text-center transition"
                style={{
                  border: isActive ? '1px solid #18181a' : '1px solid rgba(255,255,255,0.6)',
                  background: isActive ? 'rgba(24,24,26,0.06)' : 'rgba(255,255,255,0.3)',
                  fontFamily: MONO,
                  fontSize: 14,
                  color: isActive ? '#18181a' : '#3a3a36'
                }}
              >
                {w}
              </div>
            )
          })}
        </div>
        <div style={{ textAlign: 'center', marginTop: 10, fontSize: 10, color: '#9a988f' }}>
          yes · no · may be · yes, do;
        </div>
      </div>

      {/* quick examples */}
      <div className="space-y-2">
        <p style={LABEL}>// try an example</p>
        <div className="flex flex-wrap gap-2">
          {examples.map((ex, i) => (
            <button
              key={i}
              onClick={() => loadExample(ex)}
              className="px-3 py-1.5 text-sm border border-[#d8d8d0] rounded hover:bg-white/60 transition"
            >
              {ex.x}
            </button>
          ))}
        </div>
      </div>

      {/* recent decisions */}
      {history.length > 0 && (
        <div className="space-y-2">
          <p style={LABEL}>// recent</p>
          <div className="space-y-2 text-sm">
            {history.map((h, i) => (
              <div key={i} style={PANEL} className="flex flex-col sm:flex-row sm:items-center gap-2 text-[13px]">
                <div className="text-[#6b6b64] shrink-0">x = {h.x}</div>
                <div className="text-[#9a988f] hidden sm:block">→</div>
                <div className="flex-1 text-[#52524c]">{h.q || '—'}</div>
                <div style={{ fontFamily: MONO, color: '#18181a', whiteSpace: 'nowrap' }}>{h.r}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <section className="space-y-2 text-[13px] leading-relaxed text-[#52524c] pt-2">
        <p>present only. no training. no stored state.</p>
        <p>yes — the ground is here. proceed with x.</p>
        <p>no — this is not walked. x stays where it is.</p>
        <p>may be — the edge is open. more is needed.</p>
        <p>yes, do; — the action on x is taken now.</p>
      </section>

      <div className="text-xs text-[#6b6b64]">
        decision maker 3000. it only knows four words. that is the whole machine.
      </div>
    </div>
  )
}
