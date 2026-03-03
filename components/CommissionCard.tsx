'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, Clock, XCircle, DollarSign, Calendar, User, Trash2, FileText, Shuffle, AlertCircle, Pencil } from 'lucide-react'
import PaymentModal from './PaymentModal'
import MemberScheduleTable from './MemberScheduleTable'
import CommitteeReport from './CommitteeReport'
import { commissionAPI } from '@/lib/api'
import { getMemberName, getMemberPhone, normalizePhoneForMatch, getReceiverForInstallment } from '@/lib/members'

export default function CommissionCard({
  commission,
  user,
  onSelect,
  onUpdate,
}: {
  commission: any
  user: any
  onSelect: (commission: any) => void
  onUpdate: () => void
}) {
  const [selectedInstallment, setSelectedInstallment] = useState<number | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showReport, setShowReport] = useState(false)
  const [shuffling, setShuffling] = useState(false)
  const isAdmin = user?.role === 'admin'
  const router = useRouter()

  const approvedPayments = commission.payments?.filter((p: any) => p.status === 'approved').length || 0
  const pendingPayments = commission.payments?.filter((p: any) => p.status === 'pending').length || 0
  const totalPaid = commission.payments?.reduce((sum: number, p: any) => 
    p.status === 'approved' ? sum + p.amount : sum, 0) || 0
  const progress = (approvedPayments / commission.totalInstallments) * 100

  const handleInstallmentClick = (installmentNumber: number) => {
    setSelectedInstallment(installmentNumber)
  }

  const handleDelete = async () => {
    const id = commission._id != null ? String(commission._id) : null
    if (!id) {
      alert('Cannot delete: missing committee ID')
      return
    }
    setDeleting(true)
    try {
      await commissionAPI.delete(id)
      setShowDeleteConfirm(false)
      onUpdate()
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Failed to delete committee'
      console.error('Error deleting commission:', error)
      alert(msg)
    } finally {
      setDeleting(false)
    }
  }

  const shuffleTurnOrder = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isAdmin || !commission.members?.length) return
    setShuffling(true)
    try {
      const arr = [...commission.members]
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]]
      }
      await commissionAPI.update(commission._id, { members: arr })
      onUpdate()
    } catch (err) {
      console.error(err)
      alert('Failed to shuffle turn order')
    } finally {
      setShuffling(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-blue-100 text-blue-800'
    }
  }

  return (
    <div
      className="border border-slate-200 rounded-lg p-5 hover:shadow-xl transition-shadow cursor-pointer bg-gradient-to-r from-white to-slate-50 text-slate-900 dark:border-slate-800 dark:from-slate-900 dark:to-slate-950 dark:text-slate-50"
      onClick={() => onSelect(commission)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <User size={20} className="text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-800">{commission.customerName}</h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(commission.status)}`}>
              {commission.status}
            </span>
          </div>

          {/* Committee summary: X members, PKR Y each, duration */}
          {commission.members?.length > 0 && commission.duration?.value && (
            <div className="mb-4 p-3 bg-sky-50 border border-sky-200 rounded-lg dark:bg-blue-50 dark:border-blue-200">
              <p className="text-sm text-sky-800 dark:text-blue-800 font-medium">
                <span className="font-semibold">{commission.totalInstallments || commission.members.length}</span> members •
                <span className="font-semibold"> PKR {(commission.monthlyContribution || commission.installmentAmount || 0).toLocaleString()}</span> each •
                <span className="font-semibold"> {commission.duration.value} {commission.duration.unit}</span>
              </p>
            </div>
          )}
          
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="flex items-center gap-2 text-gray-600">
              <DollarSign size={16} />
              <span className="text-sm">Monthly Contribution: <span className="font-semibold text-gray-800">PKR {(commission.monthlyContribution || commission.installmentAmount || 0).toLocaleString()}</span></span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <DollarSign size={16} />
              <span className="text-sm">Total Collection: <span className="font-semibold text-gray-800">PKR {commission.amount.toLocaleString()}</span></span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar size={16} />
              <span className="text-sm">Duration: <span className="font-semibold text-gray-800">{commission.duration.value} {commission.duration.unit}</span></span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShowReport(true)
            }}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Download Report"
          >
            <FileText size={18} />
          </button>
          {isAdmin && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                router.push(`/commission/${commission._id}/edit`)
              }}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Edit Committee"
            >
              <Pencil size={18} />
            </button>
          )}
          {isAdmin && commission.members?.length > 0 && commission.status === 'active' && (
            <button
              onClick={shuffleTurnOrder}
              disabled={shuffling}
              className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors disabled:opacity-50"
              title="Shuffle turn order"
            >
              <Shuffle size={18} />
            </button>
          )}
          {isAdmin && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                setShowDeleteConfirm(true)
              }}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete Committee"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </div>

      {isAdmin && (
        <div className="mb-3 flex items-center gap-2 p-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
          <AlertCircle size={14} />
          <span>Late fine can be applied when marking payments (configurable by admin).</span>
        </div>
      )}

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-gray-600">Progress</span>
          <span className="font-semibold text-gray-800">
            {approvedPayments} / {commission.totalInstallments} installments
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div 
            className="bg-blue-600 h-2.5 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
          <span>Paid: PKR {totalPaid.toLocaleString()}</span>
          <span>Remaining: PKR {(commission.amount - totalPaid).toLocaleString()}</span>
        </div>
      </div>

      {/* Simple month-wise tables: 1 table per month, all members */}
      <div className="mt-4 pt-4 border-t border-gray-200 space-y-4 bg-slate-900 rounded-xl p-4 text-slate-100">
        <h4 className="text-sm font-semibold mb-3 flex items-center justify-between">
          <span>Schedule (per member view)</span>
        </h4>
        {Array.from({ length: commission.totalInstallments }).map((_, index) => {
          const installmentNumber = index + 1
          const monthPayments =
            commission.payments?.filter(
              (p: any) => p.installmentNumber === installmentNumber
            ) || []
          const members = commission.members || []
          const perMember = commission.installmentAmount || commission.monthlyContribution || 0
          const receiver = getReceiverForInstallment(commission, installmentNumber)
          const receiverName = getMemberName(receiver) || '—'

          // Month name (e.g., February 2026) based on startDate and duration unit
          let monthLabel = `Month ${installmentNumber}`
          if (commission.startDate && commission.duration?.unit === 'months') {
            const d = new Date(commission.startDate)
            d.setMonth(d.getMonth() + index)
            monthLabel = d.toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })
          }

          return (
            <div
              key={installmentNumber}
              className="border border-slate-700 rounded-lg overflow-hidden bg-slate-800 shadow-sm"
            >
              <div className="px-4 py-2 bg-slate-700 flex items-center justify-between">
                <div className="text-[11px] font-semibold text-slate-100">
                  {monthLabel} — Payout to: {receiverName}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleInstallmentClick(installmentNumber)
                  }}
                  className="text-[11px] text-emerald-300 hover:text-emerald-200 font-medium"
                >
                  View / Add Payments
                </button>
              </div>
              <table className="w-full border-t border-slate-700 text-[11px]">
                <thead>
                  <tr className="bg-slate-800">
                    <th className="border border-slate-700 px-3 py-2 text-left font-semibold text-slate-200">
                      Member Name
                    </th>
                    <th className="border border-slate-700 px-3 py-2 text-left font-semibold text-slate-200">
                      Contribution
                    </th>
                    <th className="border border-slate-700 px-3 py-2 text-left font-semibold text-slate-200">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m: any, mIndex: number) => {
                    const name = getMemberName(m)
                    const memberPhone = normalizePhoneForMatch(getMemberPhone(m))
                    const payment = monthPayments.find(
                      (p: any) =>
                        (memberPhone && normalizePhoneForMatch(p.payerPhone || '') === memberPhone) ||
                        (name && (p.payerName || '').trim().toLowerCase() === name.trim().toLowerCase())
                    )
                    const isReceiver = receiverName === name
                    const status = payment?.status || 'pending'
                    return (
                      <tr key={mIndex} className="bg-slate-900/40">
                        <td className="border border-slate-800 px-3 py-2 text-slate-100">
                          {name}
                        </td>
                        <td className="border border-slate-800 px-3 py-2 text-slate-200">
                          PKR {perMember.toLocaleString()}
                        </td>
                        <td className="border border-slate-800 px-3 py-2">
                          {status === 'approved' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-600/20 text-emerald-300 rounded-full">
                              <CheckCircle2 size={12} />
                              Received
                            </span>
                          ) : status === 'pending' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-500/20 text-amber-200 rounded-full">
                              <Clock size={12} />
                              Pending
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-500/20 text-rose-200 rounded-full">
                              Rejected
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )
        })}
      </div>

      {/* Member Schedule Table */}
      <MemberScheduleTable commission={commission} />

      {showReport && (
        <CommitteeReport
          commission={commission}
          onClose={() => setShowReport(false)}
        />
      )}

      {/* Payment Modal */}
      {selectedInstallment && (
        <PaymentModal
          commission={commission}
          installmentNumber={selectedInstallment}
          user={user}
          onClose={() => setSelectedInstallment(null)}
          onUpdate={() => {
            setSelectedInstallment(null)
            onUpdate()
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Delete Committee</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this committee: <span className="font-semibold">{commission.customerName}</span>? 
              This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
