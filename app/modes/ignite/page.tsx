import { Metadata } from 'next'
import ModeTemplate from '../mode-template'
import { MODES } from '../mode-config'

export const metadata: Metadata = {
  title: `${MODES.ignite.name} — Phronesis`,
  description: MODES.ignite.desc,
}

export default function Page() {
  return <ModeTemplate slug="ignite" />
}
