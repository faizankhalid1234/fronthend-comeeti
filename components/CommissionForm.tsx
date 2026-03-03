'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { commissionAPI } from '@/lib/api'
import { normalizePhoneForMatch } from '@/lib/members'
import { X, ArrowLeft } from 'lucide-react'

export default function CommissionForm({
  commission,
  onClose,
  onSuccess,
}: {
  commission: any
  onClose?: () => void
  onSuccess?: () => void
}) {
  const router = useRouter()
  type MemberEntry = { name: string; phone: string; turnNumber: number }
  const [formData, setFormData] = useState({
    customerName: '',
    monthlyContribution: '',
    totalInstallments: '',
    duration: {
      value: '',
      unit: 'months' as 'days' | 'months' | 'years'
    },
    members: [] as MemberEntry[]
  })
  const [memberName, setMemberName] = useState('')
  const [memberPhone, setMemberPhone] = useState('')
  const [memberTurnNumber, setMemberTurnNumber] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (commission) {
      const raw = commission.members || []
      const members: MemberEntry[] = raw.map((m: any, idx: number) =>
        typeof m === 'string'
          ? { name: m, phone: '', turnNumber: idx + 1 }
          : { name: m?.name || '', phone: m?.phone || '', turnNumber: m?.turnNumber ?? idx + 1 }
      )
      setFormData({
        customerName: commission.customerName || '',
        monthlyContribution: commission.monthlyContribution?.toString() || commission.installmentAmount?.toString() || '',
        totalInstallments: commission.totalInstallments?.toString() || '',
        duration: commission.duration || { value: '', unit: 'months' },
        members
      })
    }
  }, [commission])

  const totalMembersNum = typeof formData.totalInstallments === 'string'
    ? (formData.totalInstallments === '' ? 0 : parseInt(formData.totalInstallments) || 0)
    : formData.totalInstallments || 0
  const assignedTurns = new Set(formData.members.map((m) => m.turnNumber))
  const availableTurns = Array.from({ length: totalMembersNum }, (_, i) => i + 1).filter((t) => !assignedTurns.has(t))

  // Keep selected committee # in sync with available list so we never show "already assigned"
  useEffect(() => {
    if (availableTurns.length > 0 && !availableTurns.includes(memberTurnNumber)) {
      setMemberTurnNumber(availableTurns[0])
    }
  }, [formData.members.length, totalMembersNum, memberTurnNumber])

  const addMember = () => {
    const trimmedName = memberName.trim()
    const trimmedPhone = (memberPhone || '').replace(/\D/g, '')
    if (trimmedPhone.length < 10) {
      setError('Please enter a valid phone number (at least 10 digits)')
      return
    }
    if (!trimmedName) {
      setError('Please enter member name')
      return
    }
    if (totalMembersNum > 0 && formData.members.length >= totalMembersNum) {
      setError(`Maximum ${totalMembersNum} members allowed`)
      return
    }
    if (!availableTurns.includes(memberTurnNumber)) {
      setError('This committee number is already assigned. Pick another.')
      return
    }
    const newPhoneNorm = normalizePhoneForMatch(memberPhone || '')
    const isDuplicatePhone = formData.members.some(
      (m) => newPhoneNorm && normalizePhoneForMatch(m.phone || '') === newPhoneNorm
    )
    if (isDuplicatePhone) {
      setError('This phone number is already added. Use a unique phone for each member.')
      return
    }
    setError('')
    setFormData({
      ...formData,
      members: [...formData.members, { name: trimmedName, phone: memberPhone.trim(), turnNumber: memberTurnNumber }]
    })
    setMemberName('')
    setMemberPhone('')
    setMemberTurnNumber(availableTurns[0] ?? 1)
  }

  const removeMember = (index: number) => {
    setFormData({
      ...formData,
      members: formData.members.filter((_, i) => i !== index)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!formData.totalInstallments || formData.totalInstallments === '') {
      setError('Please enter total number of members')
      return
    }
    
    const totalMembers = typeof formData.totalInstallments === 'string' 
      ? parseInt(formData.totalInstallments) 
      : formData.totalInstallments
    
    if (isNaN(totalMembers) || totalMembers < 1) {
      setError('Please enter a valid number of members')
      return
    }
    
    if (formData.members.length !== totalMembers) {
      setError(`Please add exactly ${totalMembers} members`)
      return
    }

    const turns = formData.members.map((m) => m.turnNumber)
    const turnSet = new Set(turns)
    if (turnSet.size !== totalMembers || turns.some((t) => t < 1 || t > totalMembers)) {
      setError(`Each member must have a unique committee number (1 to ${totalMembers}).`)
      return
    }

    if (!formData.monthlyContribution || parseFloat(formData.monthlyContribution) <= 0) {
      setError('Please enter a valid committee amount per month')
      return
    }
    
    if (!formData.duration.value || formData.duration.value === '') {
      setError('Please enter duration value')
      return
    }
    
    const durationValue = typeof formData.duration.value === 'string'
      ? parseInt(formData.duration.value)
      : formData.duration.value
    
    if (isNaN(durationValue) || durationValue < 1) {
      setError('Please enter a valid duration value')
      return
    }

    const phoneSet = new Set<string>()
    for (const m of formData.members) {
      const p = normalizePhoneForMatch(m.phone || '')
      if (p && p.length >= 10) {
        if (phoneSet.has(p)) {
          setError('Each member must have a unique phone number. Remove duplicate phone.')
          return
        }
        phoneSet.add(p)
      }
    }
    
    setLoading(true)

    try {
      const committeeAmount = parseFloat(formData.monthlyContribution) // full committee per month (e.g. 5000)
      const perMemberContribution = committeeAmount / totalMembers // e.g. 1000 for 5 members

      const data = {
        customerName: formData.customerName,
        // Backend expects monthlyContribution = per-member contribution, amount = total monthly payout
        monthlyContribution: perMemberContribution,
        amount: committeeAmount,
        totalInstallments: totalMembers,
        duration: {
          value: durationValue,
          unit: formData.duration.unit
        },
        members: formData.members
      }

      if (commission) {
        await commissionAPI.update(commission._id, data)
      } else {
        await commissionAPI.create(data)
      }
      if (onSuccess) {
        onSuccess()
      } else {
        router.push('/dashboard')
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'An error occurred'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const committeeAmount = formData.monthlyContribution
    ? parseFloat(formData.monthlyContribution)
    : 0
  const perMemberContribution = totalMembersNum > 0 ? committeeAmount / totalMembersNum : 0
  const totalMonthlyCollection = committeeAmount

  return (
    <div className="bg-slate-900/90 rounded-xl shadow-2xl p-6 border border-slate-800 text-slate-50">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-50">
          {commission ? 'Edit Committee' : 'Create New Committee'}
        </h2>
        {onClose && (
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-100 transition-colors"
          >
            <X size={24} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-200 mb-2">
            Committee Name / Group Name *
          </label>
          <p className="text-xs text-slate-400 mb-2">Give a name to identify this committee group</p>
          <input
            type="text"
            required
            value={formData.customerName}
            onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
            className="w-full px-4 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent placeholder-slate-500"
            placeholder="e.g., January 2024 Committee, Friends Group, etc."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Committee Amount per Month (PKR) *
            </label>
            <p className="text-xs text-slate-400 mb-1">
              Total committee payout per month (e.g., 5000). System will auto-calculate per member share.
            </p>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={formData.monthlyContribution}
              onChange={(e) => setFormData({ ...formData, monthlyContribution: e.target.value })}
              className="w-full px-4 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent placeholder-slate-500"
              placeholder="5000"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Total Members *
            </label>
            <p className="text-xs text-slate-400 mb-1">Number of committee members</p>
            <input
              type="number"
              required
              min="1"
              value={formData.totalInstallments}
              onChange={(e) => {
                const value = e.target.value
                setFormData({
                  ...formData,
                  totalInstallments: value,
                  duration: { ...formData.duration, value: value, unit: 'months' }
                })
              }}
              className="w-full px-4 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent placeholder-slate-500"
              placeholder="Enter number"
            />
          </div>
        </div>

        <div className="bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-700 rounded-lg p-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-400 mb-1">Monthly Contribution (per member)</p>
              <p className="text-emerald-300 font-bold text-lg">
                PKR {perMemberContribution.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400 mb-1">Total Monthly Payout (Committee)</p>
              <p className="text-emerald-300 font-bold text-lg">
                PKR {totalMonthlyCollection.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                ({totalMembersNum} {totalMembersNum === 1 ? 'member' : 'members'} × PKR {perMemberContribution.toLocaleString()})
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Duration Value * (months)
            </label>
            <p className="text-xs text-slate-400 mb-1">Total duration for the committee.</p>
            <input
              type="number"
              required
              min="1"
              value={formData.duration.value}
              onChange={(e) => {
                const value = e.target.value
                setFormData({
                  ...formData,
                  duration: { ...formData.duration, value: value }
                })
              }}
              className="w-full px-4 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent placeholder-slate-500"
              placeholder="Enter number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Duration Unit *
            </label>
            <select
              value={formData.duration.unit}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  duration: { ...formData.duration, unit: e.target.value as 'days' | 'months' | 'years' },
                })
              }
              className="w-full px-4 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
            >
              <option value="days">Days</option>
              <option value="months">Months</option>
              <option value="years">Years</option>
            </select>
          </div>
        </div>

        {/* Members Section */}
        <div className="border-t border-slate-800 pt-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Committee Members *
            </label>
            <div className="bg-slate-950 border border-slate-700 rounded-lg p-3 mb-3">
              <p className="text-xs text-emerald-300 font-medium mb-1">How it works (summary):</p>
              <ul className="text-xs text-slate-200 space-y-1 ml-4 list-disc">
                <li>All members pay the same amount each month.</li>
                <li>Each month, one member receives the full monthly payout.</li>
                <li>The cycle continues until every member has received their payout.</li>
              </ul>
            </div>
          </div>
          
          <p className="text-xs text-slate-400 mb-2">
            Add each member with name, phone, and Committee #. Admin decides which member gets which month’s payout. New members get auto account: phone + password 12345678.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-2 mb-2">
            <input
              type="text"
              value={memberName}
              onChange={(e) => { setMemberName(e.target.value); setError('') }}
              placeholder="Member name"
              className="flex-1 min-w-[120px] px-4 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:ring-2 focus:ring-emerald-400 placeholder-slate-500"
            />
            <input
              type="tel"
              value={memberPhone}
              onChange={(e) => { setMemberPhone(e.target.value); setError('') }}
              placeholder="Phone"
              className="flex-1 min-w-[120px] px-4 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:ring-2 focus:ring-emerald-400 placeholder-slate-500"
            />
            <select
              value={memberTurnNumber}
              onChange={(e) => setMemberTurnNumber(parseInt(e.target.value, 10))}
              className="px-4 py-2 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:ring-2 focus:ring-emerald-400 min-w-[100px]"
              title="Which committee number (turn) this member gets"
            >
              {availableTurns.length ? availableTurns.map((t) => (
                <option key={t} value={t}>Committee #{t}</option>
              )) : (
                <option value={1}>Committee #1</option>
              )}
            </select>
            <button
              type="button"
              onClick={addMember}
              disabled={!memberName.trim() || (memberPhone || '').replace(/\D/g, '').length < 10 || totalMembersNum === 0 || formData.members.length >= totalMembersNum}
              className="px-4 py-2 bg-emerald-500 text-slate-950 rounded-lg hover:bg-emerald-400 transition-colors disabled:opacity-50 text-sm font-semibold"
            >
              Add
            </button>
          </div>

          {error && (
            <div className="mb-2 text-xs text-rose-300 bg-rose-900/30 border border-rose-700 rounded px-3 py-2">
              ⚠️ {error}
            </div>
          )}

          {formData.members.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-slate-200">
                  Members — Turn order ({formData.members.length} / {totalMembersNum || '?'})
                </p>
                {totalMembersNum > 0 && formData.members.length === totalMembersNum && (
                  <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded-full font-medium">
                    ✓ Complete
                  </span>
                )}
              </div>
              <div className="space-y-2">
                {formData.members.map((member, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-900 rounded-lg border border-slate-700"
                  >
                    <span className="text-emerald-400 text-sm font-medium">Committee #{member.turnNumber}</span>
                    <span className="text-slate-100 flex-1">{member.name}</span>
                    <span className="text-slate-400 text-sm">{member.phone}</span>
                    <button
                      type="button"
                      onClick={() => removeMember(index)}
                      className="text-rose-400 hover:text-rose-300 font-bold text-lg leading-none"
                      title="Remove member"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {totalMembersNum > 0 && formData.members.length < totalMembersNum && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-2">
              <p className="text-xs text-yellow-800">
                <strong>⚠️ Required:</strong> Please add {totalMembersNum - formData.members.length} more member(s) to continue
              </p>
            </div>
          )}
          
          {totalMembersNum === 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-2">
              <p className="text-xs text-yellow-800">
                <strong>⚠️ Required:</strong> Please enter total number of members first
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex gap-4">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className={`${onClose !== undefined ? 'flex-1' : 'w-full'} px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {loading ? 'Saving...' : commission ? 'Update' : 'Create Committee'}
          </button>
        </div>
      </form>
    </div>
  )
}
