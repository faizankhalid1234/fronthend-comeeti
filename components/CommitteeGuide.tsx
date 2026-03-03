'use client'

import { Info } from 'lucide-react'
import { useState } from 'react'

export default function CommitteeGuide() {
  const [isOpen, setIsOpen] = useState(false)

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-full border border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <Info size={14} />
        Simple guide
      </button>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow border border-slate-200 p-4 mb-4 text-slate-900 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-50">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Info className="text-slate-500" size={18} />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Committee basics
          </h3>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
        >
          Close
        </button>
      </div>
      <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc ml-4">
        <li>All members pay the same fixed amount each period.</li>
        <li>Each period, one member receives the full collected amount.</li>
        <li>Members continue paying every period until all turns are completed.</li>
      </ul>
    </div>
  )
}
