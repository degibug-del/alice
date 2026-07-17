export const metadata = {
  title: 'the surround · phronesis',
  description: 'The two-term relation, shown. A dot moves; you read its velocity only relative to a frame you choose. Pick the frame to co-move and the reading collapses to zero. Kinematic relativity, in the browser. Keeps nothing.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the surround · phronesis',
    description: 'Velocity is a two-term relation — no frame, no reading. A dot, a chosen frame, a signed readout.',
  },
}

export default function SurroundLayout({ children }: { children: React.ReactNode }) {
  return children
}
