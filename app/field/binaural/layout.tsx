export const metadata = {
  title: 'binaural — two tones, one beat · Phronesis',
  description: 'Play one steady tone in the left ear and a slightly different one in the right, and the brain fuses them into a pulse at the difference — a binaural beat. Headphones required. Pick a base tone and a beat frequency, or tap a brainwave band. An audio experience to relax or focus with, not a treatment — the evidence is real but modest. Runs in the browser, keeps nothing.',
  openGraph: { images: ['/og-home.png'], title: 'binaural · Phronesis', description: 'Two tones, one beat — the pulse your brain makes from the difference. Headphones on.' },
}
export default function BinauralLayout({ children }: { children: React.ReactNode }) { return children }
