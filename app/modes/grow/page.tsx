import { Metadata } from 'next'
import ModeTemplate from '../mode-template'
import { MODES } from '../mode-config'

export const metadata: Metadata = {
  title: `${MODES.grow.name} — Phronesis`,
  description: MODES.grow.desc,
}

export default function Page() {
  return <ModeTemplate slug="grow" />
}
