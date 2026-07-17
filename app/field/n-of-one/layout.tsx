export const metadata = {
  title: 'n of one · phronesis',
  description: 'A single-case experiment designer — one routine change, one daily measure, a baseline, a run, a reversal rule, a success line, printed as a card. Browser-only; nothing stored, nothing sent.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'n of one · phronesis',
    description: 'One change, one measure, a written reversible protocol — the print is the save.',
  },
}

export default function NOfOneLayout({ children }: { children: React.ReactNode }) {
  return children
}
