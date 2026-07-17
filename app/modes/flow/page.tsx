import { Metadata } from 'next'
import ModeTemplate from '../mode-template'
import { MODES } from '../mode-config'

export const metadata: Metadata = {
  title: `${MODES.flow.name} — Phronesis`,
  description: MODES.flow.desc,
}

export default function Page() {
  return <ModeTemplate slug="flow" />
}
