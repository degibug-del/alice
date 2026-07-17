export const metadata = {
  title: 'reframe · phronesis',
  description:
    'A re-attribution demonstrator — state a setback in one line, then flip three explanatory-style axes (who / when / where) to rewrite the same event into a different explanation. Templated composition, browser-only, keeps nothing.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'reframe · phronesis',
    description: 'Alter the explanation along Seligman’s three axes — same facts, different story. Deterministic, offline.',
  },
}

export default function ReframeLayout({ children }: { children: React.ReactNode }) {
  return children
}
