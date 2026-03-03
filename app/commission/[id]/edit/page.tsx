'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import CommissionForm from '@/components/CommissionForm'
import { ArrowLeft } from 'lucide-react'
import { commissionAPI } from '@/lib/api'

export default function EditCommissionPage() {
  const [user, setUser] = useState<any>(null)
  const [commission, setCommission] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (!token) {
      router.push('/')
      return
    }
    if (userData) {
      const u = JSON.parse(userData)
      if (u.role !== 'admin') {
        router.push(u.role === 'user' ? '/member' : '/dashboard')
        return
      }
      setUser(u)
    }
  }, [router])

  useEffect(() => {
    if (!id || !user) return
    commissionAPI
      .getById(id)
      .then(setCommission)
      .catch(() => setCommission(null))
      .finally(() => setLoading(false))
  }, [id, user])

  const handleSuccess = () => {
    router.push('/dashboard')
  }

  const handleClose = () => {
    router.push('/dashboard')
  }

  if (!user) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading committee...
      </div>
    )
  }

  if (!commission) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Committee not found.</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Edit Committee</h1>
              <p className="text-sm text-gray-600">{commission.customerName}</p>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <CommissionForm
          commission={commission}
          onClose={handleClose}
          onSuccess={handleSuccess}
        />
      </main>
    </div>
  )
}
