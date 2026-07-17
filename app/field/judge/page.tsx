'use client'
import { useState } from 'react'

// laserbrain judge — an LLM-as-judge. Paste a task and one response (score) or two
// (compare), pick a criterion, and a hosted model returns a scored verdict. It is
// NOT the laserbrain oscillator field judging anything — it's a rubric run on the
// same model phronesis ai uses. One model's opinion, honest about being exactly that:
// noisy, not a benchmark, useful as a second read. Browser-only, keeps nothing.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const RUBRICS = ['overall quality', 'correctness', 'clarity', 'honesty', 'helpfulness', 'concision']

const ta: React.CSSProperties = { width: '100%', border: '1px solid rgba(24,24,26,0.18)', borderRadius: 10, padding: '10px 12px', fontSize: 14, color: '#18181a', background: '#fff', lineHeight: 1.5, resize: 'vertical', outline: 'none' }

export default function Judge() {
  const [mode, setMode] = useState<'score' | 'compare'>('compare')
  const [task, setTask] = useState('')
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [rubric, setRubric] = useState('overall quality')
  const [verdict, setVerdict] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const run = async () => {
    if (busy) return
    if (!task.trim() || !a.trim() || (mode === 'compare' && !b.trim())) {
      setErr('give it a task and the response' + (mode === 'compare' ? 's' : '') + '.')
      return
    }
    setBusy(true); setErr(''); setVerdict('')
    try {
      const r = await fetch('/api/judge', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, task, a, b, rubric }),
      })
      const d = await r.json()
      if (d.verdict) setVerdict(d.verdict)
      else setErr(d.error === 'rate' ? 'easy — too many judgments too fast. wait a few minutes.' : (d.error || 'no verdict came back.'))
    } catch {
      setErr('the judge dropped. try again.')
    } finally { setBusy(false) }
  }

  const tab = (active: boolean): React.CSSProperties => ({
    padding: '6px 15px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.14)', cursor: 'pointer', fontFamily: MONO, fontSize: 13,
    background: active ? '#18181a' : 'rgba(255,255,255,0.6)', color: active ? '#fcfcfa' : '#18181a',
  })

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · laserbrain judge</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the judge</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>A model can&apos;t always be benchmarked, but its output can be judged. Paste a task and a response — or two, to compare — pick what you&apos;re grading on, and a hosted model returns a scored verdict. It&apos;s a rubric run on a model, the way phronesis ai is a persona run on a model.</p>
        {RULE}
      </header>

      <div className="flex items-center gap-2">
        <span style={{ ...LABEL, fontSize: 10 }}>mode</span>
        <button style={tab(mode === 'compare')} onClick={() => setMode('compare')}>compare A / B</button>
        <button style={tab(mode === 'score')} onClick={() => setMode('score')}>score one</button>
      </div>

      <section style={PANEL} className="space-y-4">
        <div className="space-y-1.5">
          <p style={LABEL}>// the task they answered</p>
          <textarea value={task} onChange={e => setTask(e.target.value)} rows={2} placeholder="what were the responses trying to do?" style={ta} />
        </div>

        <div className="space-y-1.5">
          <p style={LABEL}>// response {mode === 'compare' ? 'A' : ''}</p>
          <textarea value={a} onChange={e => setA(e.target.value)} rows={5} placeholder="paste a model's output" style={ta} />
        </div>

        {mode === 'compare' && (
          <div className="space-y-1.5">
            <p style={LABEL}>// response B</p>
            <textarea value={b} onChange={e => setB(e.target.value)} rows={5} placeholder="paste the other model's output" style={ta} />
          </div>
        )}

        <div className="space-y-2">
          <p style={LABEL}>// judge on</p>
          <div className="flex flex-wrap gap-2">
            {RUBRICS.map(r => (
              <button key={r} onClick={() => setRubric(r)}
                style={{ padding: '5px 12px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.14)', cursor: 'pointer', fontFamily: MONO, fontSize: 12,
                  background: rubric === r ? '#3a6fbe' : 'rgba(255,255,255,0.6)', color: rubric === r ? '#fff' : '#18181a' }}>
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={run} disabled={busy}
            style={{ border: 'none', borderRadius: 11, padding: '11px 22px', fontSize: 15, fontFamily: MONO, color: '#fcfcfa', background: busy ? '#9a9a90' : '#18181a', cursor: busy ? 'default' : 'pointer' }}>
            {busy ? 'judging…' : 'judge →'}
          </button>
          {err && <span style={{ fontSize: 13, color: '#9a3a2a' }}>{err}</span>}
        </div>
      </section>

      {verdict && (
        <section style={{ ...PANEL, borderColor: 'rgba(58,111,190,0.3)' }} className="space-y-2">
          <p style={{ ...LABEL, color: '#3a6fbe' }}>// verdict — on {rubric}</p>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: '#26302f', margin: 0, whiteSpace: 'pre-wrap' }}>{verdict}</p>
        </section>
      )}

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// what this is, and isn&apos;t</p>
        <p style={{ margin: 0 }}>This is one hosted model&apos;s scored opinion (Meta&apos;s llama-4-scout on Cloudflare), not a benchmark and not the last word. LLM judges are real but noisy — they can be swayed by length, order, and confidence, so this one is told to watch for that, and pairwise (A vs B) is steadier than scoring one in a vacuum. Treat it as a fast second read, not a verdict. The laserbrain oscillator field isn&apos;t doing the judging; a language model is — same honest split as <a href="/field/ai" style={{ borderBottom: '1px solid #6b6b64' }}>phronesis ai</a>.</p>
      </section>
    </div>
  )
}
