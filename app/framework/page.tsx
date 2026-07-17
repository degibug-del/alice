'use client'

export default function Framework() {
  return (
    <main style={{
      minHeight: '100vh',
      background: '#f4f4f1',
      padding: '30px 40px',
      fontFamily: 'var(--font-mono), "SF Mono", ui-monospace, Menlo, monospace',
      fontSize: '13px',
      color: '#18181a',
      lineHeight: '1.6',
    }}>
      <header style={{ marginBottom: '60px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600 }}>← back</a>
        <span style={{ color: '#9a988f', letterSpacing: '.08em' }}>framework</span>
      </header>

      <article style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.2em', fontWeight: 400, marginBottom: '32px', letterSpacing: '-.02em', lineHeight: 1.2 }}>
          the social model is dominant
        </h1>

        <p style={{ marginBottom: '32px', color: '#6b6b64', fontSize: '15px', fontStyle: 'italic' }}>
          Self-actualization cannot begin in isolation. The social domain must be the first secured foundation.
        </p>

        {/* The Thesis */}
        <div style={{ marginTop: '48px', marginBottom: '48px', padding: '32px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
          <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginBottom: '24px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
            The thesis
          </h2>

          <p style={{ marginBottom: '16px', color: '#18181a', fontSize: '15px' }}>
            Western psychology has taught us that self-actualization is an individual achievement. Fix your thoughts. Heal your trauma. Optimize your biology. Become your best self.
          </p>

          <p style={{ marginBottom: '16px', color: '#18181a', fontSize: '15px' }}>
            This is backwards. The social model is dominant. Humans are not individuals who happen to be social. We are inherently, fundamentally social beings. The self is not prior to relationship — the self emerges FROM relationship.
          </p>

          <p style={{ color: '#18181a', fontSize: '15px' }}>
            Therefore: self-actualization cannot begin until the social domain is secured. You cannot actualize alone. You must first know you belong.
          </p>
        </div>

        {/* Why the social model is dominant */}
        <h2 style={{ fontSize: '1.3em', fontWeight: 400, marginBottom: '24px', marginTop: '48px', letterSpacing: '-.02em', color: '#18181a' }}>
          why the social model is dominant
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '48px' }}>
          {[
            {
              title: 'Formation',
              desc: 'You are made of the people who loved you. Not just psychologically — structurally. Your brain, your nervous system, your capacity to think, feel, and decide was formed in relationship.',
            },
            {
              title: 'Regulation',
              desc: 'You cannot self-regulate alone. Nervous system regulation happens through co-regulation with others. Felt safety comes from connection, not from fixing yourself.',
            },
            {
              title: 'Meaning',
              desc: 'Nothing has meaning in isolation. Meaning is created in relationship to others. Purpose is shared, not solo.',
            },
            {
              title: 'Identity',
              desc: 'You have no identity outside of reflection. You know yourself through how others see you, respond to you, know you.',
            },
            {
              title: 'Motivation',
              desc: 'You are motivated by belonging. Not by achievement or optimization. By being known. By mattering to someone.',
            },
            {
              title: 'Survival',
              desc: 'Social connection is not a luxury. It is a survival mechanism. Loneliness is as deadly as smoking.',
            },
          ].map((item, i) => (
            <div key={i} style={{ padding: '20px', background: '#fff', border: '1px solid #e6e4dc', borderRadius: '6px' }}>
              <h3 style={{ fontSize: '13px', fontWeight: 600, marginBottom: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
                {item.title}
              </h3>
              <p style={{ fontSize: '13px', color: '#6b6b64', margin: 0 }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* The hierarchy */}
        <h2 style={{ fontSize: '1.3em', fontWeight: 400, marginBottom: '24px', marginTop: '48px', letterSpacing: '-.02em', color: '#18181a' }}>
          the hierarchy of self-actualization
        </h2>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          Maslow's pyramid was incomplete. It assumed biology → safety → belonging → esteem → self-actualization. But it got the order wrong.
        </p>

        <div style={{ marginBottom: '48px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px', overflow: 'hidden' }}>
          {[
            { level: '5', label: 'Self-actualization', desc: 'Becoming who you are (in relationship)', color: '#db3a2a' },
            { level: '4', label: 'Contribution', desc: 'Giving back, forming others', color: '#f3c03e' },
            { level: '3', label: 'Esteem (given)', desc: 'Respect from your community', color: '#44b08a' },
            { level: '2', label: 'Belonging (secured)', desc: 'You are known. You matter. You belong.', color: '#3a93c9' },
            { level: '1', label: 'Social foundation', desc: 'This domain must be secured FIRST', color: '#d98cb3' },
          ].map((item, i) => (
            <div
              key={i}
              style={{
                padding: '24px',
                borderBottom: i < 4 ? '1px solid #e6e4dc' : 'none',
                background: i === 4 ? 'rgba(217, 140, 179, 0.05)' : 'transparent',
              }}
            >
              <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '4px',
                  background: item.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: '20px',
                  fontWeight: 600,
                  flexShrink: 0,
                }}>
                  {item.level}
                </div>
                <div>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px', color: '#18181a' }}>
                    {item.label}
                  </h3>
                  <p style={{ fontSize: '13px', color: '#6b6b64', margin: 0 }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* The neuroscience: oscillatory model */}
        <h2 style={{ fontSize: '1.3em', fontWeight: 400, marginBottom: '24px', marginTop: '48px', letterSpacing: '-.02em', color: '#18181a' }}>
          the neuroscience: brain as coupled oscillators
        </h2>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          Your brain is not a computer. It is a symphony of coupled oscillators. Neurons, regions, systems oscillate at different frequencies — alpha, beta, theta. They couple with each other. Thinking is not computation; it is oscillation.
        </p>

        <div style={{ marginBottom: '48px', padding: '32px', background: 'rgba(219, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#db3a2a' }}>
            Fear as oscillatory disruption
          </h3>

          <p style={{ marginBottom: '16px', color: '#18181a', fontSize: '15px' }}>
            Fear is a state. It reorganizes the oscillations. The amygdala amplifies. The prefrontal cortex quiets. Threat detection dominates. You lose the ability to think clearly because the oscillatory pattern has shifted into survival mode.
          </p>

          <p style={{ marginBottom: '16px', color: '#18181a', fontSize: '15px' }}>
            Thinking happens in the transitions. Before fear, after fear. In the space between oscillatory states. Decision-making (Y→X) is finding the right oscillatory state—the coherence where clarity emerges.
          </p>

          <p style={{ color: '#18181a', fontSize: '15px' }}>
            Connection with others rescues you. Their presence changes your oscillations. Co-regulation is literally the synchronization of oscillatory patterns. When you are with someone who is calm, your oscillations entrain to theirs. You remember how to think.
          </p>
        </div>

        {/* The consulting framework: universal */}
        <h2 style={{ fontSize: '1.3em', fontWeight: 400, marginBottom: '24px', marginTop: '48px', letterSpacing: '-.02em', color: '#18181a' }}>
          the consulting framework: universal pattern
        </h2>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          The same pattern applies everywhere. Brain pumps heart. Heart pumps lungs. Lungs power brain. Three coupled oscillators. Coupled systems always follow the same logic.
        </p>

        <div style={{ marginBottom: '48px', padding: '32px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
            {[
              { phase: 'Ground State', example: 'Brain↔Heart↔Lungs synchronized. System coherent, efficient, low-cost. The oscillators are coupled.' },
              { phase: 'Displacement', example: 'One oscillator decouples. Heart arrhythmic. Lungs shallow. Brain foggy. The coupling breaks.' },
              { phase: 'Cost of Staying', example: 'System drains vitality every day. Brain doesn\'t think. Heart doesn\'t pump. Lungs don\'t oxygenate. The cost is your life.' },
              { phase: 'Return Path', example: 'Re-couple the oscillators. One move: restore the connection. Everything flows from restored coupling.' },
            ].map((item, i) => (
              <div key={i} style={{ padding: '16px', background: '#f9f8f5', border: '1px solid #e6e4dc', borderRadius: '6px' }}>
                <h3 style={{ fontSize: '12px', fontWeight: 600, marginBottom: '8px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#db3a2a' }}>
                  {item.phase}
                </h3>
                <p style={{ fontSize: '13px', color: '#6b6b64', margin: 0 }}>
                  {item.example}
                </p>
              </div>
            ))}
          </div>

          <p style={{ marginTop: '24px', fontSize: '13px', color: '#9a988f', margin: 0, fontStyle: 'italic' }}>
            This pattern holds for every system: a person's nervous system, a product's feature set, a team's culture, an organization's structure. The consulting framework is not something we invented. It is how coupled systems work.
          </p>
        </div>

        {/* Quantum psychology: entanglement */}
        <h2 style={{ fontSize: '1.3em', fontWeight: 400, marginBottom: '24px', marginTop: '48px', letterSpacing: '-.02em', color: '#18181a' }}>
          quantum psychology: entanglement as connection
        </h2>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          Beyond oscillation lies a deeper truth: your nervous system is not separate from others. When two people are truly present, their nervous systems become entangled. They share a quantum state.
        </p>

        <div style={{ marginBottom: '48px', padding: '32px', background: 'rgba(219, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#db3a2a' }}>
            What entanglement means
          </h3>

          <p style={{ marginBottom: '16px', color: '#18181a', fontSize: '15px' }}>
            In quantum mechanics, entangled particles remain connected regardless of distance—measuring one instantaneously affects the other. They are not sending signals; they share a single quantum state.
          </p>

          <p style={{ marginBottom: '16px', color: '#18181a', fontSize: '15px' }}>
            Your relationship works the same way. When you are known by another person, your nervous system becomes entangled with theirs. You are no longer two separate systems. You share coherence.
          </p>

          <p style={{ color: '#18181a', fontSize: '15px' }}>
            This is why being truly seen by another person changes you. Why presence matters more than advice. Why connection is not optional—it is the quantum foundation of coherent consciousness. You cannot actualize alone because your consciousness requires entanglement to cohere.
          </p>
        </div>

        {/* What this means */}
        <h2 style={{ fontSize: '1.3em', fontWeight: 400, marginBottom: '24px', marginTop: '48px', letterSpacing: '-.02em', color: '#18181a' }}>
          what this means for self-actualization
        </h2>

        <ul style={{ marginBottom: '48px', paddingLeft: '20px', color: '#6b6b64' }}>
          <li style={{ marginBottom: '16px', fontSize: '15px', lineHeight: '1.6' }}>
            <b>Start with connection, not optimization.</b> Before fixing your thoughts, secure your relationships. Before healing trauma, find your people.
          </li>
          <li style={{ marginBottom: '16px', fontSize: '15px', lineHeight: '1.6' }}>
            <b>Belonging is prerequisite, not outcome.</b> You don't earn your place. You are born into it. You belong because you exist.
          </li>
          <li style={{ marginBottom: '16px', fontSize: '15px', lineHeight: '1.6' }}>
            <b>Emotional integration happens in relationship.</b> Your body + mind + emotions integrate through co-regulation with others, not through solo work.
          </li>
          <li style={{ marginBottom: '16px', fontSize: '15px', lineHeight: '1.6' }}>
            <b>Self-actualization means becoming in service of others.</b> You actualize by forming the next person, by becoming the silent love that shaped someone else.
          </li>
          <li style={{ fontSize: '15px', lineHeight: '1.6' }}>
            <b>Loneliness is the disease. Connection is the cure.</b> Everything else is downstream of this truth.
          </li>
        </ul>

        {/* Tools at phronesis */}
        <h2 style={{ fontSize: '1.3em', fontWeight: 400, marginBottom: '24px', marginTop: '48px', letterSpacing: '-.02em', color: '#18181a' }}>
          tools at phronesis that secure the social domain
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '48px' }}>
          {[
            { tool: 'Cure Ur Fear', link: '/cure-ur-fear', desc: 'Recognize who formed you. Appreciate in silence. Love them back.' },
            { tool: 'Decide (Y→X)', link: '/decide', desc: 'Make choices with others. Shared decision-making as belonging.' },
            { tool: 'Field', link: '/field', desc: 'Explore instruments & games. Play together. Collective thinking.' },
            { tool: 'Alice Search', link: '/search-map', desc: 'See what the world thinks. Collective topology. Shared curiosity.' },
            { tool: 'Phronesis AI', link: '/field/ai', desc: 'Talk freely. Be known. No judgment. Practice belonging.' },
            { tool: 'Work Together', link: '/work/build', desc: 'Co-create systems. Form each other. Build in relationship.' },
          ].map((item, i) => (
            <a
              key={i}
              href={item.link}
              style={{
                padding: '20px',
                background: '#fff',
                border: '1px solid #e6e4dc',
                borderRadius: '6px',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = '#18181a'
                ;(e.currentTarget as HTMLElement).style.background = '#f9fafb'
              }}
              onMouseOut={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = '#e6e4dc'
                ;(e.currentTarget as HTMLElement).style.background = '#fff'
              }}
            >
              <h3 style={{ fontSize: '13px', fontWeight: 600, marginBottom: '8px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#18181a' }}>
                {item.tool}
              </h3>
              <p style={{ fontSize: '12px', color: '#6b6b64', margin: 0 }}>
                {item.desc}
              </p>
            </a>
          ))}
        </div>

        {/* The promise */}
        <div style={{ marginTop: '48px', marginBottom: '48px', padding: '32px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
          <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginBottom: '24px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
            The promise
          </h2>

          <p style={{ color: '#18181a', fontSize: '15px', margin: 0 }}>
            When the social domain is secured — when you know you belong, when you're known, when you matter to someone — everything else becomes possible. Your body relaxes. Your mind clears. Your creativity emerges. You become yourself.
          </p>
        </div>
      </article>

      <footer style={{ marginTop: '80px', paddingTop: '30px', borderTop: '1px solid #d8d6cd', textAlign: 'center', color: '#9a988f', fontSize: '11px', letterSpacing: '.08em' }}>
        <p>phronesis · the social model is dominant · secure the social domain first</p>
      </footer>
    </main>
  )
}
