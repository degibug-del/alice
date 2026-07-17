export const metadata = {
  title: 'the jitter · phronesis',
  description:
    'Temperature read off fluctuation. The trace looks like thermal noise but is a deterministic seeded sum of hidden oscillators — reseed and it is byte-identical, step backward and it retraces. The mean stays pinned at zero; the variance tracks the temperature slider. Johnson–Nyquist noise thermometry, made touchable. Browser-only, keeps nothing.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the jitter · phronesis',
    description:
      'The signal carries no temperature; the spread does. A deterministic oscillator-sum that looks like noise, and whose variance reads temperature.',
  },
}

export default function JitterLayout({ children }: { children: React.ReactNode }) {
  return children
}
