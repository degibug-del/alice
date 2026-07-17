import { Metadata } from 'next'
import ModeTemplate from '../mode-template'
import { MODES } from '../mode-config'

export const metadata: Metadata = {
  title: `${MODES.receive.name} — Phronesis`,
  description: MODES.receive.desc,
}

export default function Page() {
  return <ModeTemplate slug="receive" />
}
