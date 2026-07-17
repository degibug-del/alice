'use client'
import { useMemo, useState } from 'react'

// n of one — a single-case experiment designer. A form that turns one intended
// routine change into a written, reversible protocol: the change, the measure,
// a baseline, a duration, a reversal rule, a success line. The protocol renders
// as a printable card with a blank recording grid — window.print is the save.
// Pure client-side string and date arithmetic on typed input. No model, no
// network, no storage. The method is the established single-case design
// (Barlow & Hersen; N-of-1 trials, Guyatt et al.), laid out as a form.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const ta: React.CSSProperties = { width: '100%', border: '1px solid rgba(24,24,26,0.18)', borderRadius: 10, padding: '10px 12px', fontSize: 14, color: '#18181a', background: '#fff', lineHeight: 1.5, resize: 'vertical', outline: 'none' }
const inp: React.CSSProperties = { border: '1px solid rgba(24,24,26,0.18)', borderRadius: 10, padding: '8px 12px', fontSize: 14, color: '#18181a', background: '#fff', outline: 'none', fontFamily: MONO }

const DOW = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

// Date math runs only on the typed start date — no clock reads, so the same
// input always renders the same protocol.
function shift(iso: string, n: number): Date | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return null
  const y = Number(m[1]); const mo = Number(m[2]); const da = Number(m[3])
  if (Number.isNaN(y) || Number.isNaN(mo) || Number.isNaN(da)) return null
  return new Date(Date.UTC(y, mo - 1, da) + n * 86400000)
}
const pad = (n: number): string => String(n).padStart(2, '0')
const long = (d: Date): string => `${DOW[d.getUTCDay()] ?? ''} ${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
const short = (d: Date): string => `${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`

const clampInt = (s: string, lo: number, hi: number, def: number): number => {
  const n = parseInt(s, 10)
  if (Number.isNaN(n)) return def
  return Math.min(hi, Math.max(lo, n))
}

type MeasureType = 'a 0–10 rating' | 'a count'

export default function NOfOne() {
  const [change, setChange] = useState('')
  const [mType, setMType] = useState<MeasureType>('a 0–10 rating')
  const [mWhat, setMWhat] = useState('')
  const [mWhen, setMWhen] = useState('')
  const [start, setStart] = useState('')
  const [baseStr, setBaseStr] = useState('7')
  const [runStr, setRunStr] = useState('14')
  const [reversal, setReversal] = useState('')
  const [success, setSuccess] = useState('')

  const b = clampInt(baseStr, 0, 30, 7)
  const d = clampInt(runStr, 1, 60, 14)

  const dates = useMemo(() => {
    const s0 = start ? shift(start, 0) : null
    if (!s0) return null
    const baseEnd = shift(start, Math.max(b - 1, 0))
    const runStart = shift(start, b)
    const runEnd = shift(start, b + d - 1)
    const decideBy = shift(start, b + d)
    if (!baseEnd || !runStart || !runEnd || !decideBy) return null
    return { s0, baseEnd, runStart, runEnd, decideBy }
  }, [start, b, d])

  const cells = useMemo(() => {
    const out: { id: string; date: string; base: boolean }[] = []
    for (let i = 0; i < b; i++) {
      const dt = start ? shift(start, i) : null
      out.push({ id: `b${i + 1}`, date: dt ? short(dt) : '', base: true })
    }
    for (let i = 0; i < d; i++) {
      const dt = start ? shift(start, b + i) : null
      out.push({ id: `d${i + 1}`, date: dt ? short(dt) : '', base: false })
    }
    return out
  }, [start, b, d])

  const tab = (active: boolean): React.CSSProperties => ({
    padding: '6px 15px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.14)', cursor: 'pointer', fontFamily: MONO, fontSize: 13,
    background: active ? '#18181a' : 'rgba(255,255,255,0.6)', color: active ? '#fcfcfa' : '#18181a',
  })

  const Row = ({ k, v }: { k: string; v: string }) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
      <span style={{ ...LABEL, fontSize: 10, width: 118, flexShrink: 0 }}>{k}</span>
      <span style={{ fontSize: 14, color: '#18181a', lineHeight: 1.5 }}>{v || '—'}</span>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <style>{`
        textarea::placeholder, input::placeholder { color: #6b6b64; opacity: 1; }
        @media print {
          body * { visibility: hidden !important; }
          #nof1-card, #nof1-card * { visibility: visible !important; }
          #nof1-card { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; border: none !important; }
          html, body { height: auto !important; overflow: visible !important; background: #fff !important; }
        }
      `}</style>

      <header className="space-y-2">
        <p style={LABEL}>// instruments · n of one</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>n of one</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>A single-case experiment on one routine. One change, one daily measure, a baseline, a fixed run, a reversal rule, a success line — all written before the change starts. Fill the fields, print the card, record by hand. The print is the save; nothing is stored, nothing is sent.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <div className="space-y-1.5">
          <p style={LABEL}>// the change — one sentence, one variable</p>
          <textarea value={change} onChange={e => setChange(e.target.value)} rows={2} placeholder="walk 20 minutes after lunch" style={ta} />
        </div>

        <div className="space-y-2">
          <p style={LABEL}>// the measure — chosen before starting</p>
          <div className="flex items-center gap-2 flex-wrap">
            <button style={tab(mType === 'a 0–10 rating')} onClick={() => setMType('a 0–10 rating')}>a 0–10 rating</button>
            <button style={tab(mType === 'a count')} onClick={() => setMType('a count')}>a count</button>
          </div>
          <textarea value={mWhat} onChange={e => setMWhat(e.target.value)} rows={1} placeholder={mType === 'a count' ? 'times i checked the phone before noon' : 'afternoon energy, 0 to 10'} style={ta} />
        </div>

        <div className="space-y-1.5">
          <p style={LABEL}>// recorded when — same time every day</p>
          <textarea value={mWhen} onChange={e => setMWhen(e.target.value)} rows={1} placeholder="9 pm, before bed" style={ta} />
        </div>
      </section>

      <section style={PANEL} className="space-y-4">
        <div className="flex gap-4 flex-wrap">
          <div className="space-y-1.5">
            <p style={LABEL}>// start date — day 1 of baseline</p>
            <input type="date" value={start} onChange={e => setStart(e.target.value)} style={inp} />
          </div>
          <div className="space-y-1.5">
            <p style={LABEL}>// baseline days</p>
            <input type="number" min={0} max={30} value={baseStr} onChange={e => setBaseStr(e.target.value)} style={{ ...inp, width: 90 }} />
          </div>
          <div className="space-y-1.5">
            <p style={LABEL}>// run days</p>
            <input type="number" min={1} max={60} value={runStr} onChange={e => setRunStr(e.target.value)} style={{ ...inp, width: 90 }} />
          </div>
        </div>
        <p style={{ fontFamily: MONO, fontSize: 13, color: '#52524c', margin: 0 }}>
          {dates
            ? <>record baseline {b} day{b === 1 ? '' : 's'} · change starts {long(dates.runStart)} · decide by {long(dates.decideBy)}</>
            : <>enter a start date — the change-start and decide-by dates are computed from it</>}
        </p>
      </section>

      <section style={PANEL} className="space-y-4">
        <div className="space-y-1.5">
          <p style={LABEL}>// the reversal rule — decided now, applied later</p>
          <textarea value={reversal} onChange={e => setReversal(e.target.value)} rows={2} placeholder="if the measure worsens 3 days running, stop and undo the change" style={ta} />
        </div>
        <div className="space-y-1.5">
          <p style={LABEL}>// the success line — what result keeps the change</p>
          <textarea value={success} onChange={e => setSuccess(e.target.value)} rows={2} placeholder="run average improves by 1 point or more vs baseline" style={ta} />
        </div>
      </section>

      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={() => window.print()}
          style={{ border: 'none', borderRadius: 11, padding: '11px 22px', fontSize: 15, fontFamily: MONO, color: '#fcfcfa', background: '#18181a', cursor: 'pointer' }}>
          print the card →
        </button>
        <span style={{ fontSize: 13, color: '#6b6b64' }}>the printed card is the whole artifact — this page keeps nothing.</span>
      </div>

      <section id="nof1-card" style={{ background: '#fff', border: '1px solid rgba(24,24,26,0.25)', borderRadius: 16, padding: '24px 26px' }} className="space-y-4">
        <div className="space-y-1">
          <p style={LABEL}>// n of one · protocol — written before starting</p>
          <h2 style={{ ...H, fontSize: 24, lineHeight: 1.2, margin: 0 }}>{change.trim() || 'the change, in one sentence'}</h2>
        </div>

        <div className="space-y-2">
          <Row k="the measure" v={mWhat.trim() ? `${mType} — ${mWhat.trim()}` : ''} />
          <Row k="recorded when" v={mWhen.trim()} />
          <Row k="baseline" v={dates && b > 0 ? `${b} day${b === 1 ? '' : 's'} — ${long(dates.s0)} → ${long(dates.baseEnd)}` : `${b} day${b === 1 ? '' : 's'}`} />
          <Row k="the run" v={dates ? `${d} day${d === 1 ? '' : 's'} — ${long(dates.runStart)} → ${long(dates.runEnd)}` : `${d} day${d === 1 ? '' : 's'}`} />
          <Row k="decide by" v={dates ? long(dates.decideBy) : ''} />
          <Row k="reversal rule" v={reversal.trim()} />
          <Row k="success line" v={success.trim()} />
        </div>

        <div className="space-y-2">
          <p style={{ ...LABEL, fontSize: 10 }}>// recording grid — one number a day · b = baseline, d = run</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))', gap: 6 }}>
            {cells.map(c => (
              <div key={c.id} style={{ border: '1px solid rgba(24,24,26,0.22)', borderRadius: 6, padding: '4px 6px', minHeight: 46, background: c.base ? 'rgba(24,24,26,0.04)' : '#fff' }}>
                <span style={{ fontFamily: MONO, fontSize: 10, color: '#6b6b64', display: 'block' }}>{c.id}{c.date ? ` · ${c.date}` : ''}</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontFamily: MONO, fontSize: 11, color: '#6b6b64', margin: 0 }}>one variable · measure and reversal rule fixed before day 1 · single-case design (Barlow &amp; Hersen, 1984; Guyatt et al., 1986)</p>
      </section>

      <section className="space-y-3" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// what this is, and isn&apos;t</p>
        <p style={{ margin: 0 }}>This is the single-case experimental design (Barlow &amp; Hersen, 1984) — the N-of-1 trial (Guyatt et al., 1986) — sized for one person&apos;s routine. The method is established; this page lays it out as a form. One variable at a time: change two things and neither can be credited.</p>
        <p style={{ margin: 0 }}>The measure and the reversal rule are fixed before day 1 because after-the-fact judgment is biased — memory smooths, and wanting the change to work colors the read (kin: <a href="/papers/introspection-ceiling" style={{ borderBottom: '1px solid #6b6b64' }}>the introspection ceiling</a>). A number written down each evening carries more than the recollection of how the week felt.</p>
        <p style={{ margin: 0 }}>It designs experiments on routines — sleep, walks, screens, caffeine. It is a method template. This card is the plainest member of the family, an A-B design with a written reversal rule; a full N-of-1 trial adds randomization, washout, and repeated crossovers. The strongest objection is fair: an A-B run shows change but cannot fully separate the change from coincidence — a season, a workload, a cold. The reversal rule and the pre-set decide-by date are the guards this size allows. Medical or psychiatric changes belong with a clinician.</p>
        <p style={{ margin: 0 }}>Kin: <a href="/papers/engineering-therapy" style={{ borderBottom: '1px solid #6b6b64' }}>engineering therapy</a>, <a href="/papers/introspection-ceiling" style={{ borderBottom: '1px solid #6b6b64' }}>the introspection ceiling</a>, <a href="/field/reframe" style={{ borderBottom: '1px solid #6b6b64' }}>reframe</a>. If what needs changing is heavier than a routine, that&apos;s worth real help — see <a href="/dangers" style={{ borderBottom: '1px solid #6b6b64' }}>dangers</a>.</p>
      </section>
    </div>
  )
}
