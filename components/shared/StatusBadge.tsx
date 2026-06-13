import { cn } from '@/lib/utils'
import type { LoanStatus, InstallmentStatus, PaymentStatus, BorrowerStatus } from '@/types'

type AnyStatus = LoanStatus | InstallmentStatus | PaymentStatus | BorrowerStatus

interface StatusBadgeProps {
  status: AnyStatus
  className?: string
}

const statusConfig: Record<AnyStatus, { label: string; className: string }> = {
  // Loan
  active: { label: 'AKTIF', className: 'bg-blue-100 text-blue-700' },
  completed: { label: 'LUNAS', className: 'bg-green-100 text-green-700' },
  overdue: { label: 'TELAT', className: 'bg-red-100 text-red-600' },
  // Installment
  unpaid: { label: 'BELUM', className: 'bg-gray-100 text-gray-700' },
  pending: { label: 'PENDING', className: 'bg-yellow-100 text-yellow-800' },
  paid: { label: 'LUNAS', className: 'bg-green-100 text-green-700' },
  // Payment
  approved: { label: 'DISETUJUI', className: 'bg-green-100 text-green-700' },
  rejected: { label: 'DITOLAK', className: 'bg-red-100 text-red-600' },
  // Borrower
  inactive: { label: 'NONAKTIF', className: 'bg-gray-200 text-gray-600' },
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] ?? { label: status.toUpperCase(), className: 'bg-gray-100 text-gray-700' }

  return (
    <span
      className={cn(
        'inline-block border-2 border-black px-3 py-1 text-xs font-bold uppercase tracking-wide font-display',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  )
}
