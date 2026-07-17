export const metadata = {
  title: 'spiderville · Phronesis',
  description: 'Two teams of spiders play a friendly match on a web; a little slug refs. The score is emergent — it can’t be pre-computed, it has to be played. The sports paper, made playable. Runs in your browser; keeps nothing; nobody gets squished.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'spiderville · Phronesis',
    description: 'Spiders play sports on a web, a slug refs, and the score has to be played, not solved.',
  },
}

export default function SpidervilleLayout({ children }: { children: React.ReactNode }) {
  return children
}
