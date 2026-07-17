export const metadata = {
  title: 'mathwerdz · Phronesis',
  description: 'Guess a hidden 8-character equation in 6 tries; every guess must itself be a true equation. Green means right character in the right spot, gold means right character in the wrong spot. In the spirit of Nerdle. Browser-only, keeps nothing.',
  openGraph: { images: ['/og-home.png'], title: 'mathwerdz · Phronesis', description: 'Guess the hidden equation in 6 tries.' },
}
export default function MathwerdzLayout({ children }: { children: React.ReactNode }) { return children }
