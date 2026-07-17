import { Metadata } from 'next'
import ModeTemplate from '../mode-template'
import { MODES } from '../mode-config'

export const metadata: Metadata = {
  title: `${MODES.see.name} — Phronesis`,
  description: MODES.see.desc,
}

export default function Page() {
  return <ModeTemplate slug="see" />
}
