export const metadata = {
  title: 'the ceiling · phronesis',
  description: 'Paste a self-explanation and it tints two kinds of language — cause-claims and observations. It marks language, not truth; the marker is a regex. Deterministic, browser-only, keeps nothing.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the ceiling · phronesis',
    description: 'Cause-claims and observations — a marker run over your own explanation.',
  },
}

export default function CeilingLayout({ children }: { children: React.ReactNode }) {
  return children
}
