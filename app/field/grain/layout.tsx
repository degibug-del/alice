export const metadata = {
  title: 'the grain · phronesis',
  description:
    'A reversible gas on a lattice. Coarse-grained entropy depends on the grain you measure with — move the slider and the number changes with the simulation frozen. Reverse every velocity and the gas un-mixes. Browser-only, integer-exact, keeps nothing.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the grain · phronesis',
    description:
      'Entropy is description-relative, shown. The arrow is not in the law — reverse the velocities and the gas re-clusters.',
  },
}

export default function GrainLayout({ children }: { children: React.ReactNode }) {
  return children
}
