import { Metadata } from 'next'
import ModeTemplate from '../mode-template'
import { MODES } from '../mode-config'

export const metadata: Metadata = {
  title: `${MODES.know.name} — Phronesis`,
  description: MODES.know.desc,
}

export default function Page() {
  return <ModeTemplate slug="know" />
}
