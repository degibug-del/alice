export const metadata = {
  title: 'the settling · phronesis',
  description: 'A displaced damped harmonic oscillator returning to its ground state. One number sets the manner of return — the damping ratio ζ. At ζ=1, critical damping, the return is fastest with no overshoot. An idealized linear second-order system, a clean model, nothing clinical. Runs in the browser; nothing stored, no network.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the settling · phronesis',
    description: 'Shove it; watch it come back. The manner of return is set by ζ.',
  },
}

export default function SettleLayout({ children }: { children: React.ReactNode }) {
  return children
}
