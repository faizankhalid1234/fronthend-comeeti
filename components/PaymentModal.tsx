'use client'

import { useState } from 'react'
import { X, CheckCircle2, Clock, User, DollarSign } from 'lucide-react'
import { paymentAPI } from '@/lib/api'
import { getMemberName, getMemberPhone, normalizePhoneForMatch, getReceiverForInstallment } from '@/lib/members'

export default function PaymentModal({ 
  commission, 
  installmentNumber, 
  user,
  onClose, 
  onUpdate 
}: { 
  commission: any, 
  installmentNumber: number,
  user: any,
  onClose: () => void, 
  onUpdate: () => void 
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleApprove = async (paymentIndex: number) => {
    if (user.role !== 'admin') return

    setLoading(true)
    try {
      await paymentAPI.approve(commission._id, paymentIndex)
      onUpdate()
    } catch (err: any) {
      setError(err.response?.data?.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async (paymentIndex: number) => {
    if (user.role !== 'admin') return

    setLoading(true)
    try {
      await paymentAPI.reject(commission._id, paymentIndex)
      onUpdate()
    } catch (err: any) {
      setError(err.response?.data?.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const paymentsForInstallment = commission.payments?.filter(
    (p: any) => p.installmentNumber === installmentNumber
  ) || []

  const committeeMembers = commission.members || []
  const paidPhoneSet = new Set(
    paymentsForInstallment
      .map((p: any) => normalizePhoneForMatch(p.payerPhone || ''))
      .filter((x: string) => x.length >= 10)
  )
  const paidNameSet = new Set(
    paymentsForInstallment.map((p: any) => (p.payerName || '').trim().toLowerCase())
  )
  const membersNotPaidThisMonth = committeeMembers.filter((m: any) => {
    const phone = normalizePhoneForMatch(getMemberPhone(m))
    const name = getMemberName(m).toLowerCase()
    return !(phone && paidPhoneSet.has(phone)) && !(name && paidNameSet.has(name))
  })
  const turnReceiverThisMonth = getMemberName(getReceiverForInstallment(commission, installmentNumber))
  const amount = commission.installmentAmount || commission.monthlyContribution || 0

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 text-slate-50 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-700">
        {/* Header */}
        <div className="sticky top-0 bg-slate-900 border-b border-slate-700 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-50">
              Installment #{installmentNumber}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Amount per member: PKR {commission.installmentAmount.toLocaleString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div className="text-sm text-slate-300">
            <span className="font-medium text-slate-100">This period payout:</span> {turnReceiverThisMonth || '—'} • Per member amount: PKR {amount.toLocaleString()}
          </div>

          {/* Add Payment: only members who haven't paid this month */}
          {membersNotPaidThisMonth.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
              <h3 className="font-semibold text-slate-100 mb-3">Members who have not paid yet (Add Payment)</h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-900">
                      <th className="border border-slate-700 px-4 py-2 text-left text-sm font-semibold text-slate-200">Member</th>
                      <th className="border border-slate-700 px-4 py-2 text-left text-sm font-semibold text-slate-200">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {membersNotPaidThisMonth.map((m: any, index: number) => {
                      const name = getMemberName(m)
                      return (
                      <tr key={index} className="hover:bg-slate-900/80">
                        <td className="border border-slate-700 px-4 py-3 text-sm font-medium text-slate-100">{name}</td>
                        <td className="border border-slate-700 px-4 py-3">
                          <button
                            onClick={async () => {
                              if (user.role !== 'admin') return
                              setError('')
                              setLoading(true)
                              try {
                                const updatedCommission = await paymentAPI.add(commission._id, {
                                  installmentNumber,
                                  amount: commission.installmentAmount || commission.monthlyContribution,
                                  payerName: name,
                                  payerPhone: getMemberPhone(m),
                                })
                                // 2) Immediately approve the newly added payment so it is always approved, no pending state
                                const newIndex = updatedCommission.payments.length - 1
                                await paymentAPI.approve(commission._id, newIndex)
                                onUpdate()
                              } catch (err: any) {
                                setError(err.response?.data?.message || 'An error occurred')
                              } finally {
                                setLoading(false)
                              }
                            }}
                            disabled={loading}
                            className="px-4 py-1 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-500 disabled:opacity-50"
                          >
                            {loading ? 'Saving...' : 'Add & Approve'}
                          </button>
                        </td>
                      </tr>
                    )})}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Payments List: who has paid this month */}
          <div>
            <h3 className="font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <DollarSign size={20} className="text-emerald-400" />
              Payments received this period ({paymentsForInstallment.length}/{committeeMembers.length})
            </h3>
            
            {paymentsForInstallment.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <User size={48} className="mx-auto mb-2 opacity-50" />
                <p>No payments received yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {paymentsForInstallment.map((payment: any, index: number) => {
                  const paymentIndex = commission.payments.indexOf(payment)
                  return (
                    <div
                      key={index}
                      className={`border rounded-lg p-4 ${
                        payment.status === 'approved'
                          ? 'bg-green-50 border-green-200'
                          : payment.status === 'pending'
                          ? 'bg-yellow-50 border-yellow-200'
                          : 'bg-red-50 border-red-200'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <User size={20} className="text-slate-300" />
                            <span className="font-semibold text-slate-50 text-lg">
                              {payment.payerName}
                            </span>
                            {payment.status === 'approved' && (
                              <CheckCircle2 size={20} className="text-emerald-400" />
                            )}
                            {payment.status === 'pending' && (
                              <Clock size={20} className="text-amber-400" />
                            )}
                            {payment.status === 'rejected' && (
                              <X size={20} className="text-rose-400" />
                            )}
                          </div>
                          <div className="text-sm text-slate-300 space-y-1">
                            <p>Amount: PKR {payment.amount.toLocaleString()}</p>
                            <p>
                              Paid Date:{' '}
                              {new Date(payment.paidDate).toLocaleDateString()}
                            </p>
                            {payment.approvedBy && (
                              <p>
                                Approved by: {payment.approvedBy.name} on{' '}
                                {new Date(payment.approvedAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              payment.status === 'approved'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : payment.status === 'pending'
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-rose-500/15 text-rose-300'
                            }`}
                          >
                            {payment.status}
                          </span>
                        </div>
                      </div>

                      {/* Admin Actions */}
                      {user.role === 'admin' && payment.status === 'pending' && (
                        <div className="mt-4 flex gap-2">
                          <button
                            onClick={() => handleApprove(paymentIndex)}
                            disabled={loading}
                            className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-semibold hover:bg-emerald-500 transition-colors disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(paymentIndex)}
                            disabled={loading}
                            className="flex-1 bg-rose-600 text-white py-2 rounded-lg font-semibold hover:bg-rose-500 transition-colors disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {error && (
            <div className="bg-rose-900/40 border border-rose-700 text-rose-100 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
