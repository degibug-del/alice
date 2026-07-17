import { Metadata } from 'next'
import ModeTemplate from '../mode-template'
import { MODES } from '../mode-config'

export const metadata: Metadata = {
  title: `${MODES.transform.name} — Phronesis`,
  description: MODES.transform.desc,
}

export default function Page() {
  return <ModeTemplate slug="transform" />
}
