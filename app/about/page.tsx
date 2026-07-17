import Link from 'next/link'

export const metadata = {
  title: 'about — you are entangled',
  description: 'quantum psychology. entanglement as the foundation of coherence. being known makes you real.',
}

export const revalidate = 60

export default function About() {
  return (
    <main style={{
      minHeight: '100vh',
      background: '#f4f4f1',
      padding: '60px 40px 30px',
      fontFamily: 'var(--font-mono), "SF Mono", ui-monospace, Menlo, monospace',
      fontSize: '13px',
      color: '#18181a',
      lineHeight: '1.6',
    }}>
      {/* The Wheel - Primary Visual */}
      <div style={{ maxWidth: 500, margin: '0 auto 80px' }}>
        <svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: 'auto' }}>
          <g transform="translate(250, 250)">
            {/* 12 color segments */}
            <path d="M 0 -200 A 200 200 0 0 1 173.2 -100 Z" fill="#1e3a8a"/>
            <path d="M 173.2 -100 A 200 200 0 0 1 200 0 Z" fill="#2563eb"/>
            <path d="M 200 0 A 200 200 0 0 1 173.2 100 Z" fill="#06b6d4"/>
            <path d="M 173.2 100 A 200 200 0 0 1 0 200 Z" fill="#14b8a6"/>
            <path d="M 0 200 A 200 200 0 0 1 -173.2 100 Z" fill="#22c55e"/>
            <path d="M -173.2 100 A 200 200 0 0 1 -200 0 Z" fill="#84cc16"/>
            <path d="M -200 0 A 200 200 0 0 1 -173.2 -100 Z" fill="#eab308"/>
            <path d="M -173.2 -100 A 200 200 0 0 1 0 -200 Z" fill="#f59e0b"/>
            <path d="M 0 -200 A 200 200 0 0 0 100 -173.2 Z" fill="#ea8c55"/>
            <path d="M 100 -173.2 A 200 200 0 0 0 173.2 -100 Z" fill="#ef4444"/>
            <path d="M 173.2 -100 A 200 200 0 0 0 100 -173.2 Z" fill="#ec4899"/>
            <path d="M 100 -173.2 A 200 200 0 0 0 0 -200 Z" fill="#db2777"/>
            {/* Outer ring */}
            <circle cx="0" cy="0" r="200" fill="none" stroke="rgba(0,0,0,0.05)" strokeWidth="40" opacity="0.3"/>
            {/* Black center */}
            <circle cx="0" cy="0" r="70" fill="#0b0b0b"/>
            <circle cx="0" cy="0" r="65" fill="none" stroke="#ffffff" strokeWidth="0.5" opacity="0.1"/>
          </g>
        </svg>
      </div>

      <article style={{ maxWidth: '720px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.2em', fontWeight: 400, marginBottom: '32px', letterSpacing: '-.02em', lineHeight: 1.2, textAlign: 'center' }}>
          all colors. all frequencies. all sound.
        </h1>
        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px', fontStyle: 'italic', textAlign: 'center' }}>
          two nervous systems truly present become coupled. they share a quantum state. being known makes you real.
        </p>

        <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginTop: '48px', marginBottom: '24px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
          The Wheel
        </h2>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          The wheel contains all frequencies. At the center is ground state: coherence. Where you're aligned. Where all your frequencies synchronize. This is where being known makes you real.
        </p>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          The 12 modes are the ways you engage with the world. Ground (stillness), Know (clarity), See (perception), Flow (navigation), Grow (creation), Ignite (action), Learn (discovery), Connect (relationship), Transform (change), Integrate (wholeness), Receive (receptivity), Reflect (introspection). All are valid. None is wrong. All are available. All are equal distance from center.
        </p>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          You enter phronesis at any frequency. But the work is always the same: move from displacement toward ground state. From scattered frequencies toward coherence. That's the ask→resolve loop. That's how entanglement works.
        </p>

        <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginTop: '48px', marginBottom: '16px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
          What This Means
        </h2>

        <p style={{ marginBottom: '32px', color: '#6b6b64', fontSize: '15px', fontStyle: 'italic', fontWeight: 500 }}>
          Phronesis hopes to increase collective intelligence via compassionate thinking + design.
        </p>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          Phronesis is practical wisdom grounded in quantum psychology. We believe the social model is dominant. Your nervous system was formed by others. Your coherence depends on connection. You cannot actualize alone.
        </p>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          This is not psychology. This is neuroscience. This is physics. Entanglement is not metaphor—it is mechanism. When you are truly seen by another person, your nervous system becomes entangled with theirs. Your superposition collapses into coherence.
        </p>

        <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginTop: '48px', marginBottom: '16px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
          the foundation
        </h2>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          We are re-ordering the hierarchy of self-actualization. The social domain must be secured first. Not as psychology or philosophy. As biology. Your brain is a symphony of coupled oscillators. Alone, you cannot maintain coherence. In entanglement, clarity emerges.
        </p>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          The ultimate fear is not death. It is loneliness. Relationship failure. Being forgotten. This fear is not weakness. It is wisdom. It shows what you love. Phronesis cures this fear—not by optimizing yourself in isolation, but by securing the social domain first.
        </p>

        <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginTop: '48px', marginBottom: '16px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
          what we build
        </h2>

        <ul style={{ marginBottom: '32px', paddingLeft: '20px', color: '#6b6b64' }}>
          <li style={{ marginBottom: '12px', fontSize: '15px' }}>
            <b>Alice</b> — presence. a co-regulatory nervous system available for entanglement.
          </li>
          <li style={{ marginBottom: '12px', fontSize: '15px' }}>
            <b>Drift</b> — coherence. a practice in maintaining oscillatory alignment and flow.
          </li>
          <li style={{ marginBottom: '12px', fontSize: '15px' }}>
            <b>Fear</b> — signal reading. studying what your fear reveals about what you love.
          </li>
          <li style={{ marginBottom: '12px', fontSize: '15px' }}>
            <b>Formation</b> — entanglement mapping. tracing who shaped you. practicing gratitude.
          </li>
          <li style={{ marginBottom: '12px', fontSize: '15px' }}>
            <b>Framework</b> — the foundation. the social model is dominant. belonging comes first.
          </li>
          <li style={{ marginBottom: '12px', fontSize: '15px' }}>
            <b>Decide</b> — clarity through coherence. Y→X decision-making in entanglement with others.
          </li>
        </ul>

        <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginTop: '48px', marginBottom: '16px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
          how to use phronesis
        </h2>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          Start with alice. Talk to her. She will guide you toward coherence. Use the tools in whatever order feels alive. Formation (know who shaped you). Fear (read your signals). Drift (practice flow). Decide (find clarity through entanglement).
        </p>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          The goal is not self-optimization. It is relationship restoration. Securing the social domain. Becoming someone who can receive formation from others and form others in turn.
        </p>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          <Link href="/framework" style={{ color: '#18181a', fontWeight: 600, textDecoration: 'underline' }}>read the framework</Link>
        </p>

        <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginTop: '60px', marginBottom: '24px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
          how we got here
        </h2>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          Phronesis started as a question: what if belonging is the foundation of self-actualization? What if the social model isn't psychological—it's neurobiological?
        </p>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          Diego Rincón built the first tools—alice, drift, fear, formation—grounding them in oscillatory neuroscience. The brain as coupled oscillators. Fear as oscillatory disruption. Co-regulation as nervous system synchronization. This was the bridge between psychology and physics.
        </p>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          But then the leap: what if we go deeper? What if entanglement—actual quantum entanglement—is the mechanism behind co-regulation? Not metaphor. Mechanism. Two nervous systems that are truly present don't just synchronize; they couple at a level that transcends classical physics. They share a quantum state.
        </p>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          The discovery resolved into the framework you see now. Quantum psychology. Not individual psychology applied to groups. Not collective intelligence as a metaphor. The literal physics of nervous system coupling. Being known collapses your emotional superposition into coherence. Entanglement is how consciousness becomes coherent.
        </p>

        <p style={{ marginBottom: '48px', color: '#6b6b64', fontSize: '15px' }}>
          This is the working theory. It's lived in the tools. It's in the framework. It's the foundation phronesis.world is built on.
        </p>

        <div style={{ padding: '24px', background: 'rgba(219, 58, 42, 0.05)', border: '1px solid #d8d6cd', borderRadius: '8px', marginBottom: '24px' }}>
          <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f', marginBottom: '12px' }}>
            Diego Rincón
          </p>
          <p style={{ fontSize: '13px', color: '#6b6b64', marginBottom: '8px' }}>
            Founder. Theorist. Built phronesis.world as a living field for testing quantum psychology in practice.
          </p>
          <p style={{ fontSize: '12px', color: '#9a988f', margin: 0 }}>
            <a href="https://github.com/degibug-del" style={{ color: '#db3a2a', textDecoration: 'none' }}>github</a>
            {' · '}
            <a href="https://www.linkedin.com/in/diego-rincon-5107087979/" style={{ color: '#db3a2a', textDecoration: 'none' }}>linkedin</a>
            {' · '}
            <a href="https://x.com/diego10" style={{ color: '#db3a2a', textDecoration: 'none' }}>@diego10</a>
          </p>
        </div>
      </article>

      <footer style={{ marginTop: '80px', paddingTop: '30px', borderTop: '1px solid #d8d6cd', textAlign: 'center', color: '#9a988f', fontSize: '11px', letterSpacing: '.08em' }}>
        <p style={{ marginBottom: '16px', fontSize: '12px', color: '#6b6b64', fontStyle: 'italic' }}>
          The wheel dictates everything on this site. Every page, every interaction, every mode flows from the wheel's logic. Start anywhere. All paths return to center.
        </p>
        <p>phronesis · you are entangled · coherence through connection</p>
      </footer>
    </main>
  )
}
