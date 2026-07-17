export const metadata = {
  title: 'the judge · phronesis',
  description: 'An LLM-as-judge — paste a task and a response (or two to compare), pick a criterion, get a scored verdict from a hosted model. One model’s opinion, not a benchmark. Browser-only.',
  openGraph: {
    images: ['/og-home.png'],
    title: 'the judge · phronesis',
    description: 'A rubric run on a model — score or compare model outputs.',
  },
}

export default function JudgeLayout({ children }: { children: React.ReactNode }) {
  return children
}
