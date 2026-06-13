import Link from 'next/link'
import type { Loan } from '@/types'
import StatusBadge from '@/components/shared/StatusBadge'
import CurrencyDisplay from '@/components/shared/CurrencyDisplay'
import ProgressBar from '@/components/shared/ProgressBar'
import { formatDate } from '@/lib/utils'

interface LoanCardProps {
  loan: Loan & { paidInstallments?: number }
}

export default function LoanCard({ loan }: LoanCardProps) {
  const paid = loan.paidInstallments ?? 0

  return (
    <Link href={`/loans/${loan.id}`}>
      <div className="border-2 border-black shadow-brutal bg-white p-5 hover:shadow-brutal-sm hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100 cursor-pointer">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
              Pinjaman
            </p>
            <CurrencyDisplay amount={loan.principal} size="lg" />
          </div>
          <StatusBadge status={loan.status} />
        </div>

        <div className="flex gap-6 text-sm mb-4">
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide font-display">Bunga</p>
            <p className="font-bold">{loan.interest_rate}%/bulan</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide font-display">Tenor</p>
            <p className="font-bold">{loan.tenor_months} bulan</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide font-display">Cicilan</p>
            <CurrencyDisplay amount={loan.monthly_payment} size="sm" />
          </div>
        </div>

        <ProgressBar current={paid} total={loan.tenor_months} />

        <p className="text-xs text-gray-500 mt-2">
          Mulai: {formatDate(loan.start_date)}
        </p>
      </div>
    </Link>
  )
}
