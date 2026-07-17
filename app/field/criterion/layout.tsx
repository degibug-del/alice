export const metadata = {
  title: 'the criterion · phronesis',
  description: 'Signal detection on yourself — a near-threshold detection task that separates two numbers: d′ (how sharply you tell signal from noise) and c (which way you lean when unsure). Sensitivity and bias are different measurements. Browser-only, deterministic per seed, keeps nothing.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the criterion · phronesis',
    description: 'A detection task that splits sensitivity (d′) from bias (c) — two numbers, not one.',
  },
}

export default function CriterionLayout({ children }: { children: React.ReactNode }) {
  return children
}
