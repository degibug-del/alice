export default function Module() {
  return (
    <div>
      <div style={{ backgroundColor: '#f0f8ff', color: '#18181a', padding: '24px', marginBottom: '24px', borderRadius: '8px' }}>
        <h2 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 600 }}>Free Preview</h2>
        <p style={{ margin: 0, fontSize: '14px', color: '#6b6b64' }}>
          This is a free preview. <a href="/courses/enroll" style={{ color: '#1e3a8a', fontWeight: 600 }}>Enroll now</a> to download the complete textbook PDF.
        </p>
      </div>

      <iframe
        src="/courses/m09-the-field-performance-and-the-self-state.html"
        style={{
          width: '100%',
          minHeight: '800px',
          border: 'none',
          borderRadius: '8px',
          marginBottom: '24px',
        }}
        title="The Field, Performance & Self-State"
      />

      <div style={{ position: 'relative', marginBottom: '32px' }}>
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '150px',
          background: 'linear-gradient(to bottom, transparent, rgba(250,250,248,0.9), #fafaf8)',
          pointerEvents: 'none',
          borderRadius: '8px',
        }} />
      </div>

      <div style={{ textAlign: 'center', padding: '32px', background: '#f4f4f1', borderRadius: '8px', marginTop: '40px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '12px', color: '#18181a' }}>
          Ready to go deeper?
        </h3>
        <p style={{ color: '#6b6b64', marginBottom: '24px', fontSize: '15px' }}>
          Enroll to access all 10 modules, the complete PDF textbook, and practical worksheets.
        </p>
        <a href="/courses/enroll" style={{
          display: 'inline-block',
          background: '#1e3a8a',
          color: 'white',
          padding: '14px 32px',
          borderRadius: '8px',
          textDecoration: 'none',
          fontWeight: 600,
          fontSize: '14px',
        }}>
          Enroll now → $29
        </a>
      </div>
    </div>
  )
}
