import { Metadata } from 'next'
import ModeTemplate from '../mode-template'
import { MODES } from '../mode-config'

export const metadata: Metadata = {
  title: `${MODES.learn.name} — Phronesis`,
  description: MODES.learn.desc,
}

export default function Page() {
  return <ModeTemplate slug="learn" />
}
