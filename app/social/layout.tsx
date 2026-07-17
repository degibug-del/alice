import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'social · phronesis',
  description: 'low noise. high signal. lines left in public, nothing sent.',
  openGraph: {
    title: 'social · phronesis',
    description: 'low noise. high signal.',
    images: ['/og-home.png'],
  },
}

export default function SocialLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
