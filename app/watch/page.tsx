'use client'

export default function Watch() {
  const videos = [
    {
      title: 'The Power of Vulnerability',
      creator: 'Brené Brown',
      url: 'https://www.youtube.com/watch?v=psN1DORYYV0',
      description: 'How shame and fear disconnect us from others, and why vulnerability is the path to belonging.',
      tags: ['belonging', 'emotional integration', 'courage'],
    },
    {
      title: 'How to Know Yourself Better',
      creator: 'Paul Gilbert',
      url: 'https://www.youtube.com/watch?v=VJKSyTgURQk',
      description: 'Understanding compassion and self-regulation through relationship. How we are formed by others.',
      tags: ['self-awareness', 'compassion', 'formation'],
    },
    {
      title: 'The Biology of Belief',
      creator: 'Bruce Lipton',
      url: 'https://www.youtube.com/watch?v=KLHIAelxbHA',
      description: 'How our beliefs and relationships literally shape our biology. Mind-body integration.',
      tags: ['body+mind', 'emotional integration', 'formation'],
    },
    {
      title: 'Emotional Intelligence: Why It Matters',
      creator: 'Daniel Goleman',
      url: 'https://www.youtube.com/watch?v=o0C_I3MxYuw',
      description: 'How emotional awareness and regulation are built in relationship, not isolation.',
      tags: ['emotional intelligence', 'belonging', 'regulation'],
    },
    {
      title: 'The Art of Listening',
      creator: 'Julian Treasure',
      url: 'https://www.youtube.com/watch?v=cSohjlYQI2A',
      description: 'How deep listening creates connection and makes others feel known and valued.',
      tags: ['belonging', 'connection', 'being known'],
    },
    {
      title: 'Why We Need Each Other',
      creator: 'Sherry Turkle',
      url: 'https://www.youtube.com/watch?v=MtNsTzNorAo',
      description: 'The danger of connection by proxy and the irreplaceable need for presence. Formation through presence.',
      tags: ['belonging', 'presence', 'formation'],
    },
    {
      title: 'The Neuroscience of Human Connection',
      creator: 'Matthew Lieberman',
      url: 'https://www.youtube.com/watch?v=8tU84P1KMw8',
      description: 'Our brains are built for social connection. How we\'re literally formed by others at the neural level.',
      tags: ['formation', 'belonging', 'neuroscience'],
    },
    {
      title: 'Maslow\'s Hierarchy Reconsidered',
      creator: 'RSA Animate',
      url: 'https://www.youtube.com/watch?v=N8ecjAuTL-8',
      description: 'Why belonging comes before self-actualization, not after. The social domain first.',
      tags: ['framework', 'belonging', 'self-actualization'],
    },
  ]

  const allTags = Array.from(new Set(videos.flatMap(v => v.tags)))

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
        <span style={{ color: '#9a988f', letterSpacing: '.08em' }}>watch</span>
      </header>

      <article style={{ maxWidth: '900px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.2em', fontWeight: 400, marginBottom: '32px', letterSpacing: '-.02em', lineHeight: 1.2 }}>
          curated resources
        </h1>

        <p style={{ marginBottom: '8px', color: '#6b6b64', fontSize: '15px', fontStyle: 'italic' }}>
          "To know that others may speak your own thoughts can be so empowering."
        </p>

        <p style={{ marginBottom: '32px', color: '#6b6b64', fontSize: '15px' }}>
          These videos explore the core of phronesis: how we're formed by others, how emotional integration happens in relationship, and why belonging comes first. Each is a reminder that you're not alone in your experience — others have named it, studied it, lived it.
        </p>

        {/* Tags */}
        <div style={{ marginBottom: '48px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {allTags.map(tag => (
            <div
              key={tag}
              style={{
                padding: '4px 12px',
                background: '#fff',
                border: '1px solid #e6e4dc',
                borderRadius: '12px',
                fontSize: '11px',
                color: '#9a988f',
                textTransform: 'uppercase',
                letterSpacing: '.08em',
              }}
            >
              {tag}
            </div>
          ))}
        </div>

        {/* Video Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '48px' }}>
          {videos.map((video, i) => (
            <a
              key={i}
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '20px',
                background: '#fff',
                border: '1px solid #d8d6cd',
                borderRadius: '8px',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'all 0.2s',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
              onMouseOver={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = '#18181a'
                ;(e.currentTarget as HTMLElement).style.background = '#f9fafb'
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
              }}
              onMouseOut={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = '#d8d6cd'
                ;(e.currentTarget as HTMLElement).style.background = '#fff'
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
              }}
            >
              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px', color: '#18181a' }}>
                  {video.title}
                </h3>
                <p style={{ fontSize: '11px', color: '#9a988f', margin: 0, letterSpacing: '.08em' }}>
                  {video.creator}
                </p>
              </div>

              <p style={{ fontSize: '13px', color: '#6b6b64', margin: 0, flex: 1 }}>
                {video.description}
              </p>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {video.tags.map(tag => (
                  <span
                    key={tag}
                    style={{
                      padding: '2px 8px',
                      background: '#f9fafb',
                      border: '1px solid #e6e4dc',
                      borderRadius: '4px',
                      fontSize: '10px',
                      color: '#9a988f',
                      textTransform: 'uppercase',
                      letterSpacing: '.06em',
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div style={{
                fontSize: '12px',
                color: '#db3a2a',
                fontWeight: 600,
                marginTop: '8px',
              }}>
                Watch on YouTube →
              </div>
            </a>
          ))}
        </div>

        {/* Why these videos */}
        <div style={{ marginTop: '60px', padding: '32px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px' }}>
          <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginBottom: '24px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
            Why these videos
          </h2>

          <p style={{ marginBottom: '16px', color: '#6b6b64', fontSize: '15px' }}>
            Each speaker in this collection has articulated something true about how humans work: we're not designed for isolation. We're formed in relationship. Our emotions regulate in connection. Our sense of self emerges from being known by others.
          </p>

          <p style={{ color: '#6b6b64', fontSize: '15px', margin: 0 }}>
            When you watch these and think "yes, that's exactly what I feel" — that's phronesis working. That's the power of discovering others have named your experience. You're not broken. You're not alone. You're human.
          </p>
        </div>

        {/* Final thought */}
        <div style={{ marginTop: '48px', padding: '32px', background: '#f9fafb', border: '1px solid #e6e4dc', borderRadius: '8px' }}>
          <p style={{ color: '#6b6b64', fontSize: '14px', fontStyle: 'italic', margin: 0 }}>
            "To know that others may speak your own thoughts can be so empowering." — These videos are that experience. Listen for the moments that feel like recognition.
          </p>
        </div>
      </article>

      <footer style={{ marginTop: '80px', paddingTop: '30px', borderTop: '1px solid #d8d6cd', textAlign: 'center', color: '#9a988f', fontSize: '11px', letterSpacing: '.08em' }}>
        <p>phronesis · you are not alone · others have named your thoughts</p>
      </footer>
    </main>
  )
}
