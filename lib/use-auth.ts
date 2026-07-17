import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export interface AuthState {
  token: string | null
  userId: string | null
  username: string | null
  isAuthenticated: boolean
  isLoading: boolean
}

/**
 * Hook: Manage authentication state and redirects
 */
export function useAuth() {
  const router = useRouter()
  const [auth, setAuth] = useState<AuthState>({
    token: null,
    userId: null,
    username: null,
    isAuthenticated: false,
    isLoading: true,
  })

  useEffect(() => {
    // Load auth from localStorage on mount
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('user_id')
    const username = localStorage.getItem('username')

    setAuth({
      token,
      userId,
      username,
      isAuthenticated: !!token,
      isLoading: false,
    })
  }, [])

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user_id')
    localStorage.removeItem('username')
    setAuth({
      token: null,
      userId: null,
      username: null,
      isAuthenticated: false,
      isLoading: false,
    })
    router.push('/auth/login')
  }

  return { ...auth, logout }
}

/**
 * Hook: Redirect to login if not authenticated
 */
export function useRequireAuth() {
  const auth = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!auth.isLoading && !auth.isAuthenticated) {
      router.push('/auth/login')
    }
  }, [auth.isLoading, auth.isAuthenticated, router])

  return auth
}
