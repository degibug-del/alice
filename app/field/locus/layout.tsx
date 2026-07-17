export const metadata = {
  title: 'locus — the energy oscillator · Phronesis',
  description: 'An honest energy oscillator: displace a field in a potential well and watch energy trade between motion and position, then return to ground. Single or double well, with damping and drive.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'locus — the energy oscillator · Phronesis',
    description: 'Displace a field, watch energy move and return. The engine under displacement.',
  },
}

export default function LocusLayout({ children }: { children: React.ReactNode }) {
  return children
}
