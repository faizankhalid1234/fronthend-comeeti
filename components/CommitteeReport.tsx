'use client'

import { getMemberName, getMembersSortedByTurn, getMemberTurnNumber } from '@/lib/members'

export default function CommitteeReport({
  commission,
  onClose,
}: {
  commission: any
  onClose: () => void
}) {
  const handlePrint = () => {
    window.print()
  }

  if (!commission) return null

  const members = getMembersSortedByTurn(commission)
  const payments = commission.payments || []
  const totalPaid = payments
    .filter((p: any) => p.status === 'approved')
    .reduce((s: number, p: any) => s + (p.amount || 0), 0)
  const perMonth = commission.monthlyContribution || commission.installmentAmount || 0
  const totalCollection = commission.amount || perMonth * members.length
  const unit = commission.duration?.unit || 'months'

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">Committee Report</h2>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
              Print / Save as PDF
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
            >
              Close
            </button>
          </div>
        </div>
        <div className="overflow-y-auto p-6 print:overflow-visible report-print-area">
          <div className="space-y-6 print:space-y-4">
            <div>
              <h3 className="text-lg font-bold text-gray-800 border-b border-gray-200 pb-2">
                {commission.customerName}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Status: {commission.status} • Duration: {commission.duration?.value} {unit}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 uppercase">Total collection (per {unit.slice(0, -1)})</p>
                <p className="text-lg font-bold text-gray-800">PKR {totalCollection.toLocaleString()}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 uppercase">Total paid so far</p>
                <p className="text-lg font-bold text-green-700">PKR {totalPaid.toLocaleString()}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 uppercase">Per member contribution</p>
                <p className="text-lg font-bold text-gray-800">PKR {perMonth.toLocaleString()}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 uppercase">Members</p>
                <p className="text-lg font-bold text-gray-800">{members.length}</p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Member-wise summary</h4>
              <table className="w-full border border-gray-200 text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-gray-200 px-3 py-2 text-left">Turn</th>
                    <th className="border border-gray-200 px-3 py-2 text-left">Member</th>
                    <th className="border border-gray-200 px-3 py-2 text-left">Status</th>
                    <th className="border border-gray-200 px-3 py-2 text-left">Payment date</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m: any, index: number) => {
                    const turnNum = getMemberTurnNumber(m, index)
                    const pay = payments.find(
                      (p: any) => p.installmentNumber === turnNum && p.status === 'approved'
                    )
                    return (
                      <tr key={index} className="border-b border-gray-200">
                        <td className="border border-gray-200 px-3 py-2">{turnNum}</td>
                        <td className="border border-gray-200 px-3 py-2 font-medium">{getMemberName(m)}</td>
                        <td className="border border-gray-200 px-3 py-2">
                          {pay ? 'Received' : 'Pending'}
                        </td>
                        <td className="border border-gray-200 px-3 py-2">
                          {pay?.paidDate
                            ? new Date(pay.paidDate).toLocaleDateString()
                            : '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-gray-500 print:mt-4">
              Generated on {new Date().toLocaleString()} — Committee Management System
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
