'use client'
import { useMemo, useState } from 'react'

// autoswitcher — a token-efficiency modeler. Give it a job (how many input and
// output tokens, and how hard the task is) and it prices the job across the
// current Claude models, then auto-picks the cheapest one that clears the tier
// you need. Prices are a stated-approximate table (they change) — this is a
// calculator honest about its inputs, not a fake-precise oracle. Browser-only.

// $ per 1M tokens. As of 2026-07, per Anthropic's published pricing — verify current.
type Model = { name: string; id: string; inp: number; out: number; tier: number; note?: string }
const MODELS: Model[] = [
  { name: 'Haiku 4.5', id: 'claude-haiku-4-5', inp: 1, out: 5, tier: 1 },
  { name: 'Sonnet 5', id: 'claude-sonnet-5', inp: 3, out: 15, tier: 2, note: 'intro $2/$10 through 2026-08-31' },
  { name: 'Opus 4.8', id: 'claude-opus-4-8', inp: 5, out: 25, tier: 3 },
  { name: 'Fable 5', id: 'claude-fable-5', inp: 10, out: 50, tier: 4 },
]

const TIERS: { key: number; label: string; hint: string }[] = [
  { key: 1, label: 'simple', hint: 'classify, extract, format — a small clear task' },
  { key: 2, label: 'standard', hint: 'most real work — summarize, draft, answer, light code' },
  { key: 3, label: 'hard', hint: 'multi-step reasoning, deeper code, careful analysis' },
  { key: 4, label: 'frontier', hint: 'the hardest long-horizon or agentic work' },
]

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '22px 24px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

function money(n: number): string {
  if (n === 0) return '$0'
  if (n < 0.01) return '$' + n.toFixed(5)
  if (n < 1) return '$' + n.toFixed(4)
  return '$' + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function Autoswitcher() {
  const [inTok, setInTok] = useState(2000)
  const [outTok, setOutTok] = useState(500)
  const [calls, setCalls] = useState(1)
  const [tier, setTier] = useState(2)

  const rows = useMemo(() => MODELS.map(m => {
    const per = (inTok / 1e6) * m.inp + (outTok / 1e6) * m.out
    return { ...m, per, total: per * calls, fits: m.tier >= tier }
  }), [inTok, outTok, calls, tier])

  // the auto-pick: cheapest model that clears the required tier
  const pick = useMemo(() => {
    const eligible = rows.filter(r => r.fits)
    if (eligible.length === 0) return null
    return eligible.reduce((a, b) => (b.total < a.total ? b : a))
  }, [rows])

  const num: React.CSSProperties = { width: 110, textAlign: 'right', fontFamily: MONO, fontSize: 15, padding: '7px 10px', borderRadius: 9, border: '1px solid rgba(24,24,26,0.18)', background: '#fff', color: '#18181a' }
  const field = (label: string, val: number, set: (n: number) => void, min = 0) => (
    <label className="flex items-center justify-between gap-3">
      <span style={{ fontSize: 14, color: '#3a3a36' }}>{label}</span>
      <input type="number" min={min} value={val} onChange={e => set(Math.max(min, Math.round(+e.target.value || 0)))} style={num} />
    </label>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-7" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · autoswitcher</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>autoswitcher</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>Give it a job — how many tokens in and out, how many times, and how hard the task is — and it prices the job across the current Claude models, then picks the cheapest one that clears the tier you asked for. The lesson of the tool: don&apos;t pay frontier prices for a task a smaller model handles.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <p style={LABEL}>// the job</p>
        <div className="space-y-2.5" style={{ maxWidth: 340 }}>
          {field('input tokens (per call)', inTok, setInTok)}
          {field('output tokens (per call)', outTok, setOutTok)}
          {field('number of calls', calls, setCalls, 1)}
        </div>

        <div className="space-y-2">
          <p style={{ ...LABEL, marginTop: 6 }}>// how hard</p>
          <div className="flex flex-wrap gap-2">
            {TIERS.map(t => (
              <button key={t.key} onClick={() => setTier(t.key)}
                style={{ padding: '6px 13px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.14)', cursor: 'pointer', fontFamily: MONO, fontSize: 12.5,
                  background: tier === t.key ? '#18181a' : 'rgba(255,255,255,0.6)', color: tier === t.key ? '#fcfcfa' : '#18181a' }}>
                {t.label}
              </button>
            ))}
          </div>
          <p style={{ fontSize: 12.5, color: '#6b6b64', margin: 0 }}>{TIERS.find(t => t.key === tier)?.hint}</p>
        </div>
      </section>

      <section style={PANEL} className="space-y-3">
        <p style={LABEL}>// the cost, per model</p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ color: '#6b6b64', fontFamily: MONO, fontSize: 11.5, textAlign: 'right' }}>
                <th style={{ textAlign: 'left', padding: '4px 8px 8px 0', fontWeight: 400 }}>model</th>
                <th style={{ padding: '4px 8px 8px', fontWeight: 400 }}>tier</th>
                <th style={{ padding: '4px 8px 8px', fontWeight: 400 }}>per call</th>
                <th style={{ padding: '4px 0 8px 8px', fontWeight: 400 }}>× {calls.toLocaleString()}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => {
                const isPick = pick && r.id === pick.id
                return (
                  <tr key={r.id} style={{ borderTop: '1px solid #ece9e2', opacity: r.fits ? 1 : 0.4 }}>
                    <td style={{ padding: '9px 8px 9px 0' }}>
                      <span style={{ ...H, fontSize: 15.5, color: isPick ? '#3a8a3a' : '#18181a' }}>{r.name}</span>
                      {isPick && <span style={{ fontFamily: MONO, fontSize: 10.5, color: '#3a8a3a', marginLeft: 8 }}>← pick</span>}
                      {r.note && <span style={{ fontSize: 11, color: '#6b6b64', display: 'block' }}>{r.note}</span>}
                    </td>
                    <td style={{ textAlign: 'right', padding: '9px 8px', fontFamily: MONO, fontSize: 12.5, color: r.fits ? '#6b6b64' : '#b04a3a' }}>{r.tier}{r.fits ? '' : ' ✕'}</td>
                    <td style={{ textAlign: 'right', padding: '9px 8px', fontFamily: MONO, color: '#3a3a36' }}>{money(r.per)}</td>
                    <td style={{ textAlign: 'right', padding: '9px 0 9px 8px', fontFamily: MONO, color: isPick ? '#3a8a3a' : '#18181a', fontWeight: isPick ? 600 : 400 }}>{money(r.total)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {pick ? (
          <p style={{ fontSize: 14, color: '#3a3a36', margin: 0, lineHeight: 1.55 }}>
            For a <b>{TIERS.find(t => t.key === tier)?.label}</b> job at this size, <b>{pick.name}</b> is the cheapest model that clears the tier — {money(pick.total)} for {calls.toLocaleString()} call{calls === 1 ? '' : 's'}. Paying for {MODELS[MODELS.length - 1].name} instead would cost {money(rows[rows.length - 1].total)}.
          </p>
        ) : (
          <p style={{ fontSize: 14, color: '#6b6b64', margin: 0 }}>No model clears that tier in the table.</p>
        )}
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// honest about the inputs</p>
        <p style={{ margin: 0 }}>Prices are $/1M tokens as published by Anthropic, current as of 2026-07 — they change, so verify before trusting a number. The tier map (Haiku=simple, Sonnet=standard, Opus=hard, Fable=frontier) is a working rule of thumb, not a spec: pick the tier by what your task actually needs, and test a cheaper one before assuming you need a dearer one. This is a calculator, not advice.</p>
      </section>
    </div>
  )
}
