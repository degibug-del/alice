'use client'

import Alice from '@/components/Alice'
import ProtectedRoute from '@/components/ProtectedRoute'

export default function AlicePageContent() {
  return (
    <ProtectedRoute>
      <Alice />
    </ProtectedRoute>
  )
}
