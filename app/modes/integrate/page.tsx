import { Metadata } from 'next'
import ModeTemplate from '../mode-template'
import { MODES } from '../mode-config'

export const metadata: Metadata = {
  title: `${MODES.integrate.name} — Phronesis`,
  description: MODES.integrate.desc,
}

export default function Page() {
  return <ModeTemplate slug="integrate" />
}
