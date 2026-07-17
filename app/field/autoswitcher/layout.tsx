export const metadata = {
  title: 'autoswitcher · phronesis',
  description: 'A token-efficiency modeler — price a job across the current Claude models and auto-pick the cheapest one that clears the tier you need. Browser-only, prices dated and approximate.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'autoswitcher · phronesis',
    description: 'Price a job across Claude models; pick the cheapest that fits.',
  },
}

export default function AutoswitcherLayout({ children }: { children: React.ReactNode }) {
  return children
}
