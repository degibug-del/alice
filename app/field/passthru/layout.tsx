export const metadata = {
  title: 'passthru · phronesis',
  description: 'One prompt, several models, answers side by side — laserbrain live and free, Grok/Claude/GPT as key-gated columns — then send any two to the judge. Browser-only.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'passthru · phronesis',
    description: 'One prompt through several models, side by side, then judged.',
  },
}

export default function PassthruLayout({ children }: { children: React.ReactNode }) {
  return children
}
