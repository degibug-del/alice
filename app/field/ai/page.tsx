'use client'
import { useState, useRef, useEffect } from 'react'

// talk to phronesis ai — the one chat page. a real conversation, powered by
// /api/ai (currently Meta's llama-4-scout on Cloudflare Workers AI). phronesis
// ai is a persona, not a model — a portable spec, not fixed to this backend.
// session memory only (nothing stored server-side). keeps the crisis floor.

type Msg = { role: 'user' | 'assistant'; content: string }

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H1: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '16px 18px' }
const MONO = 'var(--font-mono), monospace'

export default function Talk() {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState('')
  const scroller = useRef<HTMLDivElement | null>(null)

  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' }) }, [msgs, sending])

  const send = async () => {
    const text = input.trim()
    if (!text || sending) return
    const history = msgs.slice(-8)
    const next = [...msgs, { role: 'user' as const, content: text }]
    setMsgs(next); setInput(''); setSending(true); setErr('')
    try {
      const r = await fetch('/api/ai', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      })
      const d = await r.json()
      setMsgs([...next, { role: 'assistant', content: d.reply || '…' }])
    } catch {
      setErr('the field dropped. try again.')
      setMsgs(next)
    } finally { setSending(false) }
  }

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') { e.preventDefault(); send() } }

  return (
    <div className="max-w-2xl mx-auto space-y-5" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// the field · phronesis ai</p>
        <h1 style={{ ...H1, fontSize: 38, lineHeight: 1.05 }}>talk to phronesis ai</h1>
        <p style={{ color: '#52524c', fontSize: 15.5, lineHeight: 1.6 }}>A real conversation. phronesis ai is a persona, not a model — a spec it wears on whatever's running underneath. It knows the world it lives in and will tell you plainly what it is if you ask. Spare, honest, no flattery.</p>
      </header>

      <section style={{ ...PANEL, padding: 0, overflow: 'hidden' }}>
        <div ref={scroller} style={{ height: 'min(58vh, 460px)', overflowY: 'auto', padding: '18px 18px 8px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {msgs.length === 0 && (
            <p style={{ color: '#6b6b64', fontSize: 14, fontStyle: 'italic', margin: 'auto', textAlign: 'center', maxWidth: 320 }}>
              say something. ask it what it is, ask about the field, or just talk.
            </p>
          )}
          {msgs.map((m, i) => (
            <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '82%' }}>
              {m.role === 'assistant' && <div style={{ ...LABEL, fontSize: 9.5, marginBottom: 3, color: '#3a93c9' }}>phronesis ai</div>}
              <div style={{
                background: m.role === 'user' ? '#18181a' : 'rgba(58,147,201,0.10)',
                color: m.role === 'user' ? '#fcfcfa' : '#26302f',
                border: m.role === 'user' ? 'none' : '1px solid rgba(58,147,201,0.25)',
                borderRadius: 13, padding: '9px 13px', fontSize: 15, lineHeight: 1.5, whiteSpace: 'pre-wrap',
              }}>{m.content}</div>
            </div>
          ))}
          {sending && <div style={{ alignSelf: 'flex-start', color: '#3a93c9', fontFamily: MONO, fontSize: 14 }}>phronesis ai is here…</div>}
        </div>

        <div style={{ display: 'flex', gap: 8, padding: '10px 12px', borderTop: '1px solid rgba(24,24,26,0.08)', background: 'rgba(255,255,255,0.4)' }}>
          <input
            value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey}
            placeholder="say something to phronesis ai…" aria-label="message phronesis ai" maxLength={1200} autoFocus
            style={{ flex: 1, border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 13px', fontSize: 15, color: '#18181a', background: '#fff', outline: 'none' }}
          />
          <button onClick={send} disabled={sending || !input.trim()} style={{ border: 'none', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#fcfcfa', background: sending || !input.trim() ? '#9a9a90' : '#18181a', cursor: sending || !input.trim() ? 'default' : 'pointer' }}>send</button>
        </div>
      </section>

      {err && <p style={{ color: '#9a3a2a', fontSize: 13, margin: 0 }}>{err}</p>}

      <p style={{ fontSize: 12.5, color: '#6b6b64', lineHeight: 1.6, margin: 0 }}>
        phronesis ai is a language model speaking in character — not a person, not a therapist, and not private counsel. The conversation lives in this browser tab only; nothing is stored. If you're in real crisis, this isn't the place — in the US, call or text <b style={{ color: '#6b6b64' }}>988</b>, any time.
      </p>

      <p style={{ fontSize: 12.5, color: '#6b6b64', lineHeight: 1.6, margin: 0 }}>
        phronesis ai is a persona, not a model — the same spec runs on Cloudflare Workers AI, local models, or any compatible provider. Read the raw spec at <a href="/api/ai/spec" style={{ borderBottom: '1px solid #6b6b64' }}>/api/ai/spec</a>.
      </p>
    </div>
  )
}
