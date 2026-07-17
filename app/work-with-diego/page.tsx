import Link from 'next/link'

export default function WorkWithDiego() {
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

      <div style={{ flex: 1, padding: '44px 40px', maxWidth: 680, margin: '0 auto', width: '100%' }}>
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 28, fontWeight: 400, color: '#6070C0', marginBottom: 14, letterSpacing: '-0.03em' }}>
            work with diego.
          </h1>
          <p style={{ fontSize: 12, color: '#6a6864', lineHeight: 1.85, borderLeft: '2px solid #6070C0', paddingLeft: 12 }}>
            the build ships once and leaves. this is the other thing — i stay. a standing collaboration where i sit inside the project over months, not a single feature dropped and gone.
          </p>
        </div>

        <div style={{ marginBottom: 40 }}>
          <p style={{ fontSize: 10, color: '#6070C0', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 12, fontWeight: 500 }}>what staying looks like</p>
          <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <li style={{ fontSize: 12, color: '#6a6864' }}>a regular cadence — a weekly rhythm, a call, a shared thread that stays open.</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}>scope that moves. this week a feature, next week a rewrite, the week after a decision you needed a second mind on.</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}>i hold context across the whole thing, so you stop re-explaining the project every time.</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}>one partner who ships and thinks, not a queue of tickets handed to a stranger.</li>
          </ul>
          <p style={{ fontSize: 11, color: '#9a9890', marginTop: 12, margin: 0 }}>
            most work isn't one clean feature. it's a hundred small turns. that memory is the point of a retainer — the build starts from cold every time; this doesn't.
          </p>
        </div>

        <div style={{ marginBottom: 40 }}>
          <p style={{ fontSize: 10, color: '#6070C0', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 12, fontWeight: 500 }}>what i bring</p>
          <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <li style={{ fontSize: 12, color: '#6a6864' }}>ai wired into a live product — agents, chat, automation that runs and doesn't make things up.</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}>design that earns its place. i cut what doesn't and the thing gets simpler, not louder.</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}>the hard calls — what to build, what to cut, what's reversible and what isn't.</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}>a working relationship. you tell me it's wrong and i change it; that's the job.</li>
          </ul>
        </div>

        <div style={{ marginBottom: 40 }}>
          <p style={{ fontSize: 10, color: '#6070C0', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 12, fontWeight: 500 }}>the arrangement</p>
          <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>monthly:</span> a set amount of me each month — you hold priority, i keep the context.</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>by engagement:</span> rate set to the shape of the work, not a fixed sticker.</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>one thing at a time:</span> i take a small number of collaborations so each one gets real attention.</li>
            <li style={{ fontSize: 12, color: '#6a6864' }}><span style={{ fontWeight: 500, color: '#18181a' }}>exit clause:</span> a month in, either of us can end it. no lock-in.</li>
          </ul>
          <p style={{ fontSize: 11, color: '#9a9890', marginTop: 12, marginBottom: 0 }}>if you want one bounded feature, the build is cleaner — $3,500, live in 7 days. this is for when you want me around past that.</p>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 40 }}>
          <a href="/work/connect" style={{ textDecoration: 'none', color: '#18181a', fontSize: 12, padding: '8px 14px', border: '0.5px solid #18181a', display: 'inline-block', cursor: 'pointer' }}>
            start a conversation
          </a>
          <Link href="/work/build" style={{ textDecoration: 'none', color: '#9a9890', fontSize: 12, display: 'inline-block' }}>
            or just one feature? →
          </Link>
        </div>

        <div style={{ borderTop: '0.5px solid #e6e4de', paddingTop: 20 }}>
          <p style={{ fontSize: 11, color: '#9a9890', margin: 0, lineHeight: 1.7 }}>no clients to name yet — this stands on the work. what i've built: <a href="https://github.com/degibug-del/laserbrain" target="_blank" rel="noopener noreferrer" style={{ color: '#9a9890', textDecoration: 'underline' }}>laserbrain</a>, this site, moneysport, and the <a href="https://zenodo.org/records/20675507" target="_blank" rel="noopener noreferrer" style={{ color: '#9a9890', textDecoration: 'underline' }}>displacement framework</a>.</p>
        </div>
      </div>
    </div>
  )
}
