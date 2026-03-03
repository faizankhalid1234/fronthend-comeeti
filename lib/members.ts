// Member can be legacy string (name only) or { name, phone }
export function getMemberName(m: any): string {
  if (m == null) return ''
  if (typeof m === 'string') return m.trim()
  return (m.name && String(m.name).trim()) || ''
}

export function getMemberPhone(m: any): string {
  if (m == null) return ''
  if (typeof m === 'string') return ''
  return (m.phone && String(m.phone).trim()) || ''
}

// Turn/committee number for this member (1-based). Legacy: use index when not set.
export function getMemberTurnNumber(m: any, index: number): number {
  if (m == null) return index + 1
  if (typeof m === 'object' && typeof m.turnNumber === 'number') return m.turnNumber
  return index + 1
}

// Get member who receives payout for given installment (1-based)
export function getReceiverForInstallment(commission: any, installmentNumber: number): any {
  const members = commission?.members || []
  const m = members.find((mem: any, idx: number) => getMemberTurnNumber(mem, idx) === installmentNumber)
  if (m) return m
  return members[installmentNumber - 1] ?? null
}

// Members sorted by turn number (for display)
export function getMembersSortedByTurn(commission: any): any[] {
  const members = commission?.members || []
  return [...members]
    .map((m: any, i: number) => ({ m, order: getMemberTurnNumber(m, i) }))
    .sort((a, b) => a.order - b.order)
    .map((x) => x.m)
}

// Normalize phone for matching (digits only, PK style)
export function normalizePhoneForMatch(phone: string): string {
  const d = (phone || '').replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('92')) return d.slice(2)
  if (d.length === 11 && d.startsWith('0')) return d.slice(1)
  return d
}
