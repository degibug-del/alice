export const metadata = {
  title: 'synchronicity · Phronesis',
  description: 'A simulated adaptive vibration-energy harvester: laserbrain’s probe bank reads the live ambient spectrum and retunes the harvester’s resonant frequency to track the dominant source. Captured energy is vibration that would otherwise dissipate. Out ≤ in — no over-unity.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'synchronicity · Phronesis',
    description: 'An adaptive vibration-energy harvester, simulated: probe-bank frequency tracking keeps the resonance on the dominant ambient source. Out ≤ in, always.',
  },
}

export default function SynchronicityLayout({ children }: { children: React.ReactNode }) {
  return children
}
