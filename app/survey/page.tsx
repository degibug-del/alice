'use client'

import { useState } from 'react'

export default function Survey() {
  const [text, setText] = useState('')
  const [contact, setContact] = useState('')
  const [hp, setHp] = useState('') // honeypot — humans never fill this
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setErr('')
    try {
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim(), contact: contact.trim(), hp }),
      })
      const data = await res.json()
      if (data.ok) setSent(true)
      else setErr(data.error === 'rate' ? 'too many from this connection — try again later.' : 'something went wrong — email degibug@gmail.com')
    } catch {
      setErr('error sending — email degibug@gmail.com')
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-8">

      {/* rainbow rule — the only ornament */}
      <div
        aria-hidden="true"
        style={{
          height: '3px',
          borderRadius: '3px',
          background:
            'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)',
        }}
      />

      <header className="space-y-3">
        <p className="label">// survey</p>
        <h1 className="text-4xl" style={{ fontFamily: 'var(--font-serif)', fontWeight: 400 }}>what's not working</h1>
        <p className="text-lg text-[#52524c] leading-relaxed">
          A bug, a broken link, a thing that's missing, a thing that shouldn't be here — say it plainly. It's read. No reply is
          promised, but if you leave a way to reach you, sometimes there is one.
        </p>
      </header>

      {sent ? (
        <div className="border border-[#e3e3dd] p-6 space-y-3">
          <p className="label">// got it</p>
          <p className="text-[#3a3a36] leading-relaxed">received, and read.</p>
          <button
            onClick={() => { setSent(false); setText(''); setContact('') }}
            className="label hover:text-[#18181a] transition"
          >
            ← send another
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <label htmlFor="survey-text" className="sr-only">what's not working, what's missing, what you'd want</label>
          <textarea
            id="survey-text"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="what's not working, what's missing, what you'd want…"
            className="w-full p-4 border border-[#e3e3dd] rounded focus:outline-none focus:border-[#18181a] resize-none h-40 bg-white"
            autoFocus
          />
          <label htmlFor="survey-contact" className="sr-only">email, if you want a reply (optional)</label>
          <input
            id="survey-contact"
            type="text"
            value={contact}
            onChange={e => setContact(e.target.value)}
            placeholder="email, if you want a reply (optional)"
            className="w-full p-3 border border-[#e3e3dd] rounded focus:outline-none focus:border-[#18181a] bg-white text-sm"
          />
          <input
            type="text" tabIndex={-1} autoComplete="off" value={hp}
            onChange={e => setHp(e.target.value)}
            style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }}
            aria-hidden="true"
          />
          <div className="flex gap-3 items-center flex-wrap">
            <button
              type="submit"
              disabled={!text.trim()}
              className="px-5 py-2 bg-[#18181a] text-[#f7f7f4] rounded hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              send →
            </button>
            <a
              href="mailto:degibug@gmail.com"
              className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a] text-[#52524c]"
            >
              or email degibug@gmail.com
            </a>
          </div>
          {err && <p className="text-sm text-[#9a3a2a]">{err}</p>}
        </form>
      )}

      <div>
        <a href="/privacy" className="label hover:text-[#18181a] transition">what happens to this — /privacy</a>
      </div>
    </div>
  )
}
