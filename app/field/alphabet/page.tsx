'use client'
import { useMemo, useState } from 'react'

// the alphabet — discrete infinity, shown. Pick a tiny set of primitives (k of them)
// and a length n; the count of possible strings is k^n, and it explodes while the
// alphabet stays fixed. Finite means, unbounded use. The count is BigInt so it never
// overflows to Infinity; past a threshold it reads "beyond counting". The sample is a
// deterministic odometer over the primitives, capped at 60 and labeled as a sample of
// the k^n total — never the whole list. Pure, browser-only, keeps nothing.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const K_MIN = 2
const K_MAX = 12
const N_MIN = 1
const N_MAX = 40
const SAMPLE_CAP = 60
// Past this, k^n stops being a number you'd read and becomes a fact of scale.
const COUNTABLE = BigInt(10) ** BigInt(18)

const DEFAULT_TOKENS = ['◦', '△', '□', '✕']

// Split a typed field into primitives: whitespace/comma separated, else per-character.
// Deduped. Pure. Not capped — parseTokens applies the K_MAX cap on top of this.
function splitTokens(raw: string): string[] {
  const parts = raw.trim().length
    ? (/[\s,]/.test(raw.trim()) ? raw.trim().split(/[\s,]+/) : Array.from(raw.trim()))
    : []
  const seen = new Set<string>()
  const out: string[] = []
  for (const p of parts) {
    if (p && !seen.has(p)) { seen.add(p); out.push(p) }
  }
  return out
}

// Split a typed field into primitives, trimmed to K_MAX. Pure.
function parseTokens(raw: string): string[] {
  return splitTokens(raw).slice(0, K_MAX)
}

