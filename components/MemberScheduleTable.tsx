'use client'

import { Calendar, User, DollarSign, CheckCircle2, Clock } from 'lucide-react'
import { getMemberName, getMembersSortedByTurn } from '@/lib/members'

const UNIT_LABELS = { days: 'Day', months: 'Month', years: 'Year' } as const
const UNIT_SCHEDULE_TITLES = { days: 'Daily Schedule', months: 'Monthly Schedule', years: 'Yearly Schedule' } as const

export default function MemberScheduleTable({ 
  commission 
}: { 
  commission: any 
}) {
  if (!commission.members || commission.members.length === 0) {
    return null
  }

  const unit = (commission.duration?.unit || 'months') as 'days' | 'months' | 'years'
  const periodLabel = UNIT_LABELS[unit]
  const scheduleTitle = UNIT_SCHEDULE_TITLES[unit]

  const startDate = new Date(commission.startDate)
  const perPeriodContribution = commission.monthlyContribution || commission.installmentAmount || 0
  
  const sortedMembers = getMembersSortedByTurn(commission)
  const schedule = sortedMembers.map((member: any, index: number) => {
    const periodDate = new Date(startDate)
    if (unit === 'days') {
      periodDate.setDate(periodDate.getDate() + index)
    } else if (unit === 'years') {
      periodDate.setFullYear(periodDate.getFullYear() + index)
    } else {
      periodDate.setMonth(periodDate.getMonth() + index)
    }
    
    const payment = commission.payments?.find(
      (p: any) => p.installmentNumber === (index + 1) && p.status === 'approved'
    )
    const isReceived = !!payment
    
    return {
      periodNumber: index + 1,
      memberName: getMemberName(member),
      periodDate: periodDate,
      contribution: perPeriodContribution,
      status: isReceived ? 'Received' : 'Pending'
    }
  })

  const formatPeriodDate = (date: Date) => {
    if (unit === 'days') {
      return date.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })
    }
    if (unit === 'years') {
      return date.getFullYear().toString()
    }
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }

  return (
    <div className="mt-6 pt-6 border-t border-gray-200">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="text-blue-600" size={20} />
        <h4 className="text-sm font-semibold text-gray-700">{scheduleTitle}</h4>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-blue-50">
              <th className="border border-gray-300 px-4 py-2 text-left text-xs font-semibold text-gray-700">
                {periodLabel}
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left text-xs font-semibold text-gray-700">
                Member Name
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left text-xs font-semibold text-gray-700">
                Contribution
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left text-xs font-semibold text-gray-700">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {schedule.map((item: any, index: number) => {
              const isReceived = item.status === 'Received'
              
              return (
                <tr 
                  key={index}
                  className={`hover:bg-gray-50 transition-colors ${
                    isReceived ? 'bg-green-50' : ''
                  }`}
                >
                  <td className="border border-gray-300 px-4 py-2 text-sm">
                    <div className="flex flex-col">
                      <span className="font-medium text-gray-700">{item.periodNumber}</span>
                      <span className="text-xs text-gray-500">{formatPeriodDate(item.periodDate)}</span>
                    </div>
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-sm">
                    <div className="flex items-center gap-2">
                      <User size={14} className="text-gray-400" />
                      <span className={`font-medium ${isReceived ? 'text-green-700' : 'text-gray-800'}`}>
                        {item.memberName}
                      </span>
                    </div>
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-sm">
                    <div className="flex items-center gap-2">
                      <DollarSign size={14} className="text-gray-400" />
                      <span className="text-gray-600">
                        PKR {item.contribution.toLocaleString()}
                      </span>
                    </div>
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-sm">
                    {isReceived ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                        <CheckCircle2 size={14} />
                        Received
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                        <Clock size={14} />
                        Pending
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-xs text-gray-700">
          <span className="font-semibold">Note:</span> Each member pays PKR {perPeriodContribution.toLocaleString()} every {periodLabel.toLowerCase()}.
        </p>
      </div>
    </div>
  )
}
