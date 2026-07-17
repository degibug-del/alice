export const metadata = {
  title: 'the interval · phronesis',
  description:
    'Two tones — one fixed, one you slide from unison past the octave. Hear beating and roughness resolve toward simple ratios. Sensory consonance (Helmholtz; Plomp & Levelt 1965). Browser-only, no health claims.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the interval · phronesis',
    description: 'Slide one tone against another and hear consonance and beating — the physics, cited, no woo.',
  },
}

export default function IntervalLayout({ children }: { children: React.ReactNode }) {
  return children
}
