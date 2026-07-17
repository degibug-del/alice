export const metadata = {
  title: 'Courses — Phronesis Design',
  description: 'Learn quantum psychology and practical coherence through the Phronesis Design course.',
}

export default function CoursesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#fafaf8',
      padding: '40px 20px',
      fontFamily: 'var(--font-mono), "SF Mono", ui-monospace, Menlo, monospace',
      color: '#18181a',
    }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {children}
      </div>
    </div>
  )
}
