'use client'
import { useEffect, useRef, useState } from 'react'

// passthru — one prompt, several backends. Two modes:
//  · fan out — one prompt to all units at once, answers side by side, judge two.
//  · conversation — a running thread with shared recall; switch which unit answers
//    each turn and the next unit sees the whole exchange. handing off with memory.
// laserbrain/cloudflare is free and live; grok/claude/gpt light up when keyed in
// the worker. browser-only, keeps nothing.

type Backend = { key: string; name: string; sub: string; dot: string }
const BACKENDS: Backend[] = [
  { key: 'cloudflare', name: 'laserbrain', sub: 'cloudflare llama · live, free', dot: '#5fbd48' },
  { key: 'grok', name: 'Grok', sub: 'xAI · add a key', dot: '#18181a' },
  { key: 'claude', name: 'Claude', sub: 'Anthropic · add a key', dot: '#d97757' },
  { key: 'gpt', name: 'GPT', sub: 'OpenAI · add a key', dot: '#10a37f' },
]
const RUBRICS = ['overall quality', 'correctness', 'clarity', 'honesty', 'concision']
const dotOf = (k: string) => BACKENDS.find(b => b.key === k)?.dot || '#6b6b64'
const nameOf = (k: string) => BACKENDS.find(b => b.key === k)?.name || k

type Cell = { text?: string; why?: string; error?: string; loading?: boolean }
type Turn = { role: 'user' | 'assistant'; text: string; unit?: string }

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '18px 20px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

