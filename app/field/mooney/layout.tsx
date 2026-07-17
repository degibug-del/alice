export const metadata = {
  title: 'the mooney · phronesis',
  description:
    'A two-tone image you cannot parse cold. A rendered glyph is grayscaled, blurred, and hard-thresholded to black and white — abstract blobs until the source is shown, obvious after. Mooney closure / perceptual hysteresis (Mooney 1957). Runs in the browser; nothing stored; no network.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the mooney · phronesis',
    description: 'A degraded image reads as blobs cold, then locks obvious once its source is revealed. Perceptual hysteresis, touchable.',
  },
}

export default function MooneyLayout({ children }: { children: React.ReactNode }) {
  return children
}
