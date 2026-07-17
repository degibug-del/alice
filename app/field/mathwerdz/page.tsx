'use client'
import { useEffect, useRef, useState } from 'react'

// mathwerdz — a wordle-style game for equations instead of words. guess the hidden
// 8-character equation in 6 tries; green means right character, right spot, gold
// means right character, wrong spot. every guess has to be its own true equation —
// you can't type a false one to test it. in the spirit of Nerdle (Greg Jorgensen,
// 2022), phronesis's own version. browser-only, keeps nothing — reload for a new one.

const LEN = 8
const MAX_TRIES = 6

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function generateEquation(): string {
  for (let attempt = 0; attempt < 2000; attempt++) {
    const op = (['+', '-', '*', '/'] as const)[randInt(0, 3)]
    let a: number, b: number, c: number
    if (op === '+') { a = randInt(1, 99); b = randInt(1, 99); c = a + b }
    else if (op === '-') { a = randInt(10, 99); b = randInt(1, a); c = a - b }
    else if (op === '*') { a = randInt(2, 12); b = randInt(2, 12); c = a * b }
    else { b = randInt(2, 12); const k = randInt(2, 12); a = b * k; c = k }
    const eq = `${a}${op}${b}=${c}`
    if (eq.length === LEN) return eq
  }
  return '12+34=46'
}

const EQ_RE = /^(\d+)([+\-*/])(\d+)=(\d+)$/

function evaluate(op: string, a: number, b: number): number | null {
  if (op === '+') return a + b
  if (op === '-') return a - b
  if (op === '*') return a * b
  if (op === '/') return b !== 0 && a % b === 0 ? a / b : null
  return null
}

function isValidTrueEquation(s: string): boolean {
  if (s.length !== LEN) return false
  const m = s.match(EQ_RE)
  if (!m) return false
  const [, aStr, op, bStr, cStr] = m
  const result = evaluate(op, parseInt(aStr, 10), parseInt(bStr, 10))
  return result !== null && result === parseInt(cStr, 10)
}

type Mark = 'hit' | 'present' | 'miss'

function feedback(guess: string, target: string): Mark[] {
  const res: Mark[] = Array(target.length).fill('miss')
  const used = Array(target.length).fill(false)
  for (let i = 0; i < target.length; i++) {
    if (guess[i] === target[i]) { res[i] = 'hit'; used[i] = true }
  }
  for (let i = 0; i < target.length; i++) {
    if (res[i] === 'hit') continue
    const idx = target.split('').findIndex((ch, j) => ch === guess[i] && !used[j])
    if (idx !== -1) { res[i] = 'present'; used[idx] = true }
  }
  return res
}

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />
const MONO = 'var(--font-mono), monospace'

const markColor: Record<Mark, string> = { hit: '#5fbd48', present: '#e2a53a', miss: 'rgba(24,24,26,0.14)' }
const markText: Record<Mark, string> = { hit: '#18181a', present: '#18181a', miss: '#18181a' }

