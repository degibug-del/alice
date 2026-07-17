export const metadata = {
  title: 'a garden of gardens · phronesis',
  description: 'One sim world, laid out like a royal garden — pavilions at the ends of its avenues, each a way to play. Plant a garden, walk the menagerie, take in the sporting grounds.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'a garden of gardens · phronesis',
    description: 'A royal garden of games — wander the grounds, or plant a garden of your own.',
  },
}

export default function GardenLayout({ children }: { children: React.ReactNode }) {
  return children
}
