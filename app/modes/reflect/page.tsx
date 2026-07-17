import { Metadata } from 'next'
import ModeTemplate from '../mode-template'
import { MODES } from '../mode-config'

export const metadata: Metadata = {
  title: `${MODES.reflect.name} — Phronesis`,
  description: MODES.reflect.desc,
}

export default function Page() {
  return <ModeTemplate slug="reflect" />
}
