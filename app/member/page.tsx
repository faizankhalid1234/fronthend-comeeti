'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import MemberDashboard from '@/components/MemberDashboard'

export default function MemberPage() {
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')

    if (!token) {
      router.push('/')
      return
    }

    if (userData) {
      const u = JSON.parse(userData)
      if (u.role === 'admin') {
        router.push('/dashboard')
        return
      }
      setUser(u)
    }
  }, [router])

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    )
  }

  return <MemberDashboard user={user} />
}
