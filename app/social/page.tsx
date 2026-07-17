'use client'

import { useEffect, useState } from 'react'

type Line = {
  id: string
  text: string
  ts: number
}

const SPECTRUM = 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a5d657,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)'

const SEED: Line[] = [
  {
    id: 'seed-1',
    text: 'the highest signal is the thing you would still say if no one ever read it.',
    ts: Date.now() - 1000 * 60 * 60 * 19,
  },
  {
    id: 'seed-2',
    text: 'most conversation is displacement management. the rare line that lowers it is the only one worth keeping.',
    ts: Date.now() - 1000 * 60 * 60 * 43,
  },
]

export default function Social() {
  const [lines, setLines] = useState<Line[]>([])
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem('phronesis-social')
    if (saved) {
      setLines(JSON.parse(saved))
    } else {
      setLines(SEED)
      localStorage.setItem('phronesis-social', JSON.stringify(SEED))
    }
  }, [])

  useEffect(() => {
    if (lines.length > 0) {
      localStorage.setItem('phronesis-social', JSON.stringify(lines))
    }
  }, [lines])

  const post = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    if (trimmed.length > 420) {
      setMsg('too long. keep it under 420.')
      return
    }
    const newLine: Line = {
      id: 'l-' + Date.now(),
      text: trimmed,
      ts: Date.now(),
    }
    setLines(prev => [newLine, ...prev])
    setText('')
    setMsg('line left.')
    setTimeout(() => setMsg(''), 1200)
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      post()
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-10">
      <div
        aria-hidden
        style={{ height: 3, borderRadius: 3, background: SPECTRUM, marginBottom: 28 }}
      />

      <div className="flex items-baseline justify-between mb-6">
        <div>
          <p className="label">// social</p>
          <h1 className="text-5xl tracking-[-1.5px] font-medium" style={{ fontFamily: 'var(--font-mono)' }}>
            phronesis
          </h1>
        </div>
        <p className="text-[#6b6b64] text-sm">low noise. high signal.</p>
      </div>

      {/* composer */}
      <div className="mb-10">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder="say something that might still matter in a week."
          className="w-full resize-y min-h-[88px] bg-white/70 border border-[#d8d6cd] focus:border-[#18181a] rounded-xl p-4 text-[15px] leading-snug outline-none placeholder:text-[#9a988f]"
        />
        <div className="flex items-center justify-between mt-2 text-xs">
          <button
            onClick={post}
            className="px-4 py-1.5 rounded border border-[#18181a] text-[#18181a] hover:bg-[#18181a] hover:text-[#f4f4f1] transition text-sm"
          >
            leave a line
          </button>
          <span className="text-[#6b6b64]">{msg}</span>
        </div>
        <p className="text-[10px] text-[#9a988f] mt-1.5 tracking-[0.5px]">
          no likes. no replies. no performance. just the line.
        </p>
      </div>

      {/* feed */}
      <div className="space-y-8">
        {lines.length === 0 && (
          <p className="text-[#6b6b64] text-sm">nothing here yet. be the first.</p>
        )}

        {lines.map(line => (
          <div key={line.id} className="group">
            <div className="text-[10px] text-[#9a988f] tracking-[1px] mb-1.5">
              {new Date(line.ts).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: new Date(line.ts).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
              })}
            </div>
            <p className="text-[15.5px] leading-[1.45] text-[#18181a] whitespace-pre-wrap">
              {line.text}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-16 pt-8 border-t border-[#e3e3dd] text-[11px] text-[#6b6b64]">
        this lives in your browser. nothing is sent. clear your storage and the lines disappear.
      </div>
    </div>
  )
}
