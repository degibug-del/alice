'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { SIM } from '../search-terms'

// site search — the whole built site in one JSON file, matched in the browser.
// scripts/gen-search-index.mjs writes out/search-index.json after each build;
// this page fetches it once and scores every page by title, description, path,
// and body text. no storage, no network beyond that single fetch.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const MARK: React.CSSProperties = { background: 'rgba(243,192,62,0.4)', color: '#18181a', borderRadius: 3, padding: '0 1px' }

type Page = { t: string; p: string; d: string; b: string }

function scoreOf(page: Page, whole: string, tokens: string[]): number {
  const t = page.t.toLowerCase()
  const d = page.d.toLowerCase()
  const b = page.b.toLowerCase()
  const p = page.p.toLowerCase()
  let s = t.includes(whole) ? 8 : 0
  for (const tok of tokens) {
    if (t.includes(tok)) s += 4
    if (d.includes(tok)) s += 3
    if (b.includes(tok)) s += 1
    if (p.includes(tok)) s += 2
    // similar terms — same page found by meaning, weighted below an exact hit
    for (const r of SIM.get(tok) ?? []) {
      if (tokens.includes(r)) continue
      if (t.includes(r)) s += 1.6
      if (d.includes(r)) s += 1.2
      if (b.includes(r)) s += 0.4
      if (p.includes(r)) s += 0.8
    }
  }
  return s
}

// the similar terms (not typed) that actually appear on a page — for highlight + the "via" line
function viaTerms(page: Page, tokens: string[]): string[] {
  const hay = (page.t + ' ' + page.d + ' ' + page.b).toLowerCase()
  const seen = new Set<string>()
  for (const tok of tokens) for (const r of SIM.get(tok) ?? []) {
    if (!tokens.includes(r) && hay.includes(r)) seen.add(r)
  }
  return [...seen]
}

function snippetOf(page: Page, tokens: string[]): string {
  const dl = page.d.toLowerCase()
  if (page.d && tokens.some(t => dl.includes(t))) return page.d
  const bl = page.b.toLowerCase()
  let at = -1
  for (const t of tokens) {
    const i = bl.indexOf(t)
    if (i !== -1 && (at === -1 || i < at)) at = i
  }
  if (at !== -1) {
    const start = Math.max(0, at - 60)
    const end = Math.min(page.b.length, start + 140)
    return (start > 0 ? '…' : '') + page.b.slice(start, end).trim() + (end < page.b.length ? '…' : '')
  }
  return page.d || page.b.slice(0, 140)
}

function highlight(text: string, tokens: string[]): React.ReactNode[] {
  const out: React.ReactNode[] = []
  const lower = text.toLowerCase()
  let i = 0
  let key = 0
  while (i < text.length) {
    let best = -1
    let len = 0
    for (const tok of tokens) {
      const at = lower.indexOf(tok, i)
      if (at !== -1 && (best === -1 || at < best || (at === best && tok.length > len))) {
        best = at
        len = tok.length
      }
    }
    if (best === -1) {
      out.push(text.slice(i))
      break
    }
    if (best > i) out.push(text.slice(i, best))
    out.push(<mark key={key++} style={MARK}>{text.slice(best, best + len)}</mark>)
    i = best + len
  }
  return out
}

export default function Search() {
  const [q, setQ] = useState('')
  const [applied, setApplied] = useState('')
  const [pages, setPages] = useState<Page[] | null>(null)
  const [missing, setMissing] = useState(false)
  const fetched = useRef(false)

  const load = () => {
    if (fetched.current) return
    fetched.current = true
    fetch('/search-index.json')
      .then(r => {
        if (!r.ok) throw new Error(String(r.status))
        return r.json()
      })
      .then((d: { pages: Page[] }) => setPages(d.pages))
      .catch(() => setMissing(true))
  }

  // read ?q= on mount from window.location — export-safe, no useSearchParams,
  // so no Suspense boundary is needed under static export.
  useEffect(() => {
    const qs = new URLSearchParams(window.location.search).get('q')
    if (qs) {
      setQ(qs)
      setApplied(qs.toLowerCase().trim())
      load()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // debounce ~150ms from keystroke to applied query
  useEffect(() => {
    const t = setTimeout(() => setApplied(q.toLowerCase().trim()), 150)
    return () => clearTimeout(t)
  }, [q])

  const tokens = useMemo(() => applied.split(/\s+/).filter(Boolean), [applied])

  const { hits, total } = useMemo(() => {
    if (!pages || tokens.length === 0) return { hits: [] as { page: Page; s: number }[], total: 0 }
    const scored = pages
      .map(page => ({ page, s: scoreOf(page, applied, tokens) }))
      .filter(h => h.s > 0)
      .sort((a, b) => b.s - a.s || a.page.t.localeCompare(b.page.t))
    return { hits: scored.slice(0, 30), total: scored.length }
  }, [pages, applied, tokens])

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>{'// search'}</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>search</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>
          every page on the site — matched by meaning, not just the word you typed. your query quietly expands to its similar terms, so search finds the idea even when the page never says it your way. the index ships with the site; the query stays in your browser.
        </p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-3">
        <label htmlFor="site-search" style={LABEL}>{'// query'}</label>
        <input
          id="site-search"
          type="search"
          value={q}
          autoFocus
          onChange={e => { setQ(e.target.value); load() }}
          placeholder="type to search"
          style={{ width: '100%', border: '1px solid rgba(24,24,26,0.18)', borderRadius: 10, padding: '10px 12px', fontSize: 15, color: '#18181a', background: '#fff', lineHeight: 1.5, fontFamily: MONO }}
        />
        {missing && (
          <p style={{ fontSize: 13, color: '#6b6b64', margin: 0 }}>the index is built with the site — run a build to search locally.</p>
        )}
      </section>

      {tokens.length > 0 && !missing && pages && (
        <p style={{ ...LABEL, fontSize: 10 }}>
          {total === 0 ? 'no pages match' : `${total} page${total === 1 ? '' : 's'} match`}
        </p>
      )}

      {hits.length > 0 && (
        <section className="space-y-3">
          {hits.map(({ page }) => {
            const via = viaTerms(page, tokens)
            const hl = [...tokens, ...via]
            return (
            <article key={page.p} style={PANEL} className="space-y-1">
              <a href={page.p} style={{ ...H, fontSize: 19, textDecoration: 'none', borderBottom: '1px solid rgba(24,24,26,0.25)' }}>
                {page.t}
              </a>
              <p style={{ fontFamily: MONO, fontSize: 12, color: '#6b6b64', margin: 0 }}>{page.p}</p>
              <p style={{ fontSize: 14, lineHeight: 1.55, color: '#52524c', margin: 0 }}>
                {highlight(snippetOf(page, hl), hl)}
              </p>
              {via.length > 0 && (
                <p style={{ fontFamily: MONO, fontSize: 11, color: '#9a988f', margin: '2px 0 0' }}>≈ via {via.slice(0, 5).join(', ')}</p>
              )}
            </article>
            )
          })}
        </section>
      )}
    </div>
  )
}
