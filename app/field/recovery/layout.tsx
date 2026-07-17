export const metadata = {
  title: 'recovery time · phronesis',
  description: 'A ball in a potential well returning to the bottom. Flatten the valley and the return slows — recovery time lengthens, variance widens, each moment predicts the next more. Critical slowing down (Scheffer et al. 2009), a generic early-warning signal — a thing to notice by, not a diagnosis. Runs in the browser; nothing stored, no network.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'recovery time · phronesis',
    description: 'Flatten the valley and the ball takes longer to settle. Slow recovery, rising variance, rising autocorrelation.',
  },
}

export default function RecoveryLayout({ children }: { children: React.ReactNode }) {
  return children
}
