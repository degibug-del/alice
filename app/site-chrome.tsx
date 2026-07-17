'use client'

import { usePathname } from 'next/navigation'
import { useState } from 'react'
import dynamic from 'next/dynamic'

import { MENU } from './menu'

const Alice = dynamic(() => import('./alice'), { ssr: false })

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // Full-bleed pages — no site chrome, no alice overlay.
  if (pathname === '/' || pathname === '/field/drift') return <>{children}</>

  return (
    <div style={{ minHeight: '100vh', background: 'radial-gradient(40% 50% at 18% 22%, rgba(219,58,42,0.09), transparent 70%), radial-gradient(45% 55% at 82% 30%, rgba(58,111,190,0.09), transparent 70%), radial-gradient(50% 60% at 60% 92%, rgba(95,189,72,0.09), transparent 70%), radial-gradient(45% 55% at 28% 82%, rgba(217,140,179,0.09), transparent 70%), #f4f4f1' }}>
      <a href="#main-content" className="skip-link">skip to content</a>
      <nav className="sticky top-0 z-40 border-b border-white/40 bg-white/40 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto px-5 h-14 flex items-center justify-between">
          <a href="/" aria-label="phronesis — home" className="inline-flex items-center text-[#18181a]">
            <svg viewBox="0 0 220 220" width="38" height="38" aria-hidden="true">
              <defs><path id="navring" d="M110,194 A84,84 0 1,1 110,26 A84,84 0 1,1 110,194" fill="none" /></defs>
              <text fill="currentColor" fontFamily="var(--font-mono)" fontSize="24" fontWeight="500" letterSpacing="48" textAnchor="middle"><textPath href="#navring" startOffset="50%">phronesis</textPath></text>
            </svg>
          </a>
          <div className="flex items-center gap-5 label">
            <a href="/search" aria-label="search" className="inline-flex items-center hover:text-[#18181a] transition">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><line x1="16.5" y1="16.5" x2="21" y2="21" /></svg>
            </a>
            <a href="/courses" className="hidden sm:inline hover:text-[#18181a] transition">learn</a>
            <button onClick={() => setOpen(o => !o)} aria-expanded={open} className="hover:text-[#18181a] transition">{open ? 'close ×' : 'menu'}</button>
          </div>
        </div>
        {open && (
          <div className="border-t border-white/40 bg-white/60 backdrop-blur-xl">
            <div className="max-w-3xl mx-auto px-5 py-7 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-6">
              {MENU.map(g => (
                <div key={g.label}>
                  <p className="label mb-2.5" style={g.color ? { color: g.color } : {}}>// {g.label}</p>
                  <ul className="space-y-1.5">
                    {g.links.map(([name, href]) => (
                      <li key={href}>
                        <a href={href} onClick={() => setOpen(false)}
                          {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                          className="text-sm text-[#3a3a36] hover:text-[#18181a] transition"
                          style={g.color ? { borderLeftColor: g.color, borderLeft: '2px solid' } : {}}>{name}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </nav>
      <main id="main-content" tabIndex={-1} className="max-w-3xl mx-auto px-5 py-12 focus:outline-none">{children}</main>
      <footer className="border-t border-white/40 mt-24">
        <div className="max-w-3xl mx-auto px-5 py-8 label flex flex-wrap items-center justify-between gap-4">
          <span>phronesis</span>
          <span className="flex flex-wrap gap-4">
            <a href="/courses" className="hover:text-[#18181a] transition">learn</a>
            <a href="/field" className="hover:text-[#18181a] transition">field</a>
            <a href="/survey" className="hover:text-[#18181a] transition">survey</a>
            <a href="/compost" className="hover:text-[#18181a] transition">compost</a>
            <a href="/privacy" className="hover:text-[#18181a] transition">privacy</a>
            <a href="mailto:degibug@gmail.com" className="hover:text-[#18181a] transition">degibug@gmail.com</a>
          </span>
        </div>
      </footer>
      <Alice />
    </div>
  )
}
