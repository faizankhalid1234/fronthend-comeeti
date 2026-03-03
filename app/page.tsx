'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Login from '@/components/Login'

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userRaw = localStorage.getItem('user')
    if (token && userRaw) {
      setIsAuthenticated(true)
      try {
        const user = JSON.parse(userRaw)
        router.push(user.role === 'admin' ? '/dashboard' : '/member')
      } catch {
        router.push('/dashboard')
      }
    }
  }, [router])

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />
  }

  return null
}
