export const metadata = {
  title: 'halo · Phronesis',
  description: 'Soccer with one hoop, in the middle. Spiders knock the ball; put it through the ring — shoot or dunk — to score, and the slug refs. A lil demo in the spidro universe. Runs in your browser; keeps nothing.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'halo · Phronesis',
    description: 'Soccer with one center hoop — shoot or dunk through the ring. A lil demo.',
  },
}

export default function HaloLayout({ children }: { children: React.ReactNode }) {
  return children
}
