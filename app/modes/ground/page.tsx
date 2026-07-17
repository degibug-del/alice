import { Metadata } from 'next'
import ModeTemplate from '../mode-template'
import { MODES } from '../mode-config'

export const metadata: Metadata = {
  title: `${MODES.ground.name} — Phronesis`,
  description: MODES.ground.desc,
}

export default function Page() {
  return <ModeTemplate slug="ground" />
}
