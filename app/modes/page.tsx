import Link from 'next/link'
import { MODE_PRACTICES } from '@/lib/mode-practices'

export const metadata = {
  title: 'Phronesis Modes',
  description: 'Choose a mode. Practice. Integrate.',
}

const MODE_COLORS = [
  '#C43828','#D96820','#E8B020','#C8D840',
  '#58C048','#38A870','#4890B8','#6070C0',
  '#4858A8','#303888','#B878A8','#D83888',
]

export default function ModesPage() {
  const modesList = Object.values(MODE_PRACTICES)

  return (
    <div style={{ background: '#fafaf8', minHeight: '100vh', fontFamily: 'var(--font-mono), monospace', display: 'flex', flexDirection: 'column' }}>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', borderBottom: '0.5px solid #e6e4de' }}>
        <Link href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 500, fontSize: 13, letterSpacing: '0.02em' }}>
          phronesis
        </Link>
        <div style={{ display: 'flex', gap: 26 }}>
          <Link href="/work/build" style={{ textDecoration: 'none', color: '#9a9890', fontSize: 11 }}>build</Link>
          <Link href="/work-with-diego" style={{ textDecoration: 'none', color: '#9a9890', fontSize: 11 }}>work</Link>
          <Link href="/courses/m01-the-ground-state-of-mind" style={{ textDecoration: 'none', color: '#9a9890', fontSize: 11 }}>learn</Link>
        </div>
      </nav>

      <div style={{ flex: 1, padding: '40px', maxWidth: 1000, margin: '0 auto', width: '100%' }}>
        <div style={{ marginBottom: 40, textAlign: 'center' }}>
          <h1 style={{ fontSize: 28, fontWeight: 400, color: '#14120e', marginBottom: 12, letterSpacing: '-0.03em' }}>
            12 modes
          </h1>
          <p style={{ fontSize: 12, color: '#6a6864', maxWidth: 480, margin: '0 auto', lineHeight: 1.85 }}>
            Choose a practice. Follow the steps. Notice what shifts. Each mode is a complete ritual—5 to 10 minutes of concrete work.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 40 }}>
          {modesList.map((mode, i) => {
            const color = MODE_COLORS[i % MODE_COLORS.length]
            return (
              <Link key={mode.id} href={`/modes/${mode.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ background: '#ffffff', border: '0.5px solid #e6e4de', padding: 16, cursor: 'pointer', transition: 'border-color 0.2s', height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <p style={{ fontSize: 11, fontWeight: 500, color, margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {mode.name}
                  </p>
                  <p style={{ fontSize: 12, color: '#6a6864', margin: '0 0 12px 0', lineHeight: 1.6, flex: 1 }}>
                    {mode.description}
                  </p>
                  <p style={{ fontSize: 10, color: '#b0aca4', margin: 0 }}>
                    {Math.floor(mode.duration / 60)} min
                  </p>
                </div>
              </Link>
            )
          })}
        </div>

        <div style={{ borderTop: '0.5px solid #e6e4de', paddingTop: 24, textAlign: 'center' }}>
          <p style={{ fontSize: 11, color: '#9a9890', margin: '0 0 6px 0', lineHeight: 1.7 }}>
            Each mode includes a 4-step practice with specific instructions and cues.
          </p>
          <p style={{ fontSize: 11, color: '#9a9890', margin: '0 0 6px 0', lineHeight: 1.7 }}>
            After practice, you'll measure integration and record embodiment.
          </p>
          <p style={{ fontSize: 11, color: '#9a9890', margin: 0, lineHeight: 1.7 }}>
            Return to any mode when you need it.
          </p>
        </div>
      </div>
    </div>
  )
}