// Group a BigInt with commas. Pure.
function grouped(x: bigint): string {
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// The i-th string of length n over `alphabet` (base-k odometer, most-significant first).
// i < k^n. Pure.
function nth(alphabet: string[], n: number, i: number): string {
  const k = alphabet.length
  const digits: string[] = new Array(n)
  let rem = i
  for (let pos = n - 1; pos >= 0; pos--) {
    digits[pos] = alphabet[rem % k]
    rem = Math.floor(rem / k)
  }
  return digits.join('')
}

export default function Alphabet() {
  const [raw, setRaw] = useState(DEFAULT_TOKENS.join(' '))
  const [n, setN] = useState(3)

  const tokens = useMemo(() => parseTokens(raw), [raw])
  const k = tokens.length

  // k^n as BigInt — never overflows, never NaN.
  const count = useMemo(() => (k > 0 ? BigInt(k) ** BigInt(n) : BigInt(0)), [k, n])
  const readable = count <= COUNTABLE

  // A deterministic sample: the first SAMPLE_CAP strings in odometer order.
  // Only enumerated when it's cheap to do so.
  const sample = useMemo(() => {
    if (k < K_MIN) return []
    const cap = Number(count < BigInt(SAMPLE_CAP) ? count : BigInt(SAMPLE_CAP))
    const out: string[] = new Array(cap)
    for (let i = 0; i < cap; i++) out[i] = nth(tokens, n, i)
    return out
  }, [tokens, n, k, count])

  const shown = sample.length
  const isSampleOnly = count > BigInt(shown)

  const tooFew = k < K_MIN
  const tooMany = useMemo(() => splitTokens(raw).length > K_MAX, [raw])

  const rangeStyle: React.CSSProperties = { width: '100%', accentColor: '#3a6fbe', cursor: 'pointer' }
  const ta: React.CSSProperties = { width: '100%', border: '1px solid rgba(24,24,26,0.18)', borderRadius: 10, padding: '10px 12px', fontSize: 15, fontFamily: MONO, color: '#18181a', background: '#fff', lineHeight: 1.6, resize: 'none', outline: 'none' }
  const chip: React.CSSProperties = { fontFamily: MONO, fontSize: 14, color: '#18181a', background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(24,24,26,0.12)', borderRadius: 8, padding: '4px 9px', display: 'inline-block' }

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · the alphabet</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the alphabet</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>A fixed handful of primitives. A length. The number of possible strings is k<sup>n</sup> — it explodes while the alphabet never grows. This is discrete infinity, the plainest way: finite means, unbounded use. Deterministic, browser-only, keeps nothing.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p style={LABEL}>// primitives — the alphabet</p>
            <span style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64' }}>k = {k} <span style={{ color: '#6b6b64' }}>(finite, fixed)</span></span>
          </div>
          <textarea value={raw} onChange={e => setRaw(e.target.value)} rows={2}
            placeholder="type a few tokens — letters, glyphs, space- or comma-separated"
            style={ta} spellCheck={false} />
          <div className="flex items-center gap-2 flex-wrap">
            {tokens.map((t, i) => <span key={i} style={chip}>{t}</span>)}
            {tooFew && <span style={{ fontSize: 13, color: '#9a3a2a' }}>give it at least {K_MIN} distinct primitives.</span>}
            {tooMany && <span style={{ fontSize: 13, color: '#6b6b64' }}>capped at {K_MAX} — the rest are ignored.</span>}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <p style={LABEL}>// word length — n</p>
            <span style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64' }}>n = {n}</span>
          </div>
          <input type="range" min={N_MIN} max={N_MAX} step={1} value={n}
            onChange={e => setN(Number(e.target.value))} style={rangeStyle} aria-label="word length n" />
        </div>
      </section>

      <section style={{ ...PANEL, borderColor: 'rgba(58,111,190,0.3)' }} className="space-y-3">
        <p style={{ ...LABEL, color: '#3a6fbe' }}>// the count — k<sup>n</sup></p>
        {tooFew ? (
          <p style={{ fontSize: 15, color: '#6b6b64', margin: 0 }}>waiting on the alphabet.</p>
        ) : (
          <>
            <p style={{ fontFamily: MONO, fontSize: 15, color: '#26302f', margin: 0 }}>
              {k} <span style={{ color: '#6b6b64' }}>^</span> {n} <span style={{ color: '#6b6b64' }}>=</span>
            </p>
            <p style={{ fontFamily: MONO, fontSize: readable ? 30 : 22, lineHeight: 1.15, color: '#18181a', margin: 0, wordBreak: 'break-word' }}>
              {readable ? grouped(count) : 'beyond counting'}
            </p>
            <p style={{ fontSize: 13, color: '#6b6b64', margin: 0, lineHeight: 1.6 }}>
              {readable
                ? <>possible strings of length {n} over {k} primitives.</>
                : <>k<sup>{n}</sup> past 10<sup>18</sup> — too large to render as digits, still finite. It has no ceiling: allow recursion — unbounded n — and the count runs off with no largest value at all.</>}
            </p>
          </>
        )}
      </section>

      {!tooFew && (
        <section style={PANEL} className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <p style={LABEL}>// a sample</p>
            <span style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64' }}>
              {isSampleOnly
                ? <>{shown} of {readable ? grouped(count) : 'beyond counting'}</>
                : <>all {shown}</>}
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {sample.map((s, i) => (
              <span key={i} style={{ fontFamily: MONO, fontSize: 14, color: '#18181a', background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(24,24,26,0.1)', borderRadius: 6, padding: '3px 7px', maxWidth: '100%', overflowWrap: 'anywhere' }}>{s}</span>
            ))}
          </div>
          {isSampleOnly && (
            <p style={{ fontSize: 13, color: '#6b6b64', margin: 0, lineHeight: 1.6 }}>The first {shown} in order. This is a sample, not the list — the full set is {readable ? grouped(count) : 'beyond counting'} strong.</p>
          )}
        </section>
      )}

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// what this is, and isn&apos;t</p>
        <p style={{ margin: 0 }}>This is bare combinatorics — the simplest face of discrete infinity, an old and settled fact: a finite set of primitives, recombined, yields without limit. Real language is both more limited and more infinite. More limited: phonotactics forbid most strings — not every combination is a legal word, so the space is far smaller than k<sup>n</sup>. More infinite: recursion allows unbounded length — there is no longest sentence, so the space has no ceiling either. The true space is constrained-yet-unbounded, not k<sup>n</sup>. Humboldt named the core: language makes &quot;infinite use of finite means&quot;. Kin: <a href="/papers/finite-means" style={{ borderBottom: '1px solid #6b6b64' }}>finite means</a>, <a href="/papers/introspection-ceiling" style={{ borderBottom: '1px solid #6b6b64' }}>the introspection ceiling</a>.</p>
      </section>
    </div>
  )
}
