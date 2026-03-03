'use client'

import { useState, useMemo } from 'react'
import { DollarSign, Search } from 'lucide-react'
import CommissionCard from './CommissionCard'
import { getMemberName, getMemberPhone } from '@/lib/members'

export default function CommissionList({
  commissions,
  loading,
  user,
  onSelect,
  onUpdate,
}: {
  commissions: any[]
  loading: boolean
  user: any
  onSelect: (commission: any) => void
  onUpdate: () => void
}) {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!search.trim()) return commissions
    const q = search.trim().toLowerCase()
    return commissions.filter(
      (c) =>
        (c.customerName || '').toLowerCase().includes(q) ||
        (c.members || []).some((m: any) =>
          getMemberName(m).toLowerCase().includes(q) || getMemberPhone(m).includes(q)
        )
    )
  }, [commissions, search])

  if (loading) {
    return (
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl shadow-xl p-8">
        <div className="text-center text-slate-400 text-sm">Loading committees...</div>
      </div>
    )
  }

  if (commissions.length === 0) {
    return (
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl shadow-xl p-8">
        <div className="text-center py-12">
          <DollarSign size={48} className="mx-auto mb-4 text-slate-500" />
          <p className="text-slate-100 text-lg">No committees yet</p>
          <p className="text-slate-400 text-sm mt-2">Create your first committee to get started</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl shadow-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <h2 className="text-xl font-bold text-slate-50">All Committees</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input
              type="text"
              placeholder="Search by committee or member name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64 pl-9 pr-4 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent text-sm placeholder-slate-500"
            />
          </div>
        </div>
        {filtered.length === 0 ? (
          <p className="text-slate-400 text-sm py-4">No committee matches your search.</p>
        ) : (
          <div className="space-y-4">
            {filtered.map((commission) => (
              <CommissionCard
                key={commission._id}
                commission={commission}
                user={user}
                onSelect={onSelect}
                onUpdate={onUpdate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