export default function Passthru() {
  const [mode, setMode] = useState<'fanout' | 'convo'>('fanout')
  const [prompt, setPrompt] = useState('')

  // fan-out
  const [cells, setCells] = useState<Record<string, Cell>>({})
  const [ran, setRan] = useState(false)
  const [ja, setJa] = useState('cloudflare')
  const [jb, setJb] = useState('claude')
  const [rubric, setRubric] = useState('overall quality')
  const [verdict, setVerdict] = useState('')
  const [judging, setJudging] = useState(false)

  // conversation
  const [thread, setThread] = useState<Turn[]>([])
  const [unit, setUnit] = useState('cloudflare')
  const [sending, setSending] = useState(false)
  const [note, setNote] = useState('')
  const scroller = useRef<HTMLDivElement | null>(null)
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' }) }, [thread, sending])

  const runFan = async () => {
    const p = prompt.trim(); if (!p) return
    setRan(true); setVerdict('')
    setCells(Object.fromEntries(BACKENDS.map(b => [b.key, { loading: true }])))
    await Promise.all(BACKENDS.map(async b => {
      try {
        const r = await fetch('/api/passthru', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: p, backend: b.key }) })
        const d = await r.json()
        setCells(c => ({ ...c, [b.key]: d.text ? { text: d.text } : d.configured === false ? { why: d.why } : { error: d.error === 'rate' ? 'rate-limited — wait a bit' : (d.error || 'no answer') } }))
      } catch { setCells(c => ({ ...c, [b.key]: { error: 'dropped' } })) }
    }))
  }

  const answered = BACKENDS.filter(b => cells[b.key]?.text)
  const judge = async () => {
    if (judging || ja === jb) return
    const a = cells[ja]?.text, b = cells[jb]?.text
    if (!a || !b) return
    setJudging(true); setVerdict('')
    try {
      const r = await fetch('/api/judge', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'compare', task: prompt.trim(), a, b, rubric }) })
      const d = await r.json()
      setVerdict(d.verdict || d.error || 'no verdict')
    } catch { setVerdict('the judge dropped.') } finally { setJudging(false) }
  }

  const send = async () => {
    const p = prompt.trim(); if (!p || sending) return
    const history = thread.map(t => ({ role: t.role, content: t.text }))
    const next: Turn[] = [...thread, { role: 'user', text: p }]
    setThread(next); setPrompt(''); setSending(true); setNote('')
    const answering = unit
    try {
      const r = await fetch('/api/passthru', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: p, backend: answering, history }) })
      const d = await r.json()
      if (d.text) setThread(t => [...t, { role: 'assistant', text: d.text, unit: answering }])
      else { setNote(d.configured === false ? `${nameOf(answering)} isn't wired — ${d.why}` : (d.error === 'rate' ? 'rate-limited — wait a bit' : (d.error || 'no answer'))) }
    } catch { setNote('dropped. try again.') } finally { setSending(false) }
  }

  const tab = (active: boolean): React.CSSProperties => ({ padding: '6px 15px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.14)', cursor: 'pointer', fontFamily: MONO, fontSize: 13, background: active ? '#18181a' : 'rgba(255,255,255,0.6)', color: active ? '#fcfcfa' : '#18181a' })
  const sel: React.CSSProperties = { fontFamily: MONO, fontSize: 12.5, padding: '5px 8px', borderRadius: 8, border: '1px solid rgba(24,24,26,0.18)', background: '#fff', color: '#18181a' }
  const inputStyle: React.CSSProperties = { width: '100%', border: '1px solid rgba(24,24,26,0.18)', borderRadius: 10, padding: '10px 12px', fontSize: 15, color: '#18181a', background: '#fff', lineHeight: 1.5, resize: 'vertical', outline: 'none' }

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · passthru</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>passthru</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>One prompt, several models. <b>Fan out</b> to all at once and compare, or hold a <b>conversation</b> with shared recall — switch which unit answers each turn and the next one sees the whole exchange. laserbrain runs free and live; Grok, Claude, and GPT light up when keyed.</p>
        {RULE}
      </header>

      <div className="flex items-center gap-2">
        <span style={{ ...LABEL, fontSize: 10 }}>mode</span>
        <button style={tab(mode === 'fanout')} onClick={() => setMode('fanout')}>fan out</button>
        <button style={tab(mode === 'convo')} onClick={() => setMode('convo')}>conversation</button>
      </div>

      {mode === 'fanout' ? (
        <>
          <section style={PANEL} className="space-y-3">
            <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={3} placeholder="one prompt to send to all of them…" style={inputStyle} />
            <button onClick={runFan} style={{ border: 'none', borderRadius: 11, padding: '11px 22px', fontSize: 15, fontFamily: MONO, color: '#fcfcfa', background: '#18181a', cursor: 'pointer' }}>run through all →</button>
          </section>

          {ran && (
            <div className="grid sm:grid-cols-2 gap-3">
              {BACKENDS.map(b => {
                const c = cells[b.key] || {}
                return (
                  <div key={b.key} style={{ ...PANEL, opacity: c.text ? 1 : c.loading ? 0.9 : 0.6 }} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span aria-hidden style={{ width: 8, height: 8, borderRadius: '50%', background: b.dot, flexShrink: 0 }} />
                      <span style={{ ...H, fontSize: 16 }}>{b.name}</span>
                      <span style={{ fontSize: 11, color: '#6b6b64', marginLeft: 'auto', fontFamily: MONO }}>{b.sub}</span>
                    </div>
                    {c.loading ? <p style={{ fontSize: 13.5, color: '#6b6b64', fontFamily: MONO }}>thinking…</p>
                      : c.text ? <p style={{ fontSize: 14, lineHeight: 1.55, color: '#26302f', margin: 0, whiteSpace: 'pre-wrap' }}>{c.text}</p>
                      : c.why ? <p style={{ fontSize: 13, color: '#8a6f3a', margin: 0, lineHeight: 1.5 }}>◦ not wired — {c.why}</p>
                      : <p style={{ fontSize: 13, color: '#9a3a2a', margin: 0 }}>{c.error}</p>}
                  </div>
                )
              })}
            </div>
          )}

          {answered.length >= 2 && (
            <section style={PANEL} className="space-y-3">
              <p style={LABEL}>// send two to the judge</p>
              <div className="flex flex-wrap items-center gap-2" style={{ fontSize: 13 }}>
                <select value={ja} onChange={e => setJa(e.target.value)} style={sel}>{answered.map(b => <option key={b.key} value={b.key}>{b.name}</option>)}</select>
                <span style={{ color: '#6b6b64' }}>vs</span>
                <select value={jb} onChange={e => setJb(e.target.value)} style={sel}>{answered.map(b => <option key={b.key} value={b.key}>{b.name}</option>)}</select>
                <span style={{ color: '#6b6b64' }}>on</span>
                <select value={rubric} onChange={e => setRubric(e.target.value)} style={sel}>{RUBRICS.map(r => <option key={r} value={r}>{r}</option>)}</select>
                <button onClick={judge} disabled={judging || ja === jb} style={{ border: 'none', borderRadius: 9, padding: '7px 15px', fontSize: 13, fontFamily: MONO, color: '#fcfcfa', background: judging || ja === jb ? '#9a9a90' : '#3a6fbe', cursor: judging || ja === jb ? 'default' : 'pointer' }}>{judging ? 'judging…' : 'judge →'}</button>
              </div>
              {verdict && <p style={{ fontSize: 14, lineHeight: 1.6, color: '#26302f', margin: 0, whiteSpace: 'pre-wrap' }}>{verdict}</p>}
            </section>
          )}
        </>
      ) : (
        <>
          <section style={{ ...PANEL, padding: 0, overflow: 'hidden' }}>
            <div ref={scroller} style={{ height: 'min(52vh, 420px)', overflowY: 'auto', padding: '16px 18px 8px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {thread.length === 0 && <p style={{ color: '#6b6b64', fontSize: 14, fontStyle: 'italic', margin: 'auto', textAlign: 'center', maxWidth: 340 }}>ask something. pick who answers below — switch units between turns, and the next one recalls the whole thread.</p>}
              {thread.map((t, i) => (
                <div key={i} style={{ alignSelf: t.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '84%' }}>
                  {t.role === 'assistant' && (
                    <div style={{ ...LABEL, fontSize: 9.5, marginBottom: 3, color: dotOf(t.unit || ''), display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span aria-hidden style={{ width: 7, height: 7, borderRadius: '50%', background: dotOf(t.unit || '') }} />{nameOf(t.unit || '')}
                    </div>
                  )}
                  <div style={{ background: t.role === 'user' ? '#18181a' : 'rgba(255,255,255,0.66)', color: t.role === 'user' ? '#fcfcfa' : '#26302f', border: t.role === 'user' ? 'none' : '1px solid rgba(24,24,26,0.1)', borderRadius: 13, padding: '9px 13px', fontSize: 15, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{t.text}</div>
                </div>
              ))}
              {sending && <div style={{ alignSelf: 'flex-start', color: dotOf(unit), fontFamily: MONO, fontSize: 14 }}>{nameOf(unit)} is thinking…</div>}
            </div>

            <div style={{ borderTop: '1px solid rgba(24,24,26,0.08)', background: 'rgba(255,255,255,0.4)', padding: '10px 12px' }} className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span style={{ ...LABEL, fontSize: 9.5 }}>who answers</span>
                {BACKENDS.map(b => (
                  <button key={b.key} onClick={() => setUnit(b.key)}
                    style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 11px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.14)', cursor: 'pointer', fontFamily: MONO, fontSize: 12,
                      background: unit === b.key ? '#18181a' : 'rgba(255,255,255,0.6)', color: unit === b.key ? '#fcfcfa' : '#18181a' }}>
                    <span aria-hidden style={{ width: 7, height: 7, borderRadius: '50%', background: b.dot }} />{b.name}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 items-end">
                <textarea value={prompt} onChange={e => setPrompt(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
                  rows={1} placeholder={`say something to ${nameOf(unit)}…`} style={{ ...inputStyle, minHeight: 42 }} />
                <button onClick={send} disabled={sending} style={{ border: 'none', borderRadius: 11, padding: '11px 18px', fontSize: 14, fontFamily: MONO, color: '#fcfcfa', background: sending ? '#9a9a90' : '#18181a', cursor: sending ? 'default' : 'pointer', flexShrink: 0 }}>send</button>
              </div>
              {note && <p style={{ fontSize: 12.5, color: '#9a3a2a', margin: 0 }}>{note}</p>}
            </div>
          </section>
          {thread.length > 0 && <button onClick={() => { setThread([]); setNote('') }} style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64', background: 'none', border: 'none', cursor: 'pointer' }}>clear the thread</button>}
        </>
      )}

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// how it&apos;s wired</p>
        <p style={{ margin: 0 }}>laserbrain is the raw hosted model (Meta&apos;s llama-4-scout on Cloudflare), free and always on. Grok, Claude, and GPT are wired for real but stay dark until their keys are set in the worker — no key, no column, on purpose. In conversation mode the whole thread is sent to whichever unit you pick, so switching units keeps the recall; the models don&apos;t share a mind, they share the transcript. The judge is the same one from <a href="/field/judge" style={{ borderBottom: '1px solid #6b6b64' }}>/field/judge</a>: one model&apos;s opinion, not a benchmark.</p>
      </section>
    </div>
  )
}
