import { Metadata } from 'next'
import ModeTemplate from '../mode-template'
import { MODES } from '../mode-config'

export const metadata: Metadata = {
  title: `${MODES.connect.name} — Phronesis`,
  description: MODES.connect.desc,
}

export default function Page() {
  return <ModeTemplate slug="connect" />
}
