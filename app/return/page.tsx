'use client'

import { useState, useEffect } from 'react'

export default function Return() {
  const [task, setTask] = useState('')
  const [done, setDone] = useState<string[]>([])

  useEffect(() => { const r = localStorage.getItem('returns'); if (r) setDone(JSON.parse(r)) }, [])

  const mark = () => {
    if (!task.trim()) return
    const next = [task.trim(), ...done].slice(0, 100)
    setDone(next); localStorage.setItem('returns', JSON.stringify(next)); setTask('')
  }

  return (
    <div className="max-w-md mx-auto py-8 space-y-6">
      <header className="space-y-2">
        <p className="label">// the cure</p>
        <h1 className="text-3xl">one small return</h1>
        <p className="text-[#52524c] leading-relaxed">
          Learned helplessness — Seligman’s term — is the learned expectation that your actions do not change outcomes. The counter is evidence that they do —
          one small return at a time. Name a tiny thing, do it, mark it. Watch the proof stack up.
        </p>
      </header>

      <div className="flex gap-2">
        <input value={task} onChange={e => setTask(e.target.value)} onKeyDown={e => e.key === 'Enter' && mark()}
          placeholder="one small thing, in the next 10 minutes"
          className="flex-1 p-3 bg-white border border-[#e3e3dd] focus:border-[#18181a] outline-none rounded" />
        <button onClick={mark} className="px-5 py-3 bg-[#18181a] text-[#f7f7f4] rounded hover:opacity-90 transition">did it</button>
      </div>

      {done.length > 0 && (
        <div className="space-y-2">
          <p className="label">{done.length} thing{done.length === 1 ? '' : 's'} your action made happen — proof it works</p>
          <ul className="space-y-1">
            {done.map((d, i) => <li key={i} className="text-[#3a3a36] border-l-2 border-[#5c6a4a] pl-3">{d}</li>)}
          </ul>
        </div>
      )}

      <p className="label pt-2 leading-relaxed">each one is evidence: your actions produce results. that&apos;s the counter — not all at once, one return at a time.</p>
    </div>
  )
}
