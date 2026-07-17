export const metadata = {
  title: 'exits · phronesis',
  description: 'Pick the exit while calm — a small list of state → one action pairs, saved in the browser and printed as a card to keep by the desk. Browser-only; nothing sent.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'exits · phronesis',
    description: 'Decide the door in advance. State on the left, one action on the right — printed as a card.',
  },
}

export default function ExitsLayout({ children }: { children: React.ReactNode }) {
  return children
}
