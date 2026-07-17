export const metadata = {
  title: 'the sandpile · phronesis',
  description: 'A touchable toy of self-organized criticality — a Bak–Tang–Wiesenfeld sandpile under slow plate loading. Clicks place material; the loading pays for the avalanches. Heavy-tailed sizes — a toy; it forecasts nothing. Browser-only, keeps nothing.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the sandpile · phronesis',
    description: 'Criticality, touchable — placements tip, the slow loading pays.',
  },
}

export default function SandpileLayout({ children }: { children: React.ReactNode }) {
  return children
}
