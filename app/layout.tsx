import type { Metadata } from 'next'
import { Inter, IBM_Plex_Mono, Fraunces } from 'next/font/google'
import './globals.css'
import SiteChrome from './site-chrome'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const mono = IBM_Plex_Mono({ weight: ['400', '500'], subsets: ['latin'], variable: '--font-mono', display: 'swap' })
const fraunces = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL('https://phronesis.world'),
  title: 'Phronesis · applied displacement',
  description: 'Tools, writing, and a living field for seeing your displacement and the cost of return.',
  openGraph: {
    siteName: 'Phronesis',
    type: 'website',
    title: 'Phronesis · applied displacement',
    description: 'Tools, writing, and a living field for seeing your displacement and the cost of return.',
    images: ['/og-home.png'],
  },
  twitter: { card: 'summary', images: ['/og-home.png'] },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} ${fraunces.variable}`}>
      <body>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  )
}
