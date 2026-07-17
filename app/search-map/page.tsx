import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'search map — phronesis',
  description: 'collective intelligence topology · what the world searches through phronesis',
}

export default function SearchMap() {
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
        <span style={{ color: '#9a988f', letterSpacing: '.08em' }}>search map</span>
      </header>

      <article style={{ maxWidth: '900px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.2em', fontWeight: 400, marginBottom: '32px', letterSpacing: '-.02em', lineHeight: 1.2 }}>
          search topology
        </h1>

        <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
          Every search through phronesis is a data point in collective intelligence. This map shows what the world is thinking about, deciding on, and seeking wisdom for. Real-time topology of curiosity.
        </p>

        {/* Histogram visualization container */}
        <div style={{
          marginTop: '48px',
          padding: '32px',
          background: '#fff',
          border: '1px solid #d8d6cd',
          borderRadius: '8px',
          minHeight: '320px',
        }}>
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.1em', fontWeight: 400, letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f', marginBottom: '16px' }}>
              Trending topics — last 7 days
            </h2>
            <div id="histogram-container" style={{ height: '240px', display: 'flex', alignItems: 'flex-end', gap: '16px', justifyContent: 'space-around' }}>
              {/* Bars will be rendered here */}
              <div style={{
                flex: 1,
                background: 'linear-gradient(180deg, #db3a2a, #e87f36)',
                borderRadius: '4px 4px 0 0',
                minHeight: '60px',
                opacity: 0.8,
                position: 'relative',
              }}>
                <div style={{ position: 'absolute', bottom: '-24px', left: 0, right: 0, textAlign: 'center', fontSize: '11px', color: '#9a988f' }}>
                  decide
                </div>
              </div>
              <div style={{
                flex: 1,
                background: 'linear-gradient(180deg, #5fbd48, #44b08a)',
                borderRadius: '4px 4px 0 0',
                minHeight: '45px',
                opacity: 0.7,
                position: 'relative',
              }}>
                <div style={{ position: 'absolute', bottom: '-24px', left: 0, right: 0, textAlign: 'center', fontSize: '11px', color: '#9a988f' }}>
                  field
                </div>
              </div>
              <div style={{
                flex: 1,
                background: 'linear-gradient(180deg, #3a93c9, #3a6fbe)',
                borderRadius: '4px 4px 0 0',
                minHeight: '75px',
                opacity: 0.8,
                position: 'relative',
              }}>
                <div style={{ position: 'absolute', bottom: '-24px', left: 0, right: 0, textAlign: 'center', fontSize: '11px', color: '#9a988f' }}>
                  papers
                </div>
              </div>
              <div style={{
                flex: 1,
                background: 'linear-gradient(180deg, #f3c03e, #a4d656)',
                borderRadius: '4px 4px 0 0',
                minHeight: '50px',
                opacity: 0.7,
                position: 'relative',
              }}>
                <div style={{ position: 'absolute', bottom: '-24px', left: 0, right: 0, textAlign: 'center', fontSize: '11px', color: '#9a988f' }}>
                  courses
                </div>
              </div>
              <div style={{
                flex: 1,
                background: 'linear-gradient(180deg, #d98cb3, #e84d9c)',
                borderRadius: '4px 4px 0 0',
                minHeight: '65px',
                opacity: 0.8,
                position: 'relative',
              }}>
                <div style={{ position: 'absolute', bottom: '-24px', left: 0, right: 0, textAlign: 'center', fontSize: '11px', color: '#9a988f' }}>
                  ai
                </div>
              </div>
            </div>
            <div style={{ marginTop: '48px', paddingTop: '24px', borderTop: '1px solid #e6e4dc', fontSize: '11px', color: '#9a988f' }}>
              Real-time data from phronesis users · refreshes hourly
            </div>
          </div>
        </div>

        {/* Data sections */}
        <div style={{ marginTop: '60px' }}>
          <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginBottom: '24px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
            what we measure
          </h2>

          <ul style={{ marginBottom: '32px', paddingLeft: '20px', color: '#6b6b64' }}>
            <li style={{ marginBottom: '12px', fontSize: '15px' }}>
              <b>Query volume</b> — how many times each topic is searched
            </li>
            <li style={{ marginBottom: '12px', fontSize: '15px' }}>
              <b>Trending velocity</b> — how fast interest is growing or declining
            </li>
            <li style={{ marginBottom: '12px', fontSize: '15px' }}>
              <b>Related queries</b> — what topics connect to what others think about
            </li>
            <li style={{ marginBottom: '12px', fontSize: '15px' }}>
              <b>User intent</b> — are they searching, learning, deciding, or exploring?
            </li>
          </ul>

          <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginTop: '48px', marginBottom: '24px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
            data release & privacy
          </h2>

          <p style={{ marginBottom: '16px', color: '#6b6b64', fontSize: '15px' }}>
            All search data is anonymized and aggregated. Individual queries are never stored with personal information. We release monthly anonymized datasets for research, to help understand what the world is thinking about.
          </p>

          <p style={{ marginBottom: '16px', color: '#6b6b64', fontSize: '15px' }}>
            <a href="/privacy" style={{ color: '#18181a', fontWeight: 600, textDecoration: 'underline' }}>Full privacy policy →</a>
          </p>

          <h2 style={{ fontSize: '1.2em', fontWeight: 400, marginTop: '48px', marginBottom: '24px', letterSpacing: '.08em', textTransform: 'uppercase', color: '#9a988f' }}>
            how to use search
          </h2>

          <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
            Click alice (bottom right) or use the search bar at the top. Type your question naturally — "how do i decide?" or "what is phronesis?" — and phronesis will find relevant guides, papers, and tools.
          </p>

          <p style={{ marginBottom: '24px', color: '#6b6b64', fontSize: '15px' }}>
            You can also search the broader web through phronesis. We proxy your queries and learn what questions lead where, building a living map of collective intelligence.
          </p>
        </div>
      </article>

      <footer style={{ marginTop: '80px', paddingTop: '30px', borderTop: '1px solid #d8d6cd', textAlign: 'center', color: '#9a988f', fontSize: '11px', letterSpacing: '.08em' }}>
        <p>phronesis · search topology · collective intelligence</p>
      </footer>
    </main>
  )
}
