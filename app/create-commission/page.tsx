'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import CommissionForm from '@/components/CommissionForm'
import { ArrowLeft } from 'lucide-react'

type User = {
  role?: string
  [key: string]: unknown
}

export default function CreateCommissionPage() {
  const [user, setUser] = useState<User | null>(null)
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
      setUser(u)
    }
  }, [router])

  const handleSuccess = () => {
    router.push(user?.role === 'admin' ? '/dashboard' : '/member')
  }

  const handleClose = () => {
    router.push(user?.role === 'admin' ? '/dashboard' : '/member')
  }

  if (!user) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push(user?.role === 'admin' ? '/dashboard' : '/member')}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={18} />
              Back
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Create New Committee</h1>
              <p className="text-sm text-gray-600">
                Set monthly amount, duration, and add members
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <CommissionForm
          commission={null}
          onClose={handleClose}
          onSuccess={handleSuccess}
        />
      </main>
    </div>
  )
}
