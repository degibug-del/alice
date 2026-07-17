export const metadata = {
  title: 'the alphabet · phronesis',
  description: 'Discrete infinity, shown. Pick a tiny set of primitives and a length; watch the count of possible strings explode while the alphabet stays fixed. Finite means, unbounded use. Browser-only, deterministic.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the alphabet · phronesis',
    description: 'Finite means, unbounded use — k primitives, length n, k^n strings.',
  },
}

export default function AlphabetLayout({ children }: { children: React.ReactNode }) {
  return children
}
