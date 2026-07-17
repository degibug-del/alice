'use client'

import { useRequireAuth } from '@/lib/use-auth'
import { ReactNode } from 'react'

interface ProtectedRouteProps {
  children: ReactNode
  requiredTier?: 'free' | 'pro' | 'plus'
}

/**
 * Wrapper component that requires authentication
 * Redirects to /auth/login if not authenticated
 */
export default function ProtectedRoute({ children, requiredTier }: ProtectedRouteProps) {
  const { isLoading, isAuthenticated } = useRequireAuth()

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <p style={{ color: '#94a3b8' }}>Loading...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null // useRequireAuth will redirect
  }

  return <>{children}</>
}
