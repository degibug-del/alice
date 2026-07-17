export const metadata = {
  title: 'the eddy · phronesis',
  description:
    'A dissipative structure, touchable. Turn up the flow and order forms — rolls, a rotating eddy; cut the flow and it melts back to noise. Two meters: order rises and falls, total entropy only ever climbs. Order is rented from the throughput, never owned. A browser toy of Bénard convection, not a measurement.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the eddy · phronesis',
    description:
      'Order appears only while energy flows through. The order meter can rise, but only by pushing the total-entropy meter up faster.',
  },
}

export default function EddyLayout({ children }: { children: React.ReactNode }) {
  return children
}
