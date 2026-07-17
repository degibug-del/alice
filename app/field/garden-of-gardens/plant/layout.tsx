export const metadata = {
  title: 'the parterre · phronesis',
  description: 'Plant a small garden on a grid, keep the ones you like, and share one by link. A gallery of gardens — seeded and yours.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the parterre · a garden of gardens · phronesis',
    description: 'Plant a garden, save it to the gallery, share one by link.',
  },
}

export default function GardenLayout({ children }: { children: React.ReactNode }) {
  return children
}
