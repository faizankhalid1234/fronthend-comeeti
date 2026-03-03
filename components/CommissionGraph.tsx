'use client'

import { useMemo } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function CommissionGraph({ commission }: { commission: any }) {
  const chartData = useMemo(() => {
    if (!commission) return []

    const data = []
    let cumulativePaid = 0

    for (let i = 1; i <= commission.totalInstallments; i++) {
      const payment = commission.payments?.find((p: any) => p.installmentNumber === i)
      const isPaid = payment?.status === 'approved'
      const amount = isPaid ? payment.amount : 0
      cumulativePaid += amount

      data.push({
        installment: `#${i}`,
        expected: commission.installmentAmount,
        paid: amount,
        cumulative: cumulativePaid,
        remaining: commission.amount - cumulativePaid,
        status: isPaid ? 'Paid' : payment?.status === 'pending' ? 'Pending' : 'Unpaid'
      })
    }

    return data
  }, [commission])

  const summaryData = useMemo(() => {
    if (!commission) return null

    const totalPaid = commission.payments?.reduce((sum: number, p: any) => 
      p.status === 'approved' ? sum + p.amount : sum, 0) || 0
    const pendingPayments = commission.payments?.filter((p: any) => p.status === 'pending').length || 0
    const approvedPayments = commission.payments?.filter((p: any) => p.status === 'approved').length || 0

    return {
      totalAmount: commission.amount,
      totalPaid,
      remaining: commission.amount - totalPaid,
      approvedPayments,
      pendingPayments,
      unpaidInstallments: commission.totalInstallments - approvedPayments - pendingPayments,
      progress: (approvedPayments / commission.totalInstallments) * 100
    }
  }, [commission])

  if (!commission) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      {summaryData && (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="text-xs text-blue-600 font-medium mb-1">Total Amount</div>
            <div className="text-lg font-bold text-blue-800">
              PKR {summaryData.totalAmount.toLocaleString()}
            </div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="text-xs text-green-600 font-medium mb-1">Paid</div>
            <div className="text-lg font-bold text-green-800">
              PKR {summaryData.totalPaid.toLocaleString()}
            </div>
          </div>
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
            <div className="text-xs text-orange-600 font-medium mb-1">Remaining</div>
            <div className="text-lg font-bold text-orange-800">
              PKR {summaryData.remaining.toLocaleString()}
            </div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
            <div className="text-xs text-purple-600 font-medium mb-1">Progress</div>
            <div className="text-lg font-bold text-purple-800">
              {summaryData.progress.toFixed(1)}%
            </div>
          </div>
        </div>
      )}

      {/* Payment Status Chart */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Payment Status</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="installment" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip 
              formatter={(value: any) => `PKR ${value.toLocaleString()}`}
            />
            <Legend />
            <Bar dataKey="expected" fill="#e5e7eb" name="Expected" />
            <Bar dataKey="paid" fill="#10b981" name="Paid" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Cumulative Progress Chart */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Cumulative Progress</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="installment" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip 
              formatter={(value: any) => `PKR ${value.toLocaleString()}`}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="cumulative" 
              stroke="#3b82f6" 
              strokeWidth={2}
              name="Cumulative Paid"
              dot={{ r: 4 }}
            />
            <Line 
              type="monotone" 
              dataKey="remaining" 
              stroke="#ef4444" 
              strokeWidth={2}
              name="Remaining"
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Payment Breakdown */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Payment Breakdown</h3>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {chartData.map((item, index) => (
            <div 
              key={index}
              className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs"
            >
              <span className="font-medium">{item.installment}</span>
              <div className="flex items-center gap-3">
                <span className={`px-2 py-1 rounded ${
                  item.status === 'Paid' ? 'bg-green-100 text-green-700' :
                  item.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {item.status}
                </span>
                <span className="text-gray-600">
                  PKR {item.paid.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
