export const metadata = {
  title: 'the flowchart — build it, run it · Phronesis',
  description: 'A flowchart you build with your own hands, then watch run. Add process and decision boxes, wire the yes/no branches, hit run — a token walks the path you built, choosing at every fork. Sequence, selection, iteration: the three shapes proven sufficient for any computable process (Böhm–Jacopini, 1966), made playable. A small toy, not a Turing machine — the honest caveat included.',
  openGraph: { images: ['/og-home.png'], title: 'the flowchart · Phronesis', description: 'Build a flowchart, then watch a token walk it — choosing yes/no at every fork.' },
}
export default function FlowchartLayout({ children }: { children: React.ReactNode }) { return children }
