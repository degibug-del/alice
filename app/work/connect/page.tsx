'use client'

import { useEffect, useState } from 'react'

export default function Connect() {
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)
  const [build, setBuild] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      setBuild(params.get('build') === '1')
    }
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    const question = build
      ? `[ai integration · the build · $3500 request]\n\n${text}`
      : text
    try {
      const res = await fetch('https://phronesis-ask.degibug.workers.dev', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          kind: build ? 'build' : 'ask',
          timestamp: new Date().toISOString(),
        }),
      })
      if (res.ok) setSent(true)
      else alert('something went wrong — email degibug@gmail.com')
    } catch (err) {
      console.error(err)
      alert('error sending — email degibug@gmail.com')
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
        <p className="label">// {build ? 'the build' : 'ask'}</p>
        <h1 className="text-4xl" style={{ fontFamily: 'var(--font-serif)', fontWeight: 400 }}>
          {build ? 'ai, in your product' : 'a person answers'}
        </h1>
        <p className="text-lg text-[#52524c] leading-relaxed">
          {build
            ? 'tell me what your app does and what you wish it could do. i scope the one ai feature worth adding and ship it live within 7 days; if it doesn’t ship, you’re fully refunded, no need to ask.'
            : 'one paragraph about what you need is enough. i reply within a day — and if it is not a good fit, i will say so honestly.'}
        </p>
      </header>

      {sent ? (
        <div className="border border-[#e3e3dd] p-6 space-y-3">
          <p className="label">// got it</p>
          <p className="text-[#3a3a36] leading-relaxed">
            {build
              ? 'received. i’ll reply within a day with the one feature worth building and a plain yes/no on whether $3,500 covers it.'
              : 'received. you will hear back within a day.'}
          </p>
          <button
            onClick={() => { setSent(false); setText('') }}
            className="label hover:text-[#18181a] transition"
          >
            ← send another
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <label htmlFor="connect-text" className="sr-only">{build ? 'describe your app and what you want to add' : 'your question'}</label>
          <textarea
            id="connect-text"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={build ? 'what your app does, and what you wish it could do…' : 'what do you want to ask?'}
            className="w-full p-4 border border-[#e3e3dd] rounded focus:outline-none focus:border-[#18181a] resize-none h-40 bg-white"
            autoFocus
          />
          <div className="flex gap-3 items-center flex-wrap">
            <button
              type="submit"
              disabled={!text.trim()}
              className="px-5 py-2 bg-[#18181a] text-[#f7f7f4] rounded hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {build ? 'send my app →' : 'send →'}
            </button>
            <a
              href="mailto:degibug@gmail.com"
              className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a] text-[#52524c]"
            >
              or email degibug@gmail.com
            </a>
          </div>
        </form>
      )}

      <div>
        <a href="/work/build" className="label hover:text-[#18181a] transition">← the build · ai in your product</a>
      </div>
    </div>
  )
}
