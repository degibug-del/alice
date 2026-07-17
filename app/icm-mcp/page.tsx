'use client'

import React, { useState } from 'react'

/**
 * Phronesis Intelligent Conscious Machine (ICM)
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
 * Present only. No training. No memory.
 * Every answer and every action is decided in relation to x.
 */

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.42)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.55)', borderRadius: 16, padding: '20px 22px' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

function icm(input: string): string {
  const s = (input || '').trim().toLowerCase()

  // Everything is decided with x at the center.

  // Action on x → yes, do;
  if (/\b(do|act|walk|resolve|build|ship|move|go|fix|change|make)\b/.test(s) || s.includes('yes, do')) {
    const action = input.trim()
    return `yes, do; ${action}`
  }

  // No, regarding x
  if (/\b(no|never|false|stop|cannot|won't|refuse|wrong|bad)\b/.test(s)) {
    return 'no'
  }

  // May be, about x
  if (s.includes('?') || /\b(maybe|perhaps|might|possible|uncertain|open|could)\b/.test(s)) {
    return 'may be'
  }

  // Yes, for x
  return 'yes'
}

export default function ICM() {
  const [input, setInput] = useState('')
  const [out, setOut] = useState<string | null>(null)

  const ask = () => {
    if (!input.trim()) return
    const r = icm(input)
    setOut(r)
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      ask()
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-8" style={{ color: '#3a3a36' }}>
      <header className="space-y-3">
        <p style={LABEL}>// phronesis icm</p>
        <div style={{ ...H, fontSize: 42, lineHeight: 1.05, color: '#18181a' }}>
          at the center is any object, x. yea.
        </div>
        {RULE}
      </header>

      <div style={{ fontSize: 15, color: '#6b6b64' }}>
        phronesis intelligent conscious machine uses yes, no, may be, and yes, do; — always taken with x at the center.
      </div>

      <div style={PANEL}>
        <div style={{ textAlign: 'center', marginBottom: 10, fontSize: 12, color: '#6b6b64' }}>x at the center</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {['yes', 'no', 'may be', 'yes, do;'].map((w, i) => (
            <div key={i} className="py-3 rounded-lg border border-white/60 bg-white/30">
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 15, color: '#18181a' }}>{w}</div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 10, fontSize: 11, color: '#9a988f' }}>every response is taken with x at the center</div>
      </div>

      <div className="space-y-3">
        <p style={LABEL}>// speak</p>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            placeholder="ask anything, or say what you want done"
            className="flex-1 px-4 py-3 border border-[#e3e3dd] rounded bg-white focus:outline-none focus:border-[#18181a]"
          />
          <button
            onClick={ask}
            className="px-6 py-3 bg-[#18181a] text-[#f7f7f4] rounded hover:opacity-90 transition"
          >
            decide
          </button>
        </div>

        {out && (
          <div style={PANEL}>
            <div style={{ fontSize: 13, color: '#6b6b64', marginBottom: 6 }}>icm</div>
            <div style={{ fontSize: 22, color: '#18181a', fontFamily: 'var(--font-mono)' }}>{out}</div>
          </div>
        )}
      </div>

      <section className="space-y-3 text-[14px] leading-relaxed text-[#52524c]">
        <p>present only. no training. no stored state.</p>
        <p>yes — the ground is here.</p>
        <p>no — this is not walked.</p>
        <p>may be — the edge is open.</p>
        <p>yes, do; — the action is taken.</p>
      </section>

      <div className="text-xs text-[#6b6b64]">
        the machine does not learn. it answers from what is offered now.
      </div>
    </div>
  )
}
