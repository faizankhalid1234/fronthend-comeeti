'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { commissionAPI } from '@/lib/api'
import ThemeToggle from './ThemeToggle'
import {
  LogOut,
  Users,
  Calendar,
  DollarSign,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Plus,
} from 'lucide-react'
import { getMemberName, getMemberPhone, normalizePhoneForMatch, getMemberTurnNumber } from '@/lib/members'

export default function MemberDashboard({ user }: { user: any }) {
  const [committees, setCommittees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    loadCommittees()
  }, [])

  const myPhone = normalizePhoneForMatch(user?.phone || '')

  const loadCommittees = async () => {
    try {
      const data = await commissionAPI.getAll()
      const filtered = (data || []).filter((c: any) =>
        (c.members || []).some((m: any) =>
          myPhone && myPhone.length >= 10 && normalizePhoneForMatch(getMemberPhone(m)) === myPhone
        )
      )
      setCommittees(filtered)
    } catch (err) {
      console.error('Error loading committees:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  const getMyTurnMonth = (commission: any) => {
    const members = commission.members || []
    const idx = members.findIndex(
      (m: any) => normalizePhoneForMatch(getMemberPhone(m)) === myPhone
    )
    if (idx < 0) return null
    return getMemberTurnNumber(members[idx], idx)
  }

  const getMyPaymentHistory = (commission: any) => {
    const payments = commission.payments || []
    const myName = (user?.name || '').trim().toLowerCase()
    return payments.filter(
      (p: any) =>
        (myPhone && normalizePhoneForMatch(p.payerPhone || '') === myPhone) ||
        (myName && (p.payerName || '').trim().toLowerCase() === myName)
    )
  }

  const getMyPendingAmount = (commission: any) => {
    const myPayments = getMyPaymentHistory(commission)
    const approvedCount = myPayments.filter(
      (p: any) => p.status === 'approved'
    ).length
    const totalMonths = commission.totalInstallments || 0
    const paidMonths = approvedCount
    const pendingMonths = totalMonths - paidMonths
    const perMonth = commission.monthlyContribution || commission.installmentAmount || 0
    return pendingMonths * perMonth
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <header className="bg-slate-900 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-50">
                Committee Management System
              </h1>
              <p className="text-sm text-slate-400">
                Member dashboard — <span className="font-semibold text-slate-100">{user.name}</span>
                <span className="ml-2 px-2 py-0.5 bg-emerald-500/10 text-emerald-700 text-xs rounded-full border border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300">
                  Member
                </span>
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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Users className="text-emerald-500 dark:text-emerald-400" size={24} />
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">My Committees</h2>
          </div>
          <button
            onClick={() => router.push('/create-commission')}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-slate-950 rounded-lg hover:bg-emerald-400 font-semibold text-sm"
          >
            <Plus size={18} />
            Create Committee
          </button>
        </div>

        {loading ? (
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl shadow-xl p-8 text-center text-slate-400">
            Loading your committees...
          </div>
        ) : committees.length === 0 ? (
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl shadow-xl p-8 text-center">
            <Users size={48} className="mx-auto mb-4 text-slate-500" />
            <p className="text-slate-200">You are not in any committee yet.</p>
            <p className="text-sm text-slate-500 mt-2">
              Ask your admin to add you as a member in a committee.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {committees.map((commission) => {
              const turnMonth = getMyTurnMonth(commission)
              const myPayments = getMyPaymentHistory(commission)
              const pendingAmount = getMyPendingAmount(commission)
              const unit = commission.duration?.unit || 'months'
              const perMonth =
                commission.monthlyContribution || commission.installmentAmount || 0

              return (
                <div
                  key={commission._id}
                  className="bg-slate-900/80 rounded-xl shadow-xl border border-slate-800 overflow-hidden"
                >
                  <div className="p-6 border-b border-slate-800 bg-gradient-to-r from-slate-900 to-slate-800">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h3 className="text-lg font-bold text-slate-50">
                        {commission.customerName}
                      </h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          commission.status === 'completed'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                            : 'bg-sky-500/15 text-sky-300 border border-sky-500/40'
                        }`}
                      >
                        {commission.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 mt-2">
                      {commission.totalInstallments} members • PKR{' '}
                      {perMonth.toLocaleString()} per {unit.slice(0, -1)}
                    </p>
                  </div>

                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-800 rounded-lg">
                          <Calendar className="text-emerald-300" size={20} />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Your turn</p>
                          <p className="font-semibold text-slate-100">
                            {turnMonth != null
                              ? `${unit === 'months' ? 'Month' : unit === 'years' ? 'Year' : 'Day'} ${turnMonth}`
                              : '—'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-800 rounded-lg">
                          <DollarSign className="text-amber-300" size={20} />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Pending amount</p>
                          <p className="font-semibold text-slate-100">
                            PKR {pendingAmount.toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 p-3 bg-slate-800 rounded-lg border border-slate-700">
                        <AlertCircle size={16} className="text-slate-400" />
                        <p className="text-xs text-slate-400">
                          Late fine (if any) can be applied by admin.
                        </p>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-slate-100 mb-3 flex items-center gap-2">
                        <FileText size={16} />
                        Your monthly payments in this committee
                      </h4>
                        {commission.totalInstallments === 0 ? (
                          <p className="text-sm text-slate-400">No schedule defined.</p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full border border-slate-800 text-sm">
                            <thead>
                              <tr className="bg-slate-900">
                                <th className="border border-slate-800 px-3 py-2 text-left text-xs font-semibold text-slate-200">
                                  Month #
                                </th>
                                <th className="border border-slate-800 px-3 py-2 text-left text-xs font-semibold text-slate-200">
                                  Contribution
                                </th>
                                <th className="border border-slate-800 px-3 py-2 text-left text-xs font-semibold text-slate-200">
                                  Status
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {Array.from({ length: commission.totalInstallments || 0 }).map(
                                (_, idx) => {
                                  const monthNumber = idx + 1
                                  const payment = myPayments.find(
                                    (p: any) => p.installmentNumber === monthNumber
                                  )
                                  const amount = payment?.amount || perMonth
                                  const status = payment?.status || 'pending'
                                  return (
                                    <tr key={monthNumber} className="bg-slate-900/60 hover:bg-slate-900">
                                      <td className="border border-slate-800 px-3 py-2 text-xs font-medium text-slate-100">
                                        {monthNumber}
                                      </td>
                                      <td className="border border-slate-800 px-3 py-2 text-xs text-slate-200">
                                        PKR {amount.toLocaleString()}
                                      </td>
                                      <td className="border border-slate-800 px-3 py-2 text-xs">
                                        {status === 'approved' ? (
                                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-800 rounded-full">
                                            <CheckCircle2 size={12} />
                                            Paid
                                          </span>
                                        ) : status === 'pending' ? (
                                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full">
                                            <Clock size={12} />
                                            Pending
                                          </span>
                                        ) : (
                                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-800 rounded-full">
                                            Rejected
                                          </span>
                                        )}
                                      </td>
                                    </tr>
                                  )
                                }
                              )}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
