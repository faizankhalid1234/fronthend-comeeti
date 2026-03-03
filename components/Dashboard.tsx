'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import CommissionList from './CommissionList'
import CommitteeGuide from './CommitteeGuide'
import ThemeToggle from './ThemeToggle'
import { LogOut, Plus } from 'lucide-react'

export default function Dashboard({ user }: { user: any }) {
  const [commissions, setCommissions] = useState([])
  const [selectedCommission, setSelectedCommission] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    loadCommissions()
  }, [])

  const loadCommissions = async () => {
    try {
      const { commissionAPI } = await import('@/lib/api')
      const data = await commissionAPI.getAll()
      setCommissions(data)
    } catch (error) {
      console.error('Error loading commissions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight dark:text-slate-50">Committee Management System</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Admin dashboard — <span className="font-semibold text-slate-900 dark:text-slate-100">{user.name}</span>
                {user.role === 'admin' && (
                  <span className="ml-2 px-2 py-1 bg-emerald-500/10 text-emerald-700 text-xs rounded-full border border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300">Admin</span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-slate-100 border border-slate-700 hover:bg-slate-800 rounded-lg transition-colors text-sm"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Committee Guide */}
        {commissions.length === 0 && <CommitteeGuide />}
        
        {/* Action Buttons */}
        <div className="mb-6 flex gap-4">
          <button
            onClick={() => router.push('/create-commission')}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-slate-950 rounded-lg hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/30 text-sm font-semibold"
          >
            <Plus size={20} />
            Add New Committee
          </button>
        </div>

        {/* Commissions List */}
        <CommissionList
          commissions={commissions}
          loading={loading}
          user={user}
          onSelect={setSelectedCommission}
          onUpdate={loadCommissions}
        />
      </main>
    </div>
  )
}