export default function Mathwerdz() {
  const [target, setTarget] = useState('')
  const [rows, setRows] = useState<{ guess: string; marks: Mark[] }[]>([])
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')
  const [copied, setCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => { setTarget(generateEquation()) }, [])

  const submit = () => {
    if (status !== 'playing') return
    const g = input.trim()
    if (g.length !== LEN) { setError(`needs to be exactly ${LEN} characters`); return }
    if (!isValidTrueEquation(g)) { setError('has to be a real, true equation'); return }
    const marks = feedback(g, target)
    const nextRows = [...rows, { guess: g, marks }]
    setRows(nextRows)
    setInput('')
    setError('')
    if (g === target) setStatus('won')
    else if (nextRows.length >= MAX_TRIES) setStatus('lost')
  }

  const restart = () => {
    setTarget(generateEquation())
    setRows([])
    setInput('')
    setError('')
    setStatus('playing')
    setCopied(false)
    inputRef.current?.focus()
  }

  const markEmoji: Record<Mark, string> = { hit: '🟩', present: '🟨', miss: '⬛' }

  const share = () => {
    const grid = rows.map(r => r.marks.map(m => markEmoji[m]).join('')).join('\n')
    const scoreLine = status === 'won' ? `${rows.length}/${MAX_TRIES}` : `X/${MAX_TRIES}`
    navigator.clipboard.writeText(`mathwerdz ${scoreLine}\n${grid}\nphronesis.world/field/mathwerdz`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const btn: React.CSSProperties = { padding: '9px 16px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.14)', background: '#18181a', color: '#fcfcfa', fontSize: 14, cursor: 'pointer', fontFamily: MONO }
  const ghostBtn: React.CSSProperties = { padding: '9px 16px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', color: '#18181a', fontSize: 14, cursor: 'pointer', fontFamily: MONO }

  return (
    <div className="max-w-2xl mx-auto space-y-7" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · mathwerdz</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>mathwerdz</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>A hidden {LEN}-character equation. {MAX_TRIES} guesses. Every guess has to be a real, true equation of its own — you're narrowing it down, not just testing characters.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <div className="space-y-1.5">
          {rows.map((row, ri) => (
            <div key={ri} className="flex gap-1.5 justify-center">
              {row.guess.split('').map((ch, ci) => (
                <div key={ci} style={{
                  width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  borderRadius: 7, fontFamily: MONO, fontSize: 16, fontWeight: 600,
                  background: markColor[row.marks[ci]], color: markText[row.marks[ci]],
                }}>{ch}</div>
              ))}
            </div>
          ))}
          {status === 'playing' && Array.from({ length: MAX_TRIES - rows.length }).map((_, i) => (
            <div key={i} className="flex gap-1.5 justify-center">
              {Array.from({ length: LEN }).map((_, ci) => (
                <div key={ci} style={{ width: 34, height: 34, borderRadius: 7, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.5)' }} />
              ))}
            </div>
          ))}
        </div>

        {status === 'playing' ? (
          <div className="flex flex-col items-center gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={e => { setInput(e.target.value.replace(/[^0-9+\-*/=]/g, '').slice(0, LEN)); setError('') }}
              onKeyDown={e => { if (e.key === 'Enter') submit() }}
              placeholder={`e.g. 12+34=46`}
              autoFocus
              style={{ width: 220, textAlign: 'center', fontFamily: MONO, fontSize: 16, padding: '8px 10px', borderRadius: 9, border: '1px solid rgba(24,24,26,0.18)', background: '#fff', letterSpacing: '0.06em' }}
            />
            <button style={btn} onClick={submit}>guess →</button>
            {error && <p style={{ fontSize: 12.5, color: '#9a3a2a', margin: 0 }}>{error}</p>}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <p style={{ ...H, fontSize: 18 }}>{status === 'won' ? `solved it — ${rows.length}/${MAX_TRIES}` : `the equation was ${target}`}</p>
            <div className="flex justify-center gap-2">
              <button style={ghostBtn} onClick={restart}>play again →</button>
              <button style={ghostBtn} onClick={share}>{copied ? 'copied ✓' : 'copy result'}</button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1" style={{ fontSize: 12, color: '#6b6b64' }}>
          <span><span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: 3, background: markColor.hit, marginRight: 6 }} />right spot</span>
          <span><span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: 3, background: markColor.present, marginRight: 6 }} />right character, wrong spot</span>
          <span><span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: 3, background: markColor.miss, marginRight: 6 }} />not in it</span>
        </div>
      </section>

      <section className="space-y-2" style={{ fontSize: 13.5, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// the idea</p>
        <p style={{ margin: 0 }}>Same shape as Wordle, aimed at arithmetic instead of vocabulary — the genre started with Nerdle (Greg Jorgensen, 2022). The one rule that makes it a math game and not just a matching game: every guess you make has to itself be true. "12+34=46" is a legal guess because it's correct; "12+34=99" isn't, even though it's the right shape — so each guess narrows things down by testing a real equation, not a random string.</p>
      </section>
    </div>
  )
}
